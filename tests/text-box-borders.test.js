import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

/**
 * Load box entry points with real validation and minimal browser substitutes.
 *
 * @returns {Object} Engine instance ready for box and menu tests.
 */
function loadBoxEngine() {
	const b8 = {
		CONFIG: { BORDER_CHAR: 1, SCREEN_COLS: 20, SCREEN_ROWS: 20, SFX: {} },
		Core: {
			drawState: { cursorCol: 0, cursorRow: 0, fgColor: 15, bgColor: 0 },
			preflight() {}
		}
	};
	const context = vm.createContext( { b8 } );
	for ( const file of [ 'internal/utilities', 'public', 'internal/textrenderer', 'internal/menu' ] ) {
		// Real source paths keep these specialized harnesses visible to Node coverage.
		const source = new URL( `../src/${file}.js`, import.meta.url );
		vm.runInContext( readFileSync( source, 'utf8' ), context, { filename: fileURLToPath( source ) } );
	}
	// Report invalid inputs without needing the browser crash screen.
	b8.Utilities.fatal = message => { throw new Error( message ); };
	b8.TextRenderer.curTiles_ = { getColCount: () => 10 };
	return b8;
}

/** Both public and renderer APIs accept custom objects and legacy character seeds. */
test( 'printBox resolves border indices and preserves custom objects', () => {
	const b8 = loadBoxEngine();
	const calls = [];
	b8.TextRenderer.drawBox = ( ...args ) => calls.push( args );
	const borders = Object.freeze( { NW: 1, NE: 2, SW: 3, SE: 4, N: 0, S: 6, E: 7, W: 8 } );
	b8.TextRenderer.printBox( 4, 3, false, borders );
	b8.printBox( 4, 3, true, borders );
	assert.equal( calls[ 0 ][ 3 ], borders );
	assert.equal( calls[ 1 ][ 3 ], borders );
	assert.equal( calls[ 0 ][ 2 ], false );
	for ( const seed of [ 0, 5 ] ) {
		b8.printBox( 4, 3, true, seed );
		const resolved = calls.at( -1 )[ 3 ];
		assert.deepEqual( { ...resolved }, {
			NW: seed, NE: seed + 2, SW: seed + 20, SE: seed + 22, V: seed + 10, H: seed + 1
		} );
	}
	// Public character conversion remains supported alongside numeric seeds.
	b8.printBox( 4, 3, true, 'A' );
	assert.equal( calls.at( -1 )[ 3 ].NW, 65 );
	for ( const invalid of [ null, [], 1.5, 'invalid-object', true ] ) {
		assert.throws( () => b8.TextRenderer.printBox( 4, 3, true, invalid ) );
	}
} );

/** Styled boxes retain preset appearance while allowing numeric and custom overrides. */
test( 'styled boxes share custom border handling', () => {
	const b8 = loadBoxEngine();
	const calls = [];
	b8.TextRenderer.drawBox = ( ...args ) => calls.push( args );
	const borders = { NW: 1, NE: 2, SW: 3, SE: 4, H: 5, V: 6, N: 7 };
	b8.TextRenderer.printStyledBox( 4, 3, { style: 'round', borders } );
	assert.equal( calls[ 0 ][ 3 ], borders );
	assert.equal( calls[ 0 ][ 5 ].invertBorder, true );
	b8.TextRenderer.printStyledBox( 4, 3, { borders: 0 } );
	assert.equal( calls[ 1 ][ 3 ].NW, 0 );
} );

