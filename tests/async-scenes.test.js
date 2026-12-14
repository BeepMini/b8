/** @file Async API pause ownership using real scenes and the controlled frame scheduler. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Start a scene and expose an async operation whose completion the test controls. */
function setup() {
	const engine = loadEngine( [ 'scene', 'public', 'public-async' ] );
	const { b8 } = engine;
	let resolve;
	let reject;
	const pending = new Promise( ( yes, no ) => { resolve = yes; reject = no; } );
	b8.Async.probe = () => pending;
	b8.Scene.add( 'game', { render() {} } );
	b8.Scene.set( 'game' );
	return { ...engine, resolve, reject };
}

/** Fulfillment and rejection must both release only the wrapper's own pause. */
test( 'async completion restores running scenes and preserves explicit pauses', async () => {
	for ( const paused of [ false, true ] ) {
		for ( const fails of [ false, true ] ) {
			const { b8, frames, resolve, reject } = setup();
			if ( paused ) b8.Scene.pause();
			const result = b8.Async.probe();
			assert.equal( frames.size, 0 );
			if ( fails ) {
				const rejected = assert.rejects( result, /probe failed/ );
				reject( new Error( 'probe failed' ) );
				await rejected;
			} else {
				resolve( 42 );
				assert.equal( await result, 42 );
			}
			assert.equal( frames.size, paused ? 0 : 1 );
			assert.equal( b8._asyncActive, false );
		}
	}
} );

/** A newer scene operation owns scheduling even when the old async call finishes later. */
test( 'async cleanup respects later pause, resume, switch and reset operations', async () => {
	for ( const action of [ 'pause', 'resume', 'switch', 'reset' ] ) {
		const { b8, frames, resolve } = setup();
		const result = b8.Async.probe();
		if ( action === 'switch' ) {
			b8.Scene.add( 'other', { render() {} } );
			b8.Scene.set( 'other' );
		} else {
			b8.Scene[ action ]();
		}
		const scheduled = [ ...frames.keys() ];
		resolve();
		await result;
		assert.deepEqual( [ ...frames.keys() ], scheduled );
		assert.equal( b8.Scene.get(), action === 'reset' ? null : action === 'switch' ? 'other' : 'game' );
	}
} );

/** Nested dialogs share the outer pause and must not restart the loop early. */
test( 'nested async calls restore once and preflight failures release bookkeeping', async () => {
	const { b8, frames, resolve } = setup();
	b8.Async.outer = async () => {
		await b8.Async.probe();
		assert.equal( frames.size, 0 );
	};
	const result = b8.Async.outer();
	resolve();
	await result;
	assert.equal( frames.size, 1 );
	b8.Core.preflight = () => { throw new Error( 'preflight failed' ); };
	await assert.rejects( b8.Async.probe(), /preflight failed/ );
	assert.equal( b8._asyncActive, false );
	// Restore validation so a subsequent call can demonstrate recovery.
	b8.Core.preflight = () => {};
	await b8.Async.probe();
	assert.equal( frames.size, 1 );
} );

/** Scene startup must not overwrite a pause introduced synchronously by its init callback. */
test( 'async work started during scene initialization keeps the loop paused', async () => {
	const { b8, frames, resolve } = setup();
	let result;
	b8.Scene.add( 'loading', {
		init() { result = b8.Async.probe(); },
		render() {}
	} );
	b8.Scene.set( 'loading' );
	assert.equal( frames.size, 0 );
	resolve();
	await result;
	assert.equal( frames.size, 1 );
	assert.equal( b8.Scene.get(), 'loading' );
} );
