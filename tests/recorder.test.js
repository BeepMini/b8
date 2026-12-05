/** @file Exercise recorder timing, native pixels, keyboard toggles and downloads. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';

/**
 * Load the plugin with browser and encoder substitutes, without spawning workers.
 * @returns {Object} Recorder and observable capture/download activity.
 */
function setup() {
	const state = { encoders: [], downloads: 0, intervals: new Map(), errors: [], captures: [] };
	const b8 = { CONFIG: { CRT_ENABLE: false }, Core: {
		offCanvas: { width: 160, height: 120 },
		// Display stretching is CSS-only; backing pixels remain native size.
		realCanvas: { width: 160, height: 120 },
		offCtx: { getImageData( ...args ) {
			state.captures.push( args );
			return { data: new Uint8ClampedArray( 4 ), width: 160, height: 120 };
		} }
	} };
	/** Minimal gif.js interface; retain frames and callbacks for assertions. */
	class GIF {
		/** @param {Object} options - Encoder settings supplied by the plugin. */
		constructor( options ) { this.options = options; this.frames = []; this.events = {}; state.encoders.push( this ); }
		/** Store an event callback. */
		on( name, callback ) { this.events[ name ] = callback; }
		/** Retain captured pixels and GIF delay. */
		addFrame( pixels, options ) { this.frames.push( { pixels, options } ); }
		/** Mark encoding as started. */
		render() { this.running = true; }
	}
	const context = vm.createContext( {
		b8, GIF, console: { error: ( ...args ) => state.errors.push( args ) },
		document: {
			addEventListener: ( name, handler ) => { state.keydown = handler; },
			body: { appendChild() {} },
			createElement: () => ( { click() { state.downloads++; state.filename = this.download; }, remove() {} } )
		},
		URL: { createObjectURL: () => 'blob:recording', revokeObjectURL() {} },
		setTimeout() {},
		setInterval: ( callback, delay ) => { state.intervals.set( callback, delay ); return callback; },
		clearInterval: id => state.intervals.delete( id )
	} );
	// Use the real URL helper so filename assertions cover its sanitization rules.
	vm.runInContext( readFileSync( new URL( '../src/internal/utilities.js', import.meta.url ), 'utf8' ), context );
	vm.runInContext( readFileSync( new URL( '../src/plugins/recorder/recorder.js', import.meta.url ), 'utf8' ), context );
	return { b8, state, context };
}

/** Frames use native dimensions and independent snapshots, with 100 ms delays. */
test( 'recorder captures native pixels at 10 fps and downloads on completion', () => {
	const { b8, state } = setup();
	b8.Recorder.setWorkerScript( '/vendor/gif.worker.js' );
	state.keydown( { key: '9' } );
	const gif = state.encoders[ 0 ];
	assert.equal( gif.options.width, 160 );
	assert.equal( gif.options.height, 120 );
	assert.equal( gif.options.workerScript, '/vendor/gif.worker.js' );
	assert.equal( gif.frames.length, 1 );
	for ( const [ capture, delay ] of state.intervals ) {
		assert.equal( delay, 100 );
		capture();
	}
	assert.deepEqual( state.captures.map( args => Array.from( args ) ), [ [ 0, 0, 160, 120 ], [ 0, 0, 160, 120 ] ] );
	assert.notEqual( gif.frames[ 0 ].pixels, gif.frames[ 1 ].pixels );
	assert.ok( gif.frames.every( frame => frame.options.delay === 100 ) );
	state.keydown( { key: '9', repeat: true } );
	assert.equal( gif.running, undefined );
	state.keydown( { key: '9' } );
	assert.equal( gif.running, true );
	assert.equal( state.intervals.size, 0 );
	assert.equal( b8.Recorder.start(), false );
	assert.equal( state.downloads, 0 );
	gif.events.finished( {} );
	assert.equal( state.downloads, 1 );
	assert.match( state.filename, /^beepmini-\d+\.gif$/ );
	assert.equal( b8.Recorder.start(), true );
	// Read the configured game name at save time and retain the timestamp suffix.
	b8.CONFIG.NAME = 'My Game / Adventure!';
	b8.Recorder.stop();
	state.encoders[ 1 ].events.finished( {} );
	assert.match( state.filename, /^my-game-adventure-\d+\.gif$/ );
} );

/** Enabled effects are read directly from native-size presentation pixels. */
test( 'recorder includes CRT presentation and follows effect toggles during capture', () => {
	const { b8, state, context } = setup();
	const reads = [];
	const pixels = { source: 'CRT pixels' };
	b8.Core.realCtx = {
		getImageData( ...args ) { reads.push( args ); return pixels; }
	};
	// Capturing pixels should neither allocate a canvas nor redraw the screen.
	context.document.createElement = () => {
		throw new Error( 'Unexpected intermediate canvas' );
	};
	b8.CONFIG.CRT_ENABLE = true;
	assert.equal( b8.Recorder.start(), true );
	const gif = state.encoders[ 0 ];
	assert.equal( gif.frames[ 0 ].pixels, pixels );
	assert.deepEqual( reads[ 0 ], [ 0, 0, 160, 120 ] );
	const capture = state.intervals.keys().next().value;
	capture();
	assert.equal( reads.length, 2 );
	b8.CONFIG.CRT_ENABLE = false;
	capture();
	assert.equal( reads.length, 2 );
	assert.equal( state.captures.length, 1 );
	assert.notEqual( gif.frames[ 2 ].pixels, pixels );
} );

/** Unready engines, text entry and missing dependencies do not break gameplay. */
test( 'recorder ignores text entry and recovers from capture failures', () => {
	const { b8, state, context } = setup();
	for ( const event of [
		{ key: '8' }, { key: '9', ctrlKey: true },
		{ key: '9', target: { tagName: 'INPUT' } },
		{ key: '9', target: { isContentEditable: true } }
	] ) state.keydown( event );
	assert.equal( state.encoders.length, 0 );
	const canvas = b8.Core.offCanvas;
	b8.Core.offCanvas = null;
	assert.equal( b8.Recorder.start(), false );
	b8.Core.offCanvas = canvas;
	const Encoder = context.GIF;
	context.GIF = undefined;
	assert.equal( b8.Recorder.start(), false );
	context.GIF = Encoder;
	const getPixels = b8.Core.offCtx.getImageData;
	b8.Core.offCtx.getImageData = () => { throw new Error( 'Tainted canvas' ); };
	assert.equal( b8.Recorder.start(), false );
	assert.equal( state.intervals.size, 0 );
	b8.Core.offCtx.getImageData = getPixels;
	assert.equal( b8.Recorder.start(), true );
	assert.equal( state.errors.length, 2 );
} );
