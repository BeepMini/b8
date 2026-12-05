/** @file Observable drawing coordinates, font selection, colour state and particle lifetime. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, font } from './helpers/engine.js';

/** Prepare metadata for text and tiles while retaining the actual rendering code. */
function setup() {
	const engine = loadEngine( [ 'textrenderer', 'particles', 'public' ] );
	const text = font( 'text' );
	const tiles = font( 'tiles' );
	engine.b8.TextRenderer.fonts_ = { text, tiles, compact: font( 'compact', 6 ) };
	engine.b8.TextRenderer.curFont_ = text;
	engine.b8.TextRenderer.curTiles_ = tiles;
	engine.b8.TextRenderer.prepareCharMap();
	return engine;
}

test( 'repeated characters advance the cursor and zero repetitions draw nothing', () => {
	const { b8, draws } = setup();
	b8.color( 15, -1 );
	b8.locate( 1, 2 );
	b8.printChar( '-', 3 );
	assert.deepEqual( draws.filter( call => call.kind === 'image' ).map( call => call.args.slice( 4, 6 ) ), [ [ 12, 24 ], [ 24, 24 ], [ 36, 24 ] ] );
	assert.equal( b8.col(), 4 );
	assert.equal( b8.row(), 2 );
	const count = draws.length;
	b8.printChar( '-', 0 );
	assert.equal( draws.length, count );
	assert.throws( () => b8.printChar( '-', -1 ) );
	assert.throws( () => b8.printChar( '-', 1.5 ) );
} );

test( 'printRect draws a tile rectangle and restores its starting cursor', () => {
	const { b8, draws } = setup();
	b8.color( 15, -1 );
	b8.locate( 1, 1 );
	b8.printRect( 2, 2, '*' );
	assert.deepEqual( draws.filter( call => call.kind === 'image' ).map( call => call.args.slice( 4, 6 ) ), [ [ 12, 12 ], [ 24, 12 ], [ 12, 24 ], [ 24, 24 ] ] );
	assert.equal( b8.col(), 1 );
	assert.equal( b8.row(), 1 );
} );

test( 'text newlines return to the initial column and advance by the font row height', () => {
	const { b8, draws } = setup();
	b8.color( 15, -1 );
	b8.locate( 1, 1 );
	b8.print( 'AB\nC' );
	assert.deepEqual( draws.filter( call => call.kind === 'image' ).map( call => call.args.slice( 4, 6 ) ), [ [ 12, 12 ], [ 24, 12 ], [ 12, 24 ] ] );
	assert.equal( b8.col(), 2 );
	assert.equal( b8.row(), 2 );
} );

test( 'text colour escapes affect glyphs and restore the caller colours', () => {
	const { b8, draws } = setup();
	b8.color( 15, 0 );
	b8.print( '{{c1}}A{{b2}}B{{z}}C' );
	assert.deepEqual( draws.filter( call => call.kind === 'image' ).map( call => call.image.color ), [ 1, 1, 15 ] );
	assert.deepEqual( draws.filter( call => call.kind === 'fill' ).map( call => call.color ), [ b8.CONFIG.COLORS[ 0 ], b8.CONFIG.COLORS[ 2 ], b8.CONFIG.COLORS[ 0 ] ] );
	assert.equal( b8.getFgColor(), 15 );
	assert.equal( b8.getBgColor(), 0 );
	assert.equal( b8.col(), 3 );
} );

test( 'named text fonts and tile fonts are independent and overrides remain local', () => {
	const { b8, draws } = setup();
	b8.color( 15, -1 );
	const text = b8.TextRenderer.getFont();
	b8.print( 'AB', -1, 'compact' );
	assert.deepEqual( draws.filter( call => call.kind === 'image' ).map( call => call.args.slice( 4, 6 ) ), [ [ 0, 0 ], [ 6, 0 ] ] );
	assert.equal( b8.TextRenderer.getFont(), text );
	b8.TextRenderer.setFont( 'compact' );
	assert.equal( b8.TextRenderer.curTiles_.getCharWidth(), 12 );
	assert.equal( b8.TextRenderer.getFont().getCharWidth(), 6 );
	assert.throws( () => b8.TextRenderer.setFont( 'missing' ), /font not found/ );
	assert.equal( b8.TextRenderer.getFont(), b8.TextRenderer.fonts_.compact );
	b8.TextRenderer.setTileFont( 'compact' );
	assert.equal( b8.TextRenderer.curTiles_, b8.TextRenderer.fonts_.compact );
} );

test( 'transparent sprites skip background fills and multicolour sprites use image alpha', () => {
	const { b8, draws } = setup();
	b8.color( 15, -1 );
	b8.spr( 1, 3, 4 );
	assert.equal( draws.filter( call => call.kind === 'fill' ).length, 0 );
	const tiles = b8.TextRenderer.curTiles_;
	tiles.multicolor_ = true;
	b8.color( 0, 0 );
	b8.spr( 1, 3, 4 );
	assert.equal( draws.filter( call => call.kind === 'image' ).length, 2 );
	assert.equal( draws.at( -1 ).image.color, 0 );
	assert.equal( draws.filter( call => call.kind === 'fill' ).length, 0 );
} );

