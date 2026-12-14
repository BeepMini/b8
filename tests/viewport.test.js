/** @file Exercise viewport coordinates, scope restoration, validation and clearing. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

/**
 * Record canvas scopes and transforms without requiring a browser dependency.
 * @returns {Object} Context with observable operations and a balanced save stack.
 */
function makeContext() {
	return {
		operations: [], stack: [], x: 0, y: 0, fillStyle: 'original',
		save() { this.stack.push( { x: this.x, y: this.y, fillStyle: this.fillStyle } ); },
		restore() { Object.assign( this, this.stack.pop() ); },
		translate( x, y ) { this.x += x; this.y += y; this.operations.push( [ 'translate', x, y ] ); },
		resetTransform() { this.x = this.y = 0; this.operations.push( [ 'resetTransform' ] ); },
		clip( path ) { this.operations.push( [ 'clip', ...path.rectangles[ 0 ], this.x, this.y ] ); },
		fillRect( ...args ) { this.operations.push( [ 'fillRect', ...args, this.x, this.y ] ); },
		putImageData() { this.operations.push( [ 'putImageData' ] ); },
		scale() {},
		drawImage() { this.operations.push( [ 'drawImage', this.x, this.y ] ); }
	};
}

/**
 * Load the actual engine drawing modules with only platform services substituted.
 * @returns {Object} Engine plus the observed canvas context.
 */
function setup() {
	const b8 = { CONFIG: {
		CHR_WIDTH: 12, CHR_HEIGHT: 12, SCREEN_COLS: 4, SCREEN_ROWS: 4,
		BORDER_CHAR: 1, COLORS: [ '#000000', '#ffffff' ], SCREEN_COLORS: 1
	} };
	/** Separate paths let tests verify that viewport clipping does not call beginPath. */
	class Path2D {
		constructor() { this.rectangles = []; }
		rect( ...args ) { this.rectangles.push( args ); }
	}
	const scope = vm.createContext( { b8, Path2D } );
	for ( const module of [ 'internal/utilities', 'internal/core', 'internal/textrenderer', 'internal/tilemap', 'internal/particles', 'public' ] ) {
		// Real source paths keep these specialized harnesses visible to Node coverage.
		const source = new URL( `../src/${module}.js`, import.meta.url );
		vm.runInContext( readFileSync( source, 'utf8' ), scope, { filename: fileURLToPath( source ) } );
	}
	const ctx = makeContext();
	b8.Core.offCtx = ctx;
	b8.Core.offCanvas = { width: 48, height: 48 };
	b8.Core.preflight = () => {};
	b8.Utilities.fatal = message => { throw new Error( message ); };
	b8.Renderer = { markDirty() {} };
	b8.CursorRenderer = { setCursorVisible( value ) { b8.Core.drawState.cursorVisible = value; } };
	const font = { getColCount: () => 16, getCharWidth: () => 12, getCharHeight: () => 12, getImageForColor: () => ( {} ) };
	b8.TextRenderer.curFont_ = b8.TextRenderer.curTiles_ = font;
	return { b8, ctx };
}

/** Tile sizes and locate positions are converted to pixels before entering the scope. */
test( 'viewport uses locate and tile sizing, clipping before its independent pixel offset', () => {
	const { b8, ctx } = setup();
	b8.locate( 1, 2 );
	const result = b8.withViewport( 2, 1, () => 42, { offsetX: -5, offsetY: 9 } );
	assert.equal( result, 42 );
	assert.deepEqual( ctx.operations, [ [ 'clip', 12, 24, 24, 12, 0, 0 ], [ 'translate', -5, 9 ] ] );
	assert.equal( ctx.stack.length, 0 );
	assert.equal( ctx.x, 0 );
	assert.equal( ctx.y, 0 );
} );

/** A thrown child scope restores its parent, and a thrown parent restores the caller. */
test( 'nested viewport errors restore canvas, colours, cursor, visibility and fonts', () => {
	const { b8, ctx } = setup();
	const initial = { ...b8.Core.drawState };
	const font = b8.TextRenderer.curFont_;
	const error = new Error( 'drawing failed' );
	assert.throws( () => b8.withViewport( 4, 4, () => {
		b8.color( 1, 0 );
		b8.locate( 1, 1 );
		const parent = { ...b8.Core.drawState };
		assert.throws( () => b8.withViewport( 2, 2, () => {
			b8.locate( 0, 0 );
			b8.Core.drawState.cursorVisible = true;
			b8.TextRenderer.curFont_ = {};
			ctx.fillStyle = 'child';
			throw error;
		}, { offsetX: 3, offsetY: 4 } ), thrown => thrown === error );
		assert.deepEqual( { ...b8.Core.drawState }, parent );
		assert.equal( ctx.x, 5 );
		assert.equal( ctx.y, 6 );
		assert.equal( b8.TextRenderer.curFont_, font );
		throw error;
	}, { offsetX: 5, offsetY: 6 } ), thrown => thrown === error );
	assert.deepEqual( { ...b8.Core.drawState }, initial );
	assert.equal( ctx.stack.length, 0 );
	assert.equal( ctx.fillStyle, 'original' );
	assert.deepEqual( ctx.operations.filter( op => op[ 0 ] === 'clip' ), [
		[ 'clip', 0, 0, 48, 48, 0, 0 ], [ 'clip', 12, 12, 24, 24, 5, 6 ]
	] );
} );

