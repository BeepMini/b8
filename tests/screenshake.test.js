/** @file Screenshake modes exercised through the public API and actual presentation code. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Load the real renderer after the helper's presentation stub and fix random offsets. */
function setup() {
	const engine = loadEngine( [ 'public' ] );
	const { b8, ctx, evaluate, draws } = engine;
	// Keep renderer coverage attributed even though it loads after the presentation stub.
	const source = new URL( '../src/internal/render.js', import.meta.url );
	evaluate( readFileSync( source, 'utf8' ), source );
	evaluate( 'Math.random = () => 0.99;' );
	b8.Core.realCtx = ctx;
	ctx.clearRect = () => {};
	b8.CursorRenderer = { draw() {} };
	b8.Core.deltaTime = 0.25;
	/** Return the presentation offset after rendering one frame. */
	function renderOffset() {
		draws.length = 0;
		b8.Renderer.render();
		return draws.find( draw => draw.kind === 'image' ).args.slice( 0, 2 );
	}
	return { ...engine, renderOffset };
}

/** Large elapsed times must not decay or expire continuous shaking. */
test( 'continuous screenshake holds its strength until explicitly stopped', () => {
	const { b8, renderOffset } = setup();
	assert.equal( b8.screenShake( true ), true );
	assert.deepEqual( renderOffset(), [ 3, 3 ] );
	b8.Core.deltaTime = 3600;
	for ( let frame = 0; frame < 4; frame++ ) {
		assert.deepEqual( renderOffset(), [ 3, 3 ] );
	}
	assert.equal( b8.screenShake( false ), true );
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
	b8.screenShake( false );
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
} );

/** Existing duration-based shakes still fade and can replace continuous shaking. */
test( 'timed screenshake keeps its default, decay, expiry and offset bounds', () => {
	const { b8, renderOffset } = setup();
	b8.screenShake();
	assert.deepEqual( renderOffset(), [ 3, 3 ] );
	assert.deepEqual( renderOffset(), [ 1, 1 ] );
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
	b8.screenShake( true );
	b8.screenShake( 0.25 );
	assert.deepEqual( renderOffset(), [ 1, 1 ] );
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
	b8.screenShake( 10 );
	assert.deepEqual( renderOffset(), [ 6, 6 ] );
	b8.screenShake( false );
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
} );

/** Restarting continuous mode clears a previous timer and reset clears both modes. */
test( 'continuous shake replaces timed shake and renderer reset stops either mode', () => {
	const { b8, renderOffset } = setup();
	b8.screenShake( 10 );
	b8.screenShake( true );
	assert.deepEqual( renderOffset(), [ 3, 3 ] );
	b8.Renderer.reset();
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
	b8.screenShake( 10 );
	b8.Renderer.reset();
	assert.deepEqual( renderOffset(), [ 0, 0 ] );
} );

/** Invalid values must leave the currently active effect intact. */
test( 'screenshake validates numeric and boolean input without changing an active effect', () => {
	const { b8, renderOffset } = setup();
	b8.Utilities.warn = () => {};
	b8.screenShake( true );
	for ( const value of [ 'true', null, {}, NaN ] ) {
		assert.throws( () => b8.screenShake( value ) );
	}
	for ( const value of [ 0, -1 ] ) {
		assert.equal( b8.screenShake( value ), false );
	}
	assert.deepEqual( renderOffset(), [ 3, 3 ] );
} );
