/** @file Verify worker streaming, bounded capture, native pixels and downloads. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

/**
 * Run the actual serialized worker in an isolated realm with queued messages.
 * The gifenc substitute records writes, letting tests inspect lifetime and delay.
 *
 * @returns {Object} Engine, message queues, encoder writes and browser activity.
 */
function setup() {

	const state = { workers: [], blobs: new Map(), intervals: new Map(), errors: [], reads: [], writes: [], downloads: [], imports: [] };
	// Control the monotonic clock independently of timer callbacks to model throttling.
	state.now = 0;
	const b8 = { CONFIG: { CRT_ENABLE: false }, Core: {
		// A separate DOM container holds display-only overlays, never canvas pixels.
		container: { appendChild( element ) { state.indicator = element; } },
		offCanvas: { width: 160, height: 120 },
		offCtx: { getImageData( ...args ) {
			state.reads.push( args );
			return { data: new Uint8ClampedArray( [ 255, 0, 0, 255 ] ) };
		} }
	} };

	/** Blob stand-in retains worker source and GIF output for inspection. */
	class Blob {
		constructor( parts, options ) { this.parts = parts; this.type = options.type; }
	}

	/** Execute the worker source, keeping both directions asynchronous. */
	class Worker {
		constructor( url ) {

			this.queue = [];
			this.replies = [];
			this.scope = {
				Uint8Array,
				postMessage: ( message, transfers ) => this.replies.push( { message, transfers } ),
				close() {},
				importScripts: url => {

					state.imports.push( url );
					// Match the CommonJS export shape of the pinned CDN bundle.
					this.scope.module.exports = {
						GIFEncoder: () => ( {
							writeFrame: ( index, width, height, options ) => state.writes.push( { index, width, height, options } ),
							finish: () => { state.finished = true; },
							bytesView: () => new Uint8Array( [ 71, 73, 70 ] )
						} ),
						quantize: ( rgba, maxColors ) => {

							assert.equal( maxColors, 64 );
							return [ [ 255, 0, 0 ] ];

						},
						applyPalette: () => new Uint8Array( [ 0 ] )
					};

				}
			};
			this.scope.self = this.scope;
			vm.runInNewContext( state.blobs.get( url ).parts.join( '' ), this.scope );
			state.workers.push( this );

		}

		/** Transfer raw pixel ownership, as a browser worker does. */
		postMessage( message, transfers = [] ) {

			this.queue.push( structuredClone( message, { transfer: transfers } ) );

		}

		/** Process one page message and deliver all resulting replies. */
		step() {

			this.scope.onmessage( { data: this.queue.shift() } );
			for ( const reply of this.replies.splice( 0 ) ) this.onmessage( { data: reply.message } );

		}

		/** Track resource cleanup. */
		terminate() { this.terminated = true; }
	}

	const context = vm.createContext( {
		b8, Worker, Blob,
		performance: { now: () => state.now },
		console: { error: ( ...args ) => state.errors.push( args ) },
		document: {
			addEventListener: ( name, callback ) => {

				if ( name === 'keydown' ) state.keydown = callback;
				else state.afterDraw = callback;

			},
			body: { appendChild() {} },
			createElement: tagName => ( {
				tagName,
				style: {},
				attributes: {},
				setAttribute( name, value ) { this.attributes[ name ] = value; },
				click() { state.downloads.push( this.download ); },
				remove() { this.removed = true; },
				animate( frames, options ) {

					this.animation = { frames, options, cancel() { this.cancelled = true; } };
					return this.animation;

				}
			} )
		},
		URL: {
			createObjectURL( blob ) { const url = `blob:${state.blobs.size}`; state.blobs.set( url, blob ); return url; },
			revokeObjectURL() {}
		},
		setTimeout() {},
		setInterval: ( callback, delay ) => { assert.equal( delay, 1000 / 15 ); state.intervals.set( callback, delay ); return callback; },
		clearInterval: id => state.intervals.delete( id )
	} );
	for ( const path of [ 'internal/utilities.js', 'plugins/recorder/recorder.js' ] ) {

		// Preserve source identity so recorder execution appears in coverage reports.
		const source = new URL( `../src/${path}`, import.meta.url );
		vm.runInContext( readFileSync( source, 'utf8' ), context, { filename: fileURLToPath( source ) } );

	}
	return { b8, state, tick: ( milliseconds = 1000 / 15, numUpdates = 2 ) => {

		state.now += milliseconds;
		state.afterDraw( { detail: { numUpdates } } );

	} };

}