test( 'pixel text leaves the cursor and current font unchanged', () => {
	const { b8, draws } = setup();
	b8.color( 15, -1 );
	b8.locate( 3, 2 );
	const originalFont = b8.TextRenderer.getFont();
	b8.TextRenderer.drawText( 7, 9, 'AB', 'compact' );
	assert.deepEqual( draws.filter( call => call.kind === 'image' ).map( call => call.args.slice( 4, 6 ) ), [ [ 7, 9 ], [ 13, 9 ] ] );
	assert.equal( b8.col(), 3 );
	assert.equal( b8.row(), 2 );
	assert.equal( b8.TextRenderer.getFont(), originalFont );
} );

test( 'rotation restores canvas state when the sprite draw fails', () => {
	const { b8, ctx, draws } = setup();
	b8.color( 15, -1 );
	ctx.drawImage = () => { throw new Error( 'image failed' ); };
	assert.throws( () => b8.spr( 1, 0, 0, 90 ), /image failed/ );
	assert.equal( ctx.stack.length, 0 );
	assert.equal( draws.find( call => call.kind === 'rotate' ).args[ 0 ], Math.PI / 2 );
} );

test( 'shape drawing rounds pixel coordinates and clamps thick borders to fit', () => {
	const { b8, ctx, draws } = setup();
	b8.color( 15, 0 );
	ctx.fillStyle = 'caller';
	b8.drawRect( 2, 3, 4, 6, 20 );
	assert.deepEqual( draws.filter( call => call.kind === 'fill' ).map( call => call.args ), [
		[ 2, 3, 4, 2 ], [ 2, 7, 4, 2 ], [ 2, 3, 2, 6 ], [ 4, 3, 2, 6 ]
	] );
	assert.equal( ctx.fillStyle, 'caller' );
	draws.length = 0;
	b8.fillRect( 1.2, 2.8, 3.1, 4.9 );
	assert.deepEqual( draws.at( -1 ).args, [ 1, 3, 3, 5 ] );
} );

test( 'particle rendering uses centers and expired particles are removed safely', () => {
	const { b8, draws } = setup();
	b8.Particles.add( 10, 12, { size: 4, color: 15, life: 1 } );
	b8.Particles.render();
	assert.deepEqual( draws.at( -1 ).args, [ 8, 10, 4, 4 ] );
	b8.Particles.add( 1, 2, { life: 0.1 } );
	b8.Particles.update( 2 );
	assert.equal( b8.Particles.getParticles().length, 0 );
	b8.Particles.add( 1, 2, {} );
	b8.Particles.reset();
	assert.equal( b8.Particles.getParticles().length, 0 );
} );

test( 'cursor visibility owns one blink timer and draws at the current tile location', () => {
	const { b8, ctx, intervals, draws } = loadEngine( [ 'textrenderer', 'cursorRenderer', 'public' ] );
	b8.TextRenderer.curFont_ = font( 'text' );
	b8.locate( 1, 2 );
	b8.CursorRenderer.draw( ctx );
	assert.equal( draws.length, 0 );
	b8.CursorRenderer.setCursorVisible( true );
	b8.CursorRenderer.setCursorVisible( true );
	assert.equal( intervals.size, 1 );
	const timer = [ ...intervals.values() ][ 0 ];
	assert.equal( timer.delay, b8.CONFIG.CURSOR.BLINK_INTERVAL );
	timer.callback();
	b8.CursorRenderer.draw( ctx );
	assert.deepEqual( draws.at( -1 ).args, [ 13, 25, 10, 10 ] );
	timer.callback();
	const count = draws.length;
	b8.CursorRenderer.draw( ctx );
	assert.equal( draws.length, count );
	b8.CursorRenderer.setCursorVisible( false );
	assert.equal( intervals.size, 0 );
	assert.equal( b8.Core.drawState.cursorVisible, false );
} );

test( 'documented gravity keeps particle movement finite', () => {
	const { b8 } = setup();
	b8.Particles.add( 10, 20, { vx: 4, vy: 2, gravity: 8, life: 2 } );
	b8.Particles.update( 0.5 );
	const particle = b8.Particles.getParticles()[ 0 ];
	assert.equal( particle.x, 12 );
	assert.equal( particle.vy, 6 );
	assert.equal( particle.y, 23 );
} );

/** Default, zero, and upward gravity must produce finite, predictable motion. */
test( 'particles support default, zero and negative gravity over multiple updates', () => {
	const { b8 } = setup();
	for ( const props of [ {}, { gravity: 0 }, { gravity: -8 } ] ) {
		b8.Particles.clearAll();
		b8.Particles.add( 10, 20, { vx: 4, vy: 2, life: 2, ...props } );
		b8.Particles.update( 0.5 );
		b8.Particles.update( 0.5 );
		const particle = b8.Particles.getParticles()[ 0 ];
		const gravity = props.gravity ?? 0;
		assert.equal( particle.x, 14 );
		assert.equal( particle.vy, 2 + gravity );
		assert.equal( particle.y, 22 + 0.75 * gravity );
		assert.equal( particle.life, 1 );
	}
} );

/** Explosion particles must receive the same documented gravity as individual ones. */
test( 'explosion particles inherit their configured gravity', () => {
	const { b8 } = loadEngine( [ 'random', 'particles' ] );
	b8.Random.setSeed( 'gravity' );
	b8.Particles.createExplosion( 10, 20, 3, { gravity: 8, life: 2 } );
	const initial = b8.Particles.getParticles().map( particle => ( { ...particle } ) );
	b8.Particles.update( 0.5 );
	for ( const [ index, particle ] of b8.Particles.getParticles().entries() ) {
		assert.equal( particle.gravity, 8 );
		assert.equal( particle.vy, initial[ index ].vy + 4 );
		assert.equal( particle.y, 20 + particle.vy * 0.5 );
	}
} );
