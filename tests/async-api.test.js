/** @file Async public API validation, argument propagation and recovery after failures. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { loadEngine, plain } from './helpers/engine.js';

/** Keep real scene pause ownership while controlling only platform services. */
function setup() {
	const engine = loadEngine( [ 'scene', 'public', 'public-async' ] );
	engine.b8.Scene.add( 'game', { render() {} } );
	engine.b8.Scene.set( 'game' );
	return engine;
}

/** Every invalid call must reject and return the scene's one scheduled frame. */
test( 'async APIs reject varied invalid types and release pause bookkeeping', async () => {
	const { b8, frames } = setup();
	for ( const value of [ null, false, 1, [], {}, NaN, Infinity, 1n, Symbol( 'bad' ) ] ) {
		for ( const call of [
			() => b8.Async.readLine( value ), () => b8.Async.dialog( value ),
			() => b8.Async.typewriter( value ), () => b8.Async.loadImage( value ),
			() => b8.Async.loadFont( value )
		] ) {
			await assert.rejects( call() );
			assert.equal( b8._asyncActive, false );
			assert.equal( frames.size, 1 );
		}
	}
	for ( const value of [ null, true, 1, 'choices', {} ] ) {
		await assert.rejects( b8.Async.menu( value ) );
		assert.equal( b8._asyncActive, false );
		assert.equal( frames.size, 1 );
	}
} );

/** URL-derived font identities must separate tinted and multicolour font modes. */
test( 'async font loading preserves dimensions, options and distinct colour-mode names', async () => {
	const { b8, frames } = setup();
	const calls = [];
	b8.TextRenderer = { async loadFontAsync( ...args ) { calls.push( args ); } };
	assert.equal( await b8.Async.loadFont( '/Art/My Font.png' ), 'FONT@art-my-fontpng' );
	const options = { multicolor: true };
	assert.equal( await b8.Async.loadFont( '/Art/My Font.png', 0.5, 2, options ), 'FONT@art-my-fontpng@multicolor' );
	assert.deepEqual( calls[ 0 ].slice( 1, 4 ), [ '/Art/My Font.png', 1, 1 ] );
	assert.deepEqual( calls[ 1 ].slice( 1 ), [ '/Art/My Font.png', 0.5, 2, options ] );
	assert.equal( calls[ 1 ][ 4 ], options );
	assert.equal( frames.size, 1 );
	for ( const value of [ null, 1, false, 'options' ] ) {
		await assert.rejects( b8.Async.loadFont( 'font.png', 1, 1, value ) );
	}
	await assert.rejects( b8.Async.loadFont( 'font.png', 1, 1, { multicolor: 'true' } ) );
	assert.equal( calls.length, 2 );
} );

/** Failures at the delegated service must propagate without stranding a paused scene. */
test( 'async input and image APIs preserve results and recover from service errors', async () => {
	const { b8, frames } = setup();
	const point = { x: 12, y: 24 };
	const image = {};
	const calls = [];
	b8.Input = {
		async readKeyAsync() { return [ 'Enter' ]; },
		async readPointerAsync() { return point; },
		async readLine( ...args ) { calls.push( args ); return 'answer'; }
	};
	b8.Core.loadImage = async url => { calls.push( url ); return image; };
	assert.deepEqual( await b8.Async.key(), [ 'Enter' ] );
	assert.equal( await b8.Async.pointer(), point );
	assert.equal( await b8.Async.readLine( 'Name?', 'Ada', 12, 6 ), 'answer' );
	assert.equal( await b8.Async.loadImage( 'sprite.png' ), image );
	assert.deepEqual( calls, [ [ 'Name?', 'Ada', 12, 6 ], 'sprite.png' ] );
	const failure = new Error( 'asset unavailable' );
	b8.Core.loadImage = async () => { throw failure; };
	await assert.rejects( b8.Async.loadImage( 'missing.png' ), error => error === failure );
	assert.equal( b8._asyncActive, false );
	assert.equal( frames.size, 1 );
} );

/** Named typewriter fonts must resolve to their actual object before delegation. */
test( 'async typewriter resolves fonts and validates every numeric parameter', async () => {
	const { b8 } = setup();
	const font = {};
	const calls = [];
	b8.TextRenderer = {
		getFontByName( name ) { assert.equal( name, 'tiny' ); return font; },
		async printTypewriter( ...args ) { calls.push( args ); }
	};
	await b8.Async.typewriter( 'hello', 12, 0.1, 'tiny' );
	assert.deepEqual( calls, [ [ 'hello', 12, 0.1, font ] ] );
	for ( const value of [ null, true, '1', [], {}, NaN, Infinity ] ) {
		await assert.rejects( b8.Async.typewriter( 'hello', value ) );
		await assert.rejects( b8.Async.typewriter( 'hello', 12, value ) );
		await assert.rejects( b8.Async.readLine( '', '', value ) );
	}
	assert.equal( calls.length, 1 );
} );

