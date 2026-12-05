/** @file Core collision masks describe directional tile blocking, not shape geometry. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Every named mask must contain exactly its documented cardinal directions. */
test( 'collision masks compose independent cardinal bits', () => {
	const { b8 } = loadEngine( [ 'collision' ] );
	const flags = b8.COLLISION;
	assert.equal( flags.NONE, 0 );
	assert.equal( flags.ALL, 15 );
	for ( const [ name, mask ] of Object.entries( flags ) ) {
		if ( name === 'NONE' || name === 'ALL' ) continue;
		for ( const direction of [ 'N', 'E', 'S', 'W' ] ) {
			assert.equal( Boolean( mask & flags[ direction ] ), name.includes( direction ), `${name}: ${direction}` );
		}
	}
} );

/** Tile collision flags survive conversion and edits independently of drawing data. */
test( 'tilemaps preserve blocking flags during conversion and editing', () => {
	const { b8 } = loadEngine( [ 'collision', 'random', 'tilemap' ] );
	const tiles = { '.': { t: 0, coll: false }, '#': { t: 1, coll: true } };
	const map = b8.Tilemap.createFromArray( [ [ '.', '#' ] ], tiles );
	assert.equal( map[ 0 ][ 0 ][ 3 ], false );
	assert.equal( map[ 0 ][ 1 ][ 3 ], true );
	b8.Tilemap.setTile( map, 0, 0, tiles[ '#' ] );
	assert.equal( map[ 0 ][ 0 ][ 3 ], true );
} );

/** Direction flags work in autotile queries, independently of gameplay blocking. */
test( 'collision direction masks agree with autotile edge and connection queries', () => {
	const { b8 } = loadEngine( [ 'collision', 'random', 'tilemap' ] );
	b8.Tilemap.addAutotileSet( 'test', { tiles: {} } );
	const map = b8.Tilemap.createFromArray( [ [ '.', '#' ], [ '#', '#' ] ], { '#': { t: 'auto:test', coll: false } } );
	const corner = map[ 1 ][ 1 ];
	assert.equal( b8.Tilemap.hasAutotileConnection( corner, b8.COLLISION.NW ), true );
	assert.equal( b8.Tilemap.hasAutotileEdge( corner, b8.COLLISION.SE ), true );
	assert.equal( b8.Tilemap.hasAutotileConnection( corner, b8.COLLISION.ALL ), false );
	assert.equal( corner[ b8.Tilemap.MAP_COLLISION ], false );
	// Changing blocking alone must not change which neighbouring tiles connect.
	corner[ b8.Tilemap.MAP_COLLISION ] = true;
	assert.equal( b8.Tilemap.hasAutotileConnection( corner, b8.COLLISION.NW ), true );
	assert.equal( b8.Tilemap.hasAutotileEdge( corner, b8.COLLISION.SE ), true );
} );
