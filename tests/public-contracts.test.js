/** @file Public API contracts, mixed-type inputs and state preservation on failure. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, font, plain } from './helpers/engine.js';

/** Include values JavaScript often coerces accidentally, plus non-finite numbers. */
const invalidNumbers = [ undefined, null, true, false, '', '12', [], {}, NaN, Infinity, -Infinity, 1n, Symbol( 'value' ), () => 1 ];

/** Register metadata-only fonts so public selection uses the actual renderer registry. */
function setup() {
	const engine = loadEngine( [ 'textrenderer', 'input', 'music', 'sfx', 'public' ] );
	const { b8 } = engine;
	b8.TextRenderer.fonts_[ 'default-thin' ] = font( 'default-thin', 6, 12 );
	b8.TextRenderer.fonts_.wide = font( 'wide', 12, 24 );
	b8.TextRenderer.fonts_.tiles = font( 'tiles' );
	b8.setFont();
	b8.setTileFont();
	b8.Input.init();
	return engine;
}

/** A public getter must return the selected font and keep tile selection independent. */
test( 'public font getters return registered objects and missing fonts preserve selections', () => {
	const { b8 } = setup();
	const initial = b8.TextRenderer.fonts_[ 'default-thin' ];
	assert.equal( b8.getFont(), initial );
	b8.setFont( 'wide' );
	assert.equal( b8.getFont(), b8.getFontByName( 'wide' ) );
	assert.equal( b8.TextRenderer.curTiles_, b8.getFontByName( 'tiles' ) );
	assert.throws( () => b8.setFont( 'missing' ), /not found/ );
	assert.equal( b8.getFont(), b8.getFontByName( 'wide' ) );
	b8.setFont( null );
	assert.equal( b8.getFont(), initial );
} );

/** Invalid second arguments must not partially commit a new foreground or column. */
test( 'colour and cursor setters reject mixed types without partial state changes', () => {
	const { b8 } = setup();
	for ( const value of invalidNumbers ) {
		b8.color( 2, 3 );
		b8.locate( 1, 2 );
		const before = { ...b8.Core.drawState };
		assert.throws( () => b8.Core.setColor( value, 4 ) );
		assert.deepEqual( plain( b8.Core.drawState ), before );
		assert.throws( () => b8.Core.setCursorLocation( value, 4 ) );
		assert.deepEqual( plain( b8.Core.drawState ), before );
		// Undefined explicitly means "leave the second argument unchanged".
		if ( value === undefined ) continue;
		assert.throws( () => b8.Core.setColor( 8, value ) );
		assert.deepEqual( plain( b8.Core.drawState ), before );
		assert.throws( () => b8.Core.setCursorLocation( 4, value ) );
		assert.deepEqual( plain( b8.Core.drawState ), before );
	}
	b8.color( 2.6, -1 );
	assert.equal( b8.getFgColor(), 3 );
	assert.equal( b8.getBgColor(), -1 );
	b8.locate( 1.3, 2.8 );
	assert.equal( b8.col(), 1.5 );
	assert.equal( b8.row(), 3 );
	b8.locate( 2 );
	assert.equal( b8.row(), 3 );
} );

/** Rejected frame setup must not cancel or replace the already running frame loop. */
test( 'invalid public frame handlers and rates leave the active schedule unchanged', () => {
	const { b8, frames } = setup();
	b8.frame( () => {}, () => {}, 30 );
	const scheduled = [ ...frames.keys() ];
	for ( const value of invalidNumbers ) {
		// The optional frame rate uses its default when explicitly undefined.
		if ( value !== undefined ) {
			assert.throws( () => b8.frame( null, null, value ) );
			assert.deepEqual( [ ...frames.keys() ], scheduled );
		}
	}
	for ( const value of [ false, true, 1, 'handler', [], {} ] ) {
		assert.throws( () => b8.frame( value ) );
		assert.throws( () => b8.frame( null, value ) );
		assert.deepEqual( [ ...frames.keys() ], scheduled );
	}
} );

/** The public music helper must reach the library's real music module. */
test( 'public song playback reaches Music and rejects non-string songs before playback', () => {
	const { b8, setGlobal } = setup();
	const songs = [];
	setGlobal( 'p1', song => songs.push( song ) );
	b8.playSong( '120\n0|C D E|' );
	assert.deepEqual( songs, [ '120\n0|C D E|' ] );
	for ( const value of [ null, undefined, 1, false, [], {} ] ) assert.throws( () => b8.playSong( value ) );
	assert.equal( songs.length, 1 );
} );

/** Input validation should not consume held/pressed input as a side effect. */
test( 'public key APIs reject non-string names without losing pending input', () => {
	const { b8 } = setup();
	b8.Input.onKeyDown( { key: 'q', preventDefault() {} } );
	for ( const value of [ undefined, null, false, 1, [], {} ] ) {
		assert.throws( () => b8.key( value ) );
		assert.throws( () => b8.keyp( value ) );
	}
	assert.equal( b8.key( 'q' ), true );
	assert.equal( b8.keyp( 'q' ), true );
	b8.Input.onEndFrame();
	assert.equal( b8.key( 'q' ), true );
	assert.equal( b8.keyp( 'q' ), false );
} );
