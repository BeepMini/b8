/** @file Fixed-step frame timing and async lifecycle checks using a controlled RAF queue. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, keyEvent } from './helpers/engine.js';

/** Use real frame, input and particle code with a recording presentation boundary. */
function setup() {
	const engine = loadEngine( [ 'input', 'particles', 'scene', 'public' ] );
	engine.b8.Input.init();
	return engine;
}

test( 'fixed updates accumulate fractional frames and render once per presentation frame', async () => {
	const { b8, frames, advanceFrame } = setup();
	const steps = [];
	let draws = 0;
	let presentations = 0;
	b8.Renderer.render = () => presentations++;
	b8.frame( () => draws++, dt => steps.push( dt ), 40 );
	assert.equal( frames.size, 1 );
	await advanceFrame( 10 );
	assert.deepEqual( steps, [] );
	await advanceFrame( 15 );
	assert.deepEqual( steps, [ 0.025 ] );
	await advanceFrame( 50 );
	assert.deepEqual( steps, [ 0.025, 0.025, 0.025 ] );
	assert.equal( draws, 3 );
	assert.equal( presentations, 3 );
	assert.equal( frames.size, 1 );
} );

/** Capture notifications must follow drawing and report actual fixed updates. */
test( 'afterGameDraw reports fixed updates after game drawing and presentation', async () => {
	const { b8, document, advanceFrame } = setup();
	const order = [];
	b8.Renderer.render = () => order.push( 'present' );
	document.addEventListener( 'b8.afterGameDraw', event => {
		order.push( `capture:${event.detail.numUpdates}` );
	} );
	b8.frame( () => order.push( 'draw' ), () => order.push( 'update' ), 40 );
	await advanceFrame( 10 );
	assert.deepEqual( order, [ 'draw', 'present', 'capture:0' ] );
	order.length = 0;
	await advanceFrame( 50 );
	assert.deepEqual( order, [ 'update', 'update', 'draw', 'present', 'capture:2' ] );
} );

test( 'long frame delays cap simulation catch-up and expose actual elapsed time', async () => {
	const { b8, advanceFrame } = setup();
	const steps = [];
	b8.frame( () => {}, dt => steps.push( dt ), 1000 );
	await advanceFrame( 5000 );
	assert.equal( steps.length, 10 );
	assert.ok( steps.every( dt => dt === 0.001 ) );
	assert.equal( b8.Core.deltaTime, 5 );
} );

test( 'frame updates consume pressed input once and advance actual particles', async () => {
	const { b8, window, advanceFrame } = setup();
	const presses = [];
	b8.Particles.add( 0, 0, { vx: 10, life: 1 } );
	b8.frame( () => {}, () => presses.push( b8.Input.keyJustPressed( 'W' ) ), 40 );
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	await advanceFrame( 50 );
	assert.deepEqual( presses, [ true, false ] );
	assert.equal( b8.Input.keyHeld( 'W' ), true );
	assert.equal( b8.Particles.getParticles()[ 0 ].x, 0.5 );
} );

test( 'stopping and restarting cancels queued frames and discards stopped elapsed time', async () => {
	const { b8, clock, frames, advanceFrame } = setup();
	let oldUpdates = 0;
	let newUpdates = 0;
	b8.frame( () => {}, () => oldUpdates++, 40 );
	b8.Core.stopFrame();
	assert.equal( frames.size, 0 );
	clock.now += 10000;
	b8.frame( () => {}, () => newUpdates++, 40 );
	await advanceFrame( 25 );
	assert.equal( oldUpdates, 0 );
	assert.equal( newUpdates, 1 );
	assert.equal( frames.size, 1 );
} );

test( 'async operations reject overlap and mismatched completion without losing the pending operation', async () => {
	const { b8 } = setup();
	const first = b8.Input.readKeyAsync();
	await assert.rejects( b8.Input.readPointerAsync(), /pendingAsync/ );
	assert.throws( () => b8.Core.resolveAsync( 'wrong-name', [] ), /pendingAsync.name/ );
	assert.equal( b8.Core.hasPendingAsync( 'b8.Async.key' ), true );
	b8.Core.resolveAsync( 'b8.Async.key', [ 'q' ] );
	assert.deepEqual( await first, [ 'q' ] );
	assert.equal( b8.Core.hasPendingAsync(), false );
} );

test( 'a rejected async operation releases the slot before its rejection handler runs', async () => {
	const { b8 } = setup();
	const first = b8.Input.readKeyAsync();
	const error = new Error( 'input canceled' );
	b8.Core.failAsync( 'b8.Async.key', error );
	await assert.rejects( first, thrown => thrown === error );
	const second = b8.Input.readKeyAsync();
	b8.Core.resolveAsync( 'b8.Async.key', [ 'Enter' ] );
	assert.deepEqual( await second, [ 'Enter' ] );
} );

/** Stop during catch-up must also skip remaining updates, particle steps and drawing. */
test( 'stopping within an update does not schedule another frame', async () => {
	const { b8, frames, advanceFrame } = setup();
	let updates = 0;
	let draws = 0;
	b8.Renderer.render = () => draws++;
	b8.Particles.add( 0, 0, { vx: 10, life: 1 } );
	b8.frame( () => draws++, () => { updates++; b8.Core.stopFrame(); }, 40 );
	await advanceFrame( 50 );
	assert.equal( updates, 1 );
	assert.equal( draws, 0 );
	assert.equal( b8.Particles.getParticles()[ 0 ].x, 0 );
	assert.equal( frames.size, 0 );
} );

/** A replacement scene starts on its own frame, without old accumulated updates. */
test( 'a scene switch during update leaves only the new scene frame scheduled', async () => {
	const { b8, frames, advanceFrame } = setup();
	let updates = 0;
	let draws = 0;
	b8.Scene.add( 'next', { update: () => updates++, render: () => draws++ }, 40 );
	b8.Scene.add( 'first', { update: () => b8.Scene.set( 'next' ) }, 40 );
	b8.Scene.set( 'first' );
	await advanceFrame( 50 );
	assert.equal( updates, 0 );
	assert.equal( draws, 0 );
	assert.equal( b8.Scene.get(), 'next' );
	assert.equal( frames.size, 1 );
	await advanceFrame( 25 );
	assert.equal( updates, 1 );
	assert.equal( draws, 1 );
	assert.equal( frames.size, 1 );
} );

/** Render callbacks may stop or replace the loop just like update callbacks. */
test( 'render-time stop and replacement do not present or reschedule the old frame', async () => {
	for ( const replace of [ false, true ] ) {
		const { b8, frames, advanceFrame } = setup();
		let presentations = 0;
		let newDraws = 0;
		b8.Renderer.render = () => presentations++;
		b8.frame( () => {
			b8.Core.stopFrame();
			if ( replace ) b8.frame( () => newDraws++, null, 40 );
		}, null, 40 );
		await advanceFrame( 25 );
		assert.equal( presentations, 0 );
		assert.equal( frames.size, replace ? 1 : 0 );
		if ( replace ) {
			await advanceFrame( 25 );
			assert.equal( newDraws, 1 );
			assert.equal( presentations, 1 );
			assert.equal( frames.size, 1 );
		}
	}
} );