/** The blinking DOM label follows capture lifecycle without entering frame messages. */
test( 'recording overlay appears on capture and disappears immediately on stop or failure', () => {

	const { b8, state, tick } = setup();
	b8.Recorder.start();
	const worker = state.workers[ 0 ];
	assert.equal( state.indicator, undefined );
	worker.step();
	assert.equal( state.indicator, undefined );
	tick( 0 );
	const indicator = state.indicator;
	assert.equal( indicator.tagName, 'span' );
	assert.equal( indicator.textContent, '\u25cf RECORDING' );
	assert.match( indicator.style.cssText, /bottom: 8px/ );
	assert.match( indicator.style.cssText, /left: 8px/ );
	assert.equal( indicator.animation.options.duration, 1000 );
	assert.equal( indicator.animation.options.iterations, Infinity );
	assert.equal( indicator.removed, undefined );
	assert.deepEqual( Object.keys( worker.queue[ 0 ] ).sort(), [ 'buffer', 'delay', 'height', 'type', 'width' ] );

	b8.Recorder.stop();
	assert.equal( indicator.removed, true );
	assert.equal( indicator.animation.cancelled, true );
	assert.equal( state.downloads.length, 0 ); // Hidden before encoding completes.
	worker.step();
	worker.step();

	b8.Recorder.start();
	const nextWorker = state.workers[ 1 ];
	nextWorker.step();
	tick( 0 );
	assert.notEqual( state.indicator, indicator );
	nextWorker.onerror( { message: 'Worker failed' } );
	assert.equal( state.indicator.removed, true );
	assert.equal( state.indicator.animation.cancelled, true );

} );

/** Capture cadence follows updates, ignoring extra draws and worker reply timing. */
test( 'capture follows every second update and collapses catch-up draws', () => {

	const { b8, state, tick } = setup();
	b8.Recorder.start();
	const worker = state.workers[ 0 ];
	worker.step();
	assert.equal( worker.queue.length, 0 );

	tick( 16, 1 );
	tick( 1, 0 );
	tick( 1, 0 );
	assert.equal( state.reads.length, 0 );
	tick( 15, 1 );
	assert.equal( state.reads.length, 1 );
	worker.step();
	assert.equal( state.reads.length, 1 ); // A worker reply cannot initiate capture.

	tick( 50, 3 );
	assert.equal( state.reads.length, 2 ); // Only one presented image exists.
	worker.step();
	tick( 17, 1 );
	assert.equal( state.reads.length, 3 ); // Keep the odd update remainder.

} );

/** Frames encode during recording, with one in-flight message and preserved delays. */
test( 'live recording bounds raw frames and finishes after queued work', () => {

	const { b8, state, tick } = setup();
	state.keydown( { key: '9' } );
	const worker = state.workers[ 0 ];
	worker.step(); // Load the CDN module; wait for the next eligible game draw.
	tick( 0 );
	assert.equal( state.imports[ 0 ], 'https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.js' );
	assert.equal( worker.queue.length, 1 );
	tick();
	tick();
	assert.equal( worker.queue.length, 1 );
	assert.equal( state.reads.length, 1 );
	worker.step(); // Hold the first indexed frame, releasing its raw pixels.
	tick();
	assert.equal( worker.queue[ 0 ].delay, 200 );
	worker.step(); // Encode the preceding frame before recording stops.
	assert.equal( state.writes.length, 1 );
	assert.equal( state.writes[ 0 ].options.delay, 200 );
	assert.equal( state.writes[ 0 ].width, 160 );
	assert.equal( state.writes[ 0 ].height, 120 );
	state.keydown( { key: '9', repeat: true } );
	assert.equal( worker.queue.length, 0 );
	state.keydown( { key: '9' } );
	assert.equal( state.intervals.size, 0 );
	assert.equal( b8.Recorder.start(), false );
	worker.step();
	assert.equal( state.writes[ 1 ].options.delay, 10 );
	assert.equal( state.finished, true );
	assert.equal( worker.terminated, true );
	assert.match( state.downloads[ 0 ], /^beepmini-\d+\.gif$/ );
	assert.equal( b8.Recorder.start(), true );

} );

