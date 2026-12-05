/** @file Autotile shapes, persistence, normalisation, transformations and map drawing. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain, font } from './helpers/engine.js';

test( 'all sixteen autotile masks select the corresponding artwork', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const tiles = Object.fromEntries( Array.from( { length: 16 }, ( _, mask ) => [ mask, 100 + mask ] ) );
	b8.Tilemap.addAutotileSet( 'test', { tiles } );
	for ( let mask = 0; mask < 16; mask++ ) {
		const grid = [ [ '.', '.', '.' ], [ '.', '#', '.' ], [ '.', '.', '.' ] ];
		for ( const [ bit, col, row ] of [ [ 1, 1, 0 ], [ 2, 2, 1 ], [ 4, 1, 2 ], [ 8, 0, 1 ] ] ) {
			if ( mask & bit ) grid[ row ][ col ] = '#';
		}
		const map = b8.Tilemap.createFromArray( grid, { '#': { t: 'auto:test' } } );
		assert.equal( map[ 1 ][ 1 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], mask );
		assert.equal( map[ 1 ][ 1 ][ b8.Tilemap.MAP_CHAR ], 100 + mask );
		for ( const direction of [ 1, 2, 4, 8, 15 ] ) {
			assert.equal( b8.Tilemap.hasAutotileConnection( map[ 1 ][ 1 ], direction ), ( mask & direction ) === direction );
			assert.equal( b8.Tilemap.hasAutotileEdge( map[ 1 ][ 1 ], direction ), ( mask & direction ) === 0 );
		}
	}
} );

test( 'ordinary and legacy tiles never advertise autotile connections or edges', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	for ( const tile of [ b8.Tilemap.getDefaultTile(), [ 1, 15, 0, false, {} ] ] ) {
		assert.equal( b8.Tilemap.hasAutotileConnection( tile, 1 ), false );
		assert.equal( b8.Tilemap.hasAutotileEdge( tile, 1 ), false );
	}
} );

test( 'open, connected and wrapped edges have distinct map-boundary behavior', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	for ( const [ mode, expected ] of [ [ 'open', 0 ], [ 'connect', 15 ], [ 'wrap', 15 ] ] ) {
		b8.Tilemap.addAutotileSet( mode, { tiles: {}, edgeMode: mode } );
		const map = b8.Tilemap.createFromArray( [ [ '#' ] ], { '#': { t: `auto:${mode}` } } );
		assert.equal( map[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], expected );
	}
} );

test( 'tile defaults are independent and normalisation preserves false, zero and transparency', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const map = b8.Tilemap.createEmptyTilemap( 2, 2 );
	map[ 0 ][ 0 ][ b8.Tilemap.MAP_DATA ].visited = true;
	assert.equal( map[ 1 ][ 1 ][ b8.Tilemap.MAP_DATA ].visited, undefined );
	const definition = { t: 0, fg: 0, bg: -1, coll: false, data: { custom: true } };
	const tile = b8.Tilemap.normaliseTile( definition );
	assert.deepEqual( plain( tile ).slice( 0, 4 ), [ 0, 0, -1, false ] );
	assert.equal( tile[ 4 ], definition.data );
	const legacy = b8.Tilemap.normaliseTile( [ 2, 3, 4, true, {} ] );
	assert.equal( legacy[ b8.Tilemap.MAP_AUTOTILE_MASK ], null );
	assert.equal( legacy[ b8.Tilemap.MAP_AUTOTILE ], null );
} );

test( 'invalid setTile requests preserve the existing map', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const map = b8.Tilemap.createEmptyTilemap( 2, 2 );
	const before = plain( map );
	for ( const action of [
		() => b8.Tilemap.setTile( map, 2, 0, { t: 1 } ),
		() => b8.Tilemap.setTile( map, 0, 2, { t: 1 } ),
		() => b8.Tilemap.setTile( map, 0, 0, null ),
		() => b8.Tilemap.setTile( map, 0.5, 0, { t: 1 } ),
		() => b8.Tilemap.setTile( map, 0, 0, { t: 'auto:missing' } )
	] ) {
		assert.throws( action );
		assert.deepEqual( plain( map ), before );
	}
} );

test( 'map serialization preserves editable autotile identity, colours and game data', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '#', '.' ] ], {
		'#': { t: 'auto:thin', fg: 0, bg: -1, coll: true, data: { health: 3 } }
	} );
	const encoded = b8.Tilemap.save( map );
	assert.equal( b8.Tilemap.validateTilemap( encoded ), true );
	const restored = b8.Tilemap.load( encoded );
	assert.deepEqual( plain( restored ), plain( map ) );
	b8.Tilemap.setTile( restored, 1, 0, { t: 'auto:thin' } );
	assert.equal( restored[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 2 );
	assert.equal( map[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 0 );
	assert.equal( restored[ 0 ][ 0 ][ b8.Tilemap.MAP_DATA ].health, 3 );
	assert.equal( restored[ 0 ][ 0 ][ b8.Tilemap.MAP_FG ], 0 );
	assert.equal( restored[ 0 ][ 0 ][ b8.Tilemap.MAP_BG ], -1 );
} );

test( 'ordinary map shifting wraps cells and resizing preserves the source', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const map = b8.Tilemap.createEmptyTilemap( 2, 2 );
	map[ 0 ][ 0 ][ 0 ] = 1;
	const shifted = b8.Tilemap.shift( map, 1, 1 );
	assert.equal( shifted[ 1 ][ 1 ][ 0 ], 1 );
	assert.equal( shifted[ 0 ][ 0 ][ 0 ], 0 );
	const expanded = b8.Tilemap.resize( map, 3, 3 );
	assert.equal( expanded[ 0 ][ 0 ][ 0 ], 1 );
	assert.equal( expanded[ 2 ][ 2 ][ 0 ], 0 );
	expanded[ 0 ][ 0 ][ 0 ] = 2;
	assert.equal( map[ 0 ][ 0 ][ 0 ], 1 );
} );

test( 'pixel map drawing honors source selection without moving the cursor', () => {
	const { b8, draws } = loadEngine( [ 'textrenderer', 'tilemap', 'public' ] );
	b8.TextRenderer.curTiles_ = font( 'tiles' );
	b8.color( 15, -1 );
	b8.locate( 2, 3 );
	const map = [ [ [ 1, 15, -1 ], [ 2, 15, -1 ] ], [ [ 3, 15, -1 ], [ 4, 15, -1 ] ] ];
	b8.Tilemap.drawAt( map, 7, 9, 1, 0, 1, 2 );
	const images = draws.filter( call => call.kind === 'image' );
	assert.deepEqual( images.map( call => call.args.slice( 0, 2 ) ), [ [ 24, 0 ], [ 48, 0 ] ] );
	assert.deepEqual( images.map( call => call.args.slice( 4, 6 ) ), [ [ 7, 9 ], [ 7, 21 ] ] );
	assert.equal( b8.col(), 2 );
	assert.equal( b8.row(), 3 );
} );

test( 'object-form default tile definitions work for unmapped symbols', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '?' ] ], {}, { t: 182, fg: 12 } );
	assert.equal( map[ 0 ][ 0 ][ 0 ], 182 );
	assert.equal( map[ 0 ][ 0 ][ 1 ], 12 );
} );

test( 'shifting an open-edge autotile map recalculates split boundary connections', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '#', '#', '.' ] ], { '#': { t: 'auto:thin' } } );
	const shifted = b8.Tilemap.shift( map, 2, 0 );
	assert.equal( shifted[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 0 );
	assert.equal( shifted[ 0 ][ 2 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 0 );
} );

test( 'cropping an autotile map removes connections to discarded cells', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '#', '#' ] ], { '#': { t: 'auto:thin' } } );
	const cropped = b8.Tilemap.resize( map, 1, 1 );
	assert.equal( cropped[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 0 );
} );

test( 'object and array defaults produce equivalent ordinary tiles', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const object = { t: 0, fg: 0, bg: -1, coll: false, data: { custom: true } };
	const before = plain( object );
	const fromObject = b8.Tilemap.createFromArray( [ [ '?' ] ], {}, object );
	const fromArray = b8.Tilemap.createFromArray( [ [ '?' ] ], {}, [ 0, 0, -1, false, { custom: true } ] );
	assert.deepEqual( plain( fromObject ), plain( fromArray ) );
	assert.deepEqual( object, before );
} );

test( 'default autotiles resolve and connect to explicit tiles of the same type', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '?', '#' ] ],
		{ '#': { t: 'auto:thin', fg: 3 } }, { t: 'wall:thin', fg: 4, coll: true } );
	assert.equal( map[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 2 );
	assert.equal( map[ 0 ][ 1 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 8 );
	assert.equal( typeof map[ 0 ][ 0 ][ 0 ], 'number' );
	assert.equal( map[ 0 ][ 0 ][ b8.Tilemap.MAP_FG ], 4 );
	assert.equal( map[ 0 ][ 0 ][ b8.Tilemap.MAP_COLLISION ], true );
} );

test( 'structural transformations match regenerated masks, artwork and variant colours', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const grid = [ [ '#', '#', '.', '.' ], [ '.', '#', '#', '.' ], [ '#', '.', '.', '#' ] ];
	const tiles = Object.fromEntries( Array.from( { length: 16 }, ( _, mask ) => [ mask, 100 + mask ] ) );
	const colours = Object.fromEntries( Array.from( { length: 16 }, ( _, mask ) => [ mask, { fg: mask } ] ) );
	for ( const edgeMode of [ 'open', 'connect', 'wrap' ] ) {
		b8.Tilemap.addAutotileSet( edgeMode, { tiles, colours, edgeMode } );
		const pattern = { '#': { t: `auto:${edgeMode}`, coll: true, data: { health: 3 } } };
		const map = b8.Tilemap.createFromArray( grid, pattern );
		const before = plain( map );
		for ( const [ dx, dy ] of [ [ 1, 0 ], [ -1, 1 ], [ -9, -7 ], [ 0, 0 ] ] ) {
			const shiftedGrid = Array.from( { length: 3 }, () => Array( 4 ) );
			for ( let row = 0; row < 3; row++ ) {
				for ( let col = 0; col < 4; col++ ) {
					shiftedGrid[ ( ( row + dy ) % 3 + 3 ) % 3 ][ ( ( col + dx ) % 4 + 4 ) % 4 ] = grid[ row ][ col ];
				}
			}
			const shifted = b8.Tilemap.shift( map, dx, dy );
			const expected = b8.Tilemap.createFromArray( shiftedGrid, pattern );
			assert.deepEqual( plain( shifted ), plain( expected ) );
		}
		for ( const [ width, height ] of [ [ 2, 2 ], [ 1, 1 ], [ 6, 5 ] ] ) {
			const resizedGrid = Array.from( { length: height }, ( _, row ) =>
				Array.from( { length: width }, ( _, col ) => grid[ row ]?.[ col ] ?? '.' ) );
			const resized = b8.Tilemap.resize( map, width, height );
			const expected = b8.Tilemap.createFromArray( resizedGrid, pattern );
			assert.deepEqual( plain( resized ), plain( expected ) );
		}
		assert.deepEqual( plain( map ), before );
	}
} );

test( 'unchanged masks retain randomized artwork without consuming random picks', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '#', '#', '#' ] ], { '#': { t: 'auto:pipe' } } );
	const before = plain( map );
	b8.Random.pickWeighted = () => { throw new Error( 'Unchanged autotiles must not reroll' ); };
	assert.deepEqual( plain( b8.Tilemap.shift( map, 0, 0 ) ), before );
	assert.deepEqual( plain( b8.Tilemap.resize( map, 3, 1 ) ), before );
} );

test( 'map transformations handle empty dimensions and reject fractional shifts', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const map = b8.Tilemap.createEmptyTilemap( 2, 2 );
	assert.deepEqual( plain( b8.Tilemap.shift( [], 1, -1 ) ), [] );
	assert.deepEqual( plain( b8.Tilemap.resize( map, 0, 2 ) ), [ [], [] ] );
	assert.deepEqual( plain( b8.Tilemap.resize( map, 2, 0 ) ), [] );
	assert.throws( () => b8.Tilemap.shift( map, 0.5, 0 ) );
	assert.throws( () => b8.Tilemap.resize( map, -1, 2 ) );
} );

/** Compare incremental edits with an independently regenerated map after every edit. */
test( 'long edit sequences remain equivalent to regeneration across edge modes and thin maps', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const tiles = base => Object.fromEntries( Array.from( { length: 16 }, ( _, mask ) => [ mask, base + mask ] ) );
	const colours = Object.fromEntries( Array.from( { length: 16 }, ( _, mask ) => [ mask, { fg: mask } ] ) );
	for ( const edgeMode of [ 'open', 'connect', 'wrap' ] ) {
		b8.Tilemap.addAutotileSet( `a-${edgeMode}`, { tiles: tiles( 100 ), colours, edgeMode } );
		b8.Tilemap.addAutotileSet( `b-${edgeMode}`, { tiles: tiles( 200 ), edgeMode } );
		const pattern = {
			'.': { t: 0, fg: 15, bg: 0 },
			'#': { t: `auto:a-${edgeMode}`, fg: 3, coll: true, data: { kind: 'a' } },
			'&': { t: `wall:a-${edgeMode}`, fg: 5, coll: true, data: { kind: 'a' } },
			'+': { t: `auto:b-${edgeMode}`, fg: 7, colours: { 2: { fg: 0 } } },
			T: { t: 182, fg: 12, coll: true }
		};
		for ( const [ width, height ] of [ [ 7, 5 ], [ 1, 5 ], [ 5, 1 ] ] ) {
			const grid = Array.from( { length: height }, () => Array( width ).fill( '.' ) );
			const map = b8.Tilemap.createFromArray( grid, pattern );
			let seed = 12345;
			for ( let step = 0; step < 80; step++ ) {
				// Keep edit generation independent of the engine RNG: regeneration
				// deliberately reseeds that RNG, which must not change this sequence.
				seed = ( Math.imul( seed, 1664525 ) + 1013904223 ) >>> 0;
				const col = seed % width;
				const row = ( seed >>> 8 ) % height;
				const symbol = [ '.', '#', '&', '+', 'T' ][ ( seed >>> 16 ) % 5 ];
				grid[ row ][ col ] = symbol;
				b8.Tilemap.setTile( map, col, row, pattern[ symbol ] );
				const expected = b8.Tilemap.createFromArray( grid, pattern );
				// Compare artwork, colours, collision, data and masks. Metadata can
				// differ in representation between raw definitions and generated maps.
				assert.deepEqual( plain( map.map( line => line.map( tile => tile.slice( 0, 6 ) ) ) ),
					plain( expected.map( line => line.map( tile => tile.slice( 0, 6 ) ) ) ),
					`${edgeMode}, ${width}x${height}, edit ${step}` );
			}
		}
	}
} );