/** Menu style defaults must not swallow explicit borders or treat seed zero as absent. */
test( 'menus pass custom borders through styled and legacy paths', async () => {
	const b8 = loadBoxEngine();
	const calls = [];
	b8.TextRenderer.drawBox = ( ...args ) => calls.push( args );
	b8.TextRenderer.printRect = () => {};
	b8.TextRenderer.print = () => {};
	b8.TextRenderer.measure = text => ( { cols: text.length, rows: text ? 1 : 0 } );
	b8.wrapText = text => text;
	b8.Core.setColor = b8.color = ( fg, bg ) => {
		b8.Core.drawState.fgColor = fg;
		b8.Core.drawState.bgColor = bg;
	};
	b8.Input = { readKeyAsync: async () => [ 'Enter' ] };
	b8.Sfx = { play() {} };
	const borders = { NW: 1, NE: 2, SW: 3, SE: 4, H: 5, V: 6, E: 7 };
	for ( const options of [ { borderChar: borders }, { borders }, { style: null, borderChar: borders } ] ) {
		assert.equal( await b8.Menu.display( [ 'Go' ], { padding: 0, ...options } ), 0 );
		assert.equal( calls.at( -1 )[ 3 ], borders );
	}
	await b8.Menu.display( [ 'Go' ], { padding: 0, borderChar: 0 } );
	assert.equal( calls.at( -1 )[ 3 ].NW, 0 );
	assert.deepEqual( calls.at( -1 ).slice( 0, 2 ), [ 4, 3 ] );
	const count = calls.length;
	await b8.Menu.display( [ 'Go' ], { border: false } );
	assert.equal( calls.length, count );
} );

/** Verify actual character placement for directional edges and legacy fallbacks. */
test( 'drawBox supports independent edges with horizontal and vertical fallbacks', () => {
	const b8 = {
		CONFIG: { BORDER_CHAR: 1 },
		Core: { drawState: { cursorCol: 2, cursorRow: 3, fgColor: 10, bgColor: 4 } }
	};
	vm.runInNewContext(
		readFileSync( new URL( '../src/internal/textrenderer.js', import.meta.url ), 'utf8' ),
		{ b8 },
		// Attribute this separate drawing harness to the same renderer source.
		{ filename: fileURLToPath( new URL( '../src/internal/textrenderer.js', import.meta.url ) ) }
	);
	const state = b8.Core.drawState;
	let drawn;
	// Substitute only the final drawing operations; drawBox still positions
	// every edge, handles filling/inversion, and restores the caller's state.
	b8.color = ( fg, bg ) => { state.fgColor = fg; state.bgColor = bg; };
	b8.TextRenderer.printChar = ( char, count = 1 ) => {
		for ( let i = 0; i < count; i++ ) {
			drawn.set( `${state.cursorCol++},${state.cursorRow}`, char );
		}
	};
	const cases = [
		{ edges: {}, expected: [ 5, 5, 6, 6 ] },
		{ edges: { N: 17, S: 18, E: 19, W: 20 }, expected: [ 17, 18, 19, 20 ] },
		{ edges: { N: 0, S: null, E: undefined, W: 21 }, expected: [ 0, 5, 6, 21 ] },
		{ edges: { H: undefined, V: undefined, N: 17, S: 18, E: 19, W: 20 }, expected: [ 17, 18, 19, 20 ] }
	];
	for ( const { edges, expected: [ north, south, east, west ] } of cases ) {
		for ( const fill of [ true, false ] ) {
			drawn = new Map();
			b8.TextRenderer.drawBox( 4, 3, fill, {
				NW: 11, NE: 12, SW: 13, SE: 14, H: 5, V: 6, ...edges
			}, 9, { invertBorder: true, invertFill: true } );
			assert.deepEqual( [ 2, 3, 4, 5 ].map( col => drawn.get( `${col},3` ) ), [ 11, north, north, 12 ] );
			assert.deepEqual( [ 2, 3, 4, 5 ].map( col => drawn.get( `${col},4` ) ), [ west, fill ? 9 : undefined, fill ? 9 : undefined, east ] );
			assert.deepEqual( [ 2, 3, 4, 5 ].map( col => drawn.get( `${col},5` ) ), [ 13, south, south, 14 ] );
			assert.deepEqual( state, { cursorCol: 2, cursorRow: 3, fgColor: 10, bgColor: 4 } );
		}
	}
} );
