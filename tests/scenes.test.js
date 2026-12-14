/** @file Scene lifecycle and integration with real input-frame cleanup. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, keyEvent, plain } from './helpers/engine.js';

/** Observe frame scheduling without starting an animation loop. */
function setup() {
	const engine = loadEngine( [ 'input', 'scene' ] );
	const frames = [];
	const order = [];
	engine.b8.frame = ( render = null, update = null, fps = 30 ) => {
		frames.push( { render, update, fps } );
		order.push( 'frame' );
	};
	engine.b8.Core.stopFrame = () => order.push( 'stop' );
	engine.b8.Input.init();
	return { ...engine, frames, order };
}

test( 'scene switch stops the old loop, clears pressed input, initializes and schedules callbacks', () => {
	const { b8, frames, order } = setup();
	const render = () => {};
	const update = () => {};
	b8.Input.onKeyDown( keyEvent( 'keydown', 'W' ) );
	b8.Scene.add( 'game', { init: () => order.push( 'init' ), render, update }, 60 );
	b8.Scene.set( 'game' );
	assert.deepEqual( order, [ 'stop', 'init', 'frame' ] );
	assert.deepEqual( frames, [ { render, update, fps: 60 } ] );
	assert.equal( b8.Scene.get(), 'game' );
	assert.equal( b8.Input.keyJustPressed( 'W' ), false );
	assert.equal( b8.Input.keyHeld( 'W' ), true );
} );

test( 'init redirect schedules only the destination scene', () => {
	const { b8, frames } = setup();
	const render = () => {};
	b8.Scene.add( 'destination', { render } );
	b8.Scene.add( 'redirect', { init: () => b8.Scene.set( 'destination' ), render: () => {} } );
	b8.Scene.set( 'redirect' );
	assert.equal( b8.Scene.get(), 'destination' );
	assert.equal( frames.length, 1 );
	assert.equal( frames[ 0 ].render, render );
} );

test( 'reset during initialization prevents restarting the discarded scene', () => {
	const { b8, frames } = setup();
	b8.Scene.add( 'game', { init: () => b8.Scene.reset(), render: () => {} } );
	b8.Scene.set( 'game' );
	assert.equal( frames.length, 0 );
	assert.equal( b8.Scene.get(), null );
	assert.deepEqual( plain( b8.Scene.getAll() ), {} );
} );

test( 'pause and resume reuse callbacks without initializing the scene again', () => {
	const { b8, frames, order } = setup();
	let inits = 0;
	const render = () => {};
	const update = () => {};
	b8.Scene.add( 'game', { init: () => inits++, render, update }, 45 );
	b8.Scene.set( 'game' );
	b8.Scene.pause();
	// Pausing cancels scheduling rather than creating an empty frame loop.
	assert.equal( frames.length, 1 );
	assert.deepEqual( order, [ 'stop', 'frame', 'stop' ] );
	b8.Scene.resume();
	assert.deepEqual( frames.at( -1 ), { render, update, fps: 45 } );
	assert.equal( inits, 1 );
} );

/** Registry keys must behave identically even when their names occur on Object.prototype. */
test( 'scene names support prototype-related names and reject inherited missing scenes', () => {
	const { b8, frames } = setup();
	assert.throws( () => b8.Scene.set( 'toString' ), /does not exist/ );
	for ( const name of [ 'toString', 'constructor', '__proto__' ] ) {
		b8.Scene.add( name, { render() {} } );
		b8.Scene.set( name );
		assert.equal( b8.Scene.get(), name );
	}
	assert.equal( frames.length, 3 );
	b8.Scene.reset();
	assert.throws( () => b8.Scene.set( '__proto__' ), /does not exist/ );
} );

test( 'empty and init-only scenes do not start frame loops', () => {
	const { b8, frames } = setup();
	let initialized = false;
	b8.Scene.resume();
	b8.Scene.add( 'empty' );
	b8.Scene.set( 'empty' );
	b8.Scene.add( 'setup', { init: () => { initialized = true; } } );
	b8.Scene.set( 'setup' );
	assert.equal( initialized, true );
	assert.equal( frames.length, 0 );
} );

test( 'unknown scene names and invalid registrations fail', () => {
	const { b8, frames } = setup();
	assert.throws( () => b8.Scene.set( 'missing' ), /does not exist/ );
	assert.throws( () => b8.Scene.add( 3 ) );
	assert.throws( () => b8.Scene.add( 'invalid', {}, 1.5 ) );
	assert.equal( frames.length, 0 );
} );