/** Clear fills the fixed canvas through the clip instead of moving with the world. */
test( 'cls respects the active clip even with large offsets and restoreScreen is guarded', () => {
	const { b8, ctx } = setup();
	b8.locate( 0, 2 );
	b8.withViewport( 4, 2, () => {
		b8.cls( 1 );
		assert.equal( b8.Core.drawState.cursorRow, 0 );
		assert.throws( () => b8.restoreScreen( {} ), /inside a viewport/ );
	}, { offsetX: -200, offsetY: 200 } );
	assert.deepEqual( ctx.operations.slice( 0, 4 ), [
		[ 'clip', 0, 24, 48, 24, 0, 0 ], [ 'translate', -200, 200 ],
		[ 'resetTransform' ], [ 'fillRect', 0, 0, 48, 48, 0, 0 ]
	] );
	assert.equal( b8.Core.drawState.cursorRow, 2 );
	assert.equal( ctx.operations.some( op => op[ 0 ] === 'putImageData' ), false );
} );

/** Every existing renderer reaches the same translated offscreen canvas. */
test( 'viewport supports sprites, text, tilemaps, shapes and particles', () => {
	const { b8, ctx } = setup();
	b8.locate( 0, 1 );
	b8.withViewport( 4, 3, () => {
		b8.locate( 0, 0 );
		b8.spr( 1, 0, 0 );
		b8.printChar( 'A' );
		b8.Tilemap.draw( [ [ [ 1, 1, 0 ] ] ] );
		b8.fillRect( 0, 0, 3, 3 );
		b8.Particles.add( 5, 5, { color: 1 } );
		b8.Particles.render();
	}, { offsetY: 12 } );
	const draws = ctx.operations.filter( op => op[ 0 ] === 'drawImage' || op[ 0 ] === 'fillRect' );
	assert.equal( draws.filter( op => op[ 0 ] === 'drawImage' ).length, 3 );
	for ( const op of draws ) assert.deepEqual( op.slice( -2 ), [ 0, 12 ] );
} );

/** Sprite-local save/restore must be balanced before the viewport unwinds. */
test( 'a flipped sprite drawing error does not leak viewport clipping or translation', () => {
	const { b8, ctx } = setup();
	ctx.drawImage = () => { throw new Error( 'sprite failed' ); };
	assert.throws( () => b8.withViewport( 2, 2,
		() => b8.TextRenderer.spr( 1, 0, 0, null, 1 ), { offsetX: 12 } ), /sprite failed/ );
	assert.equal( ctx.stack.length, 0 );
	assert.equal( ctx.x, 0 );
} );

/** Reject invalid numbers and asynchronous callbacks before they can leak state. */
test( 'viewports reject invalid geometry and asynchronous callbacks and skip zero sizes', () => {
	const { b8, ctx } = setup();
	for ( const value of [ -1, NaN, Infinity, -Infinity ] ) {
		assert.throws( () => b8.withViewport( value, 1, () => {} ) );
		assert.throws( () => b8.withViewport( 1, value, () => {} ) );
	}
	for ( const value of [ NaN, Infinity, -Infinity, null ] ) {
		assert.throws( () => b8.withViewport( 1, 1, () => {}, { offsetX: value } ) );
		assert.throws( () => b8.withViewport( 1, 1, () => {}, { offsetY: value } ) );
	}
	let invoked = false;
	assert.throws( () => b8.withViewport( 1, 1, async () => { invoked = true; } ), /synchronous/ );
	assert.equal( invoked, false );
	assert.throws( () => b8.withViewport( 1, 1, () => ( { then() {} } ) ), /synchronous/ );
	assert.equal( ctx.stack.length, 0 );
	b8.withViewport( 0, 1, () => { invoked = true; } );
	b8.withViewport( 1, 0, () => { invoked = true; } );
	assert.equal( invoked, false );
	// Origin validation happens after converting the cursor to logical pixels.
	b8.Core.drawState.cursorCol = Infinity;
	assert.throws( () => b8.withViewport( 1, 1, () => {} ) );
} );