/** GIF centisecond rounding preserves the cumulative duration at 15 fps. */
test( '15 fps frame delays do not accumulate rounding drift', () => {

	const { b8, state, tick } = setup();
	b8.Recorder.start();
	const worker = state.workers[ 0 ];
	worker.step();
	tick( 0 );
	worker.step();
	for ( let frame = 1; frame < 15; frame++ ) {

		tick();
		worker.step();

	}
	// Stop one interval after the last capture without requesting another sample.
	state.now += 1000 / 15;
	b8.Recorder.stop();
	worker.step();
	const delays = state.writes.map( frame => frame.options.delay );
	assert.equal( delays.length, 15 );
	assert.equal( delays.reduce( ( total, delay ) => total + delay, 0 ), 1000 );
	assert.ok( delays.every( delay => delay === 60 || delay === 70 ) );

} );

/** Real time between callbacks, and through stop, determines playback duration. */
test( 'delayed and skipped draws preserve measured playback time', () => {

	const { b8, state, tick } = setup();
	b8.Recorder.start();
	const worker = state.workers[ 0 ];
	worker.step();
	tick( 0 );
	worker.step();

	// A single timer callback arrives a full second after the first capture.
	tick( 1000 );
	assert.equal( worker.queue[ 0 ].delay, 1000 );

	// A busy-worker tick must not reset the last successful capture timestamp.
	tick( 250 );
	assert.equal( worker.queue.length, 1 );
	worker.step();
	tick( 750 );
	assert.equal( worker.queue[ 0 ].delay, 1000 );

	// Stop after a gap with no timer callbacks, including an in-flight frame.
	state.now += 430;
	b8.Recorder.stop();
	worker.step();
	worker.step();
	assert.deepEqual( state.writes.map( frame => frame.options.delay ), [ 1000, 1000, 430 ] );
	assert.equal( state.writes.reduce( ( total, frame ) => total + frame.options.delay, 0 ), 2430 );

} );

/** Effects are captured without resampling; a stop waits for the pending frame. */
test( 'CRT pixels, transfer ownership and configured filenames survive streaming', () => {

	const { b8, state, tick } = setup();
	let pixels;
	b8.Core.realCtx = { getImageData( ...args ) {

		assert.deepEqual( args, [ 0, 0, 160, 120 ] );
		pixels = new Uint8ClampedArray( [ 0, 255, 0, 255 ] );
		return { data: pixels };

	} };
	b8.CONFIG.CRT_ENABLE = true;
	b8.CONFIG.NAME = 'My Game / Adventure!';
	b8.Recorder.start();
	const worker = state.workers[ 0 ];
	worker.step();
	tick( 0 );
	assert.equal( pixels.byteLength, 0 ); // The page no longer owns the raw buffer.
	worker.step();
	b8.CONFIG.CRT_ENABLE = false;
	tick();
	assert.equal( state.reads.length, 1 );
	b8.Recorder.stop();
	assert.deepEqual( worker.queue.map( message => message.type ), [ 'frame', 'finish' ] );
	worker.step();
	worker.step();
	assert.match( state.downloads[ 0 ], /^my-game-adventure-\d+\.gif$/ );

} );

/** Startup cancellation and asynchronous failures release resources for a retry. */
test( 'worker and canvas failures recover, while text entry is ignored', () => {

	const { b8, state, tick } = setup();
	for ( const event of [ { key: '8' }, { key: '9', ctrlKey: true }, { key: '9', target: { tagName: 'INPUT' } } ] ) {

		state.keydown( event );

	}
	assert.equal( state.workers.length, 0 );
	b8.Recorder.start();
	assert.equal( b8.Recorder.stop(), true );
	assert.equal( state.workers[ 0 ].terminated, true );
	assert.equal( state.downloads.length, 0 );
	b8.Recorder.start();
	state.workers[ 1 ].onerror( { message: 'CDN unavailable' } );
	assert.equal( state.workers[ 1 ].terminated, true );
	b8.Recorder.start();
	b8.Core.offCtx.getImageData = () => { throw new Error( 'Tainted canvas' ); };
	state.workers[ 2 ].step();
	tick( 0 );
	assert.equal( state.workers[ 2 ].terminated, true );
	assert.equal( state.intervals.size, 0 );
	assert.equal( state.errors.length, 2 );
	assert.equal( b8.Recorder.start(), true );

} );