/** Waiting presents once, uses milliseconds, and resumes only after its timer fires. */
test( 'async waits use controlled timers and resume the scene on completion', async () => {
	const { b8, frames, setGlobal } = setup();
	const timers = [];
	let renders = 0;
	setGlobal( 'setTimeout', ( callback, delay ) => timers.push( { callback, delay } ) );
	b8.Renderer.render = () => renders++;
	const waiting = b8.Async.wait( 0.0126 );
	assert.equal( frames.size, 0 );
	assert.equal( renders, 1 );
	assert.equal( timers[ 0 ].delay, 13 );
	timers[ 0 ].callback();
	await waiting;
	assert.equal( frames.size, 1 );
	for ( const value of [ null, true, '1', [], {}, NaN, Infinity ] ) await assert.rejects( b8.Async.wait( value ) );
	assert.equal( timers.length, 1 );
} );

/** Read irrelevant keys until one of the three documented continue actions arrives. */
test( 'waitForContinue ignores unrelated keys and accepts each continue action', async () => {
	for ( const key of [ 'Enter', 'ButtonA', ' ' ] ) {
		const { b8, frames } = setup();
		const keys = [ [ 'q' ], [ 'ArrowDown' ], [ key ] ];
		b8.Input = { async readKeyAsync() { return keys.shift(); } };
		await b8.Async.waitForContinue();
		assert.equal( keys.length, 0 );
		assert.equal( frames.size, 1 );
	}
} );

/** Load/error events are controlled so broken media never makes the test hang. */
test( 'async sound loading settles on success or error and releases its handlers', async () => {
	const { b8, frames, setGlobal } = setup();
	const instances = [];
	/** Minimal media transport exposes its callbacks without decoding any audio. */
	class Audio {
		constructor() { instances.push( this ); }
		load() { this.loaded = true; }
	}
	setGlobal( 'Audio', Audio );
	const loaded = b8.Async.loadSound( 'sound.wav' );
	const audio = instances[ 0 ];
	assert.equal( audio.src, 'sound.wav' );
	assert.equal( audio.loaded, true );
	assert.equal( frames.size, 0 );
	audio.oncanplaythrough();
	assert.equal( await loaded, audio );
	assert.equal( audio.oncanplaythrough, null );
	assert.equal( audio.onerror, null );
	const failed = b8.Async.loadSound( 'missing.wav' );
	let rejection;
	// Observe settlement before awaiting so a missing error handler fails promptly.
	const observed = failed.catch( error => { rejection = error; } );
	assert.equal( typeof instances[ 1 ].onerror, 'function' );
	instances[ 1 ].onerror();
	await setImmediate();
	assert.match( rejection?.message ?? '', /missing.wav/ );
	await observed;
	assert.equal( frames.size, 1 );
	assert.equal( b8._asyncActive, false );
	assert.equal( instances[ 1 ].onerror, null );
	for ( const value of [ undefined, null, true, 1, [], {} ] ) await assert.rejects( b8.Async.loadSound( value ) );
	assert.equal( instances.length, 2 );
} );

/** Synchronous platform errors must take the same cleanup path as media events. */
test( 'async sound loading recovers from constructor, source assignment and load exceptions', async () => {
	for ( const phase of [ 'constructor', 'src', 'load' ] ) {
		const { b8, frames, setGlobal } = setup();
		const failure = new Error( `${phase} failed` );
		let audio;
		/** Throw at a selected media API boundary, retaining the instance for cleanup checks. */
		class Audio {
			constructor() { if ( phase === 'constructor' ) throw failure; audio = this; }
			set src( value ) { if ( phase === 'src' ) throw failure; this.url = value; }
			load() { throw failure; }
		}
		setGlobal( 'Audio', Audio );
		await assert.rejects( b8.Async.loadSound( 'sound.wav' ), error => error === failure );
		if ( audio ) {
			assert.equal( audio.oncanplaythrough, null );
			assert.equal( audio.onerror, null );
		}
		assert.equal( b8._asyncActive, false );
		assert.equal( frames.size, 1 );
	}
} );

/** Dialog defaults and explicit overrides should propagate without mutating caller options. */
test( 'dialogs pass prompt, wrapping, defaults and typewriter delay through to menus', async () => {
	const { b8 } = setup();
	const calls = [];
	b8.Menu = { async display( choices, options ) { calls.push( [ choices, options ] ); return 2; } };
	b8.TextRenderer = { wrapText( text, width ) {
		assert.equal( text, 'one two' );
		assert.equal( width, 3 );
		return 'one\ntwo';
	} };
	assert.equal( await b8.Async.dialog( 'continue?' ), 2 );
	assert.deepEqual( plain( calls[ 0 ] ), [ [ 'OK' ], { prompt: 'continue?', center: true } ] );
	const options = { center: false, padding: 0 };
	await b8.Async.dialogTypewriter( 'one two', [ 'Yes', 'No' ], 3, 0.2, options );
	assert.deepEqual( plain( calls[ 1 ] ), [ [ 'Yes', 'No' ],
		{ prompt: 'one\ntwo', typewriter: true, center: false, delay: 0.2, padding: 0 } ] );
	assert.deepEqual( options, { center: false, padding: 0 } );
	for ( const width of [ null, true, '3', [], {}, NaN, Infinity ] ) {
		await assert.rejects( b8.Async.dialogTypewriter( 'text', [ 'OK' ], width ) );
	}
	assert.equal( calls.length, 2 );
} );
