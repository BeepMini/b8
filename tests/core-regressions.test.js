import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

/**
 * Load unbuilt engine modules with minimal browser substitutes.
 * Each test gets its own state, event history, and in-memory save storage.
 *
 * @param {string[]} modules Internal module names to load.
 * @returns {object} Engine and browser substitutes for the test.
 */
function loadEngine( modules ) {

	const b8 = {};
	const events = [];
	const storage = new Map();
	const context = vm.createContext( {
		b8,
		console,
		document: { addEventListener() {} },
		localStorage: {
			getItem: key => storage.get( key ) ?? null,
			setItem: ( key, value ) => storage.set( key, value ),
			removeItem: key => storage.delete( key )
		}
	} );

	// Use the actual validation and merge functions without needing a browser.
	for ( const name of [ 'utilities', ...modules ] ) {
		// Keep regression execution attached to its source in Node's coverage report.
		const source = new URL( `../src/internal/${name}.js`, import.meta.url );
		vm.runInContext( readFileSync( source, 'utf8' ), context, { filename: fileURLToPath( source ) } );
	}

	b8.Utilities.event = ( name, data ) => events.push( { name, data } );
	b8.Utilities.log = () => {};
	return { b8, events, storage };

}

/** Text conversion accepts the same ordered rules as array-based maps. */
test( 'text conversion optionally applies rules and preserves space rows', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const text = '\nH\n \n \n';
	const rules = [
		{ match: [ [ 'H' ], [ ' ' ] ], replace: [ [ null ], [ 'F' ] ] },
		{ match: [ [ 'F' ], [ ' ' ] ], replace: [ [ null ], [ 's' ] ] }
	];
	const plain = b8.Tilemap.convertFromText( text );
	assert.equal( plain.map( row => row.join( '' ) ).join( '' ), 'H  ' );
	assert.deepEqual( b8.Tilemap.convertFromText( text, [] ), plain );
	const decorated = b8.Tilemap.convertFromText( text, rules );
	assert.equal( decorated.map( row => row.join( '' ) ).join( '' ), 'HFs' );
	assert.deepEqual( decorated, b8.Tilemap.applyRules( plain, rules ) );
	// Invalid optional arguments should fail through the normal validation path.
	b8.Utilities.fatal = message => { throw new Error( message ); };
	assert.throws( () => b8.Tilemap.convertFromText( text, null ), /rules should be an array/ );
} );

/** Rules commit together per pass, then expose their results to later passes. */
test( 'decoration rules chain in order without cascading inside a rule', () => {
	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const source = b8.Tilemap.convertFromText( 'H\n \n \n ' );
	const rules = [
		{ match: [ [ 'H' ], [ ' ' ] ], replace: [ [ null ], [ 'F' ] ] },
		{ match: [ [ 'F' ], [ ' ' ] ], replace: [ [ null ], [ 's' ] ] }
	];
	const result = b8.Tilemap.applyRules( source, rules );
	assert.equal( result.map( row => row.join( '' ) ).join( '' ), 'HFs ' );
	assert.equal( source.map( row => row.join( '' ) ).join( '' ), 'H   ' );
	const once = b8.Tilemap.applyRules( [ [ 'H', ' ', ' ', ' ' ] ], [ {
		match: [ [ 'H', ' ' ] ], replace: [ [ null, 'H' ] ]
	} ] );
	assert.equal( once[ 0 ].join( '' ), 'HH  ' );
	// Autotile resolution happens only after all rules have finished.
	const map = b8.Tilemap.createFromArray( result, {
		H: { t: 1 }, F: { t: 'auto:half', coll: true },
		s: { t: 'auto:thin', fg: 7 }, ' ': { t: 0 }
	} );
	assert.equal( map[ 1 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 0 );
	assert.equal( map[ 1 ][ 0 ][ b8.Tilemap.MAP_COLLISION ], true );
	assert.equal( map[ 2 ][ 0 ][ b8.Tilemap.MAP_FG ], 7 );
} );

/** Literal spaces, wildcards and null replacements have distinct meanings. */
test( 'decoration patterns support both directions and protect unmatched tiles', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const result = b8.Tilemap.applyRules( [ [ ' ', 'W', ' ', 'T' ], [ ' ', 'W', 'T', ' ' ] ], [
		{ match: [ [ 'W', ' ' ] ], replace: [ [ null, 's' ] ] },
		{ match: [ [ ' ', 'W' ] ], replace: [ [ 'b', null ] ] },
		{ match: [ [ null, 'T' ] ], replace: [ [ null, ' ' ] ] }
	] );
	assert.equal( result[ 0 ].join( '' ), 'bWs ' );
	assert.equal( result[ 1 ].join( '' ), 'bW  ' );
	// A tree beneath a cliff prevents the ground-only rule from matching.
	const blocked = b8.Tilemap.applyRules( [ [ 'H' ], [ 'T' ] ], [ {
		match: [ [ 'H' ], [ ' ' ] ], replace: [ [ null ], [ 'F' ] ]
	} ] );
	assert.equal( blocked[ 1 ][ 0 ], 'T' );
} );

/** Patterns stay within the map, even when wildcard rows encounter shorter rows. */
test( 'decoration rules handle ragged maps, boundaries and identical overlaps', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	const result = b8.Tilemap.applyRules( [ [ 'A', 'A' ], [] ], [ {
		match: [ [ null ], [ null ] ], replace: [ [ 'X' ], [ 'X' ] ]
	} ] );
	assert.equal( result[ 0 ].join( '' ), 'AA' );
	assert.equal( result[ 1 ].length, 0 );
	const overlap = b8.Tilemap.applyRules( [ [ 'A', 'A', 'A' ] ], [ {
		match: [ [ 'A', 'A' ] ], replace: [ [ 's', 's' ] ]
	} ] );
	assert.equal( overlap[ 0 ].join( '' ), 'sss' );
	assert.equal( b8.Tilemap.applyRules( [], [] ).length, 0 );
} );

/** Reject malformed patterns and ambiguous writes instead of relying on scan order. */
test( 'decoration rules reject invalid grids and conflicting overlaps', () => {
	const { b8 } = loadEngine( [ 'tilemap' ] );
	// Suppress browser crash UI while keeping validation failures observable.
	b8.Utilities.fatal = message => { throw new Error( message ); };
	for ( const rule of [
		{ match: [], replace: [] },
		{ match: [ [ 'A' ] ], replace: [ [ 's', 's' ] ] },
		{ match: [ [ 'A' ] ], replace: [ [ undefined ] ] },
		{ match: [ 'A' ], replace: [ [ 's' ] ] }
	] ) {
		assert.throws( () => b8.Tilemap.applyRules( [ [ 'A' ] ], [ rule ] ) );
	}
	const source = [ [ 'A', 'A', 'A' ] ];
	assert.throws( () => b8.Tilemap.applyRules( source, [ {
		match: [ [ 'A', 'A' ] ], replace: [ [ 's', 'b' ] ]
	} ] ), /Conflicting/ );
	assert.equal( source[ 0 ].join( '' ), 'AAA' );
} );

/** Confirm both registration orders run a system once and preserve priority. */
test( 'addSystemOnce registers once in priority order', () => {

	const { b8 } = loadEngine( [ 'ecs' ] );
	const calls = [];
	b8.ECS.addSystemOnce( 'later', dt => calls.push( [ 'later', dt ] ), 20 );
	b8.ECS.addSystemOnce( 'later', () => calls.push( [ 'duplicate' ] ) );
	b8.ECS.addSystemOnce( dt => calls.push( [ 'earlier', dt ] ), 'earlier', 10 );
	b8.ECS.addSystemOnce( () => calls.push( [ 'duplicate' ] ), 'earlier' );
	b8.ECS.run( 0.5 );
	assert.deepEqual( calls, [ [ 'earlier', 0.5 ], [ 'later', 0.5 ] ] );

} );

/** Spatial queries must agree with components after replacements and removals. */
test( 'location replacement and removal keep the grid accurate', () => {

	const { b8 } = loadEngine( [ 'ecs' ] );
	const id = b8.ECS.create( { Loc: { col: 1, row: 1 } } );
	const neighbour = b8.ECS.create( { Loc: { col: 1, row: 1 } } );
	b8.ECS.setComponent( id, 'Loc', { col: 2, row: 2 } );
	assert.deepEqual( [ ...b8.ECS.entitiesAt( 1, 1 ) ], [ neighbour ] );
	assert.deepEqual( [ ...b8.ECS.entitiesAt( 2, 2 ) ], [ id ] );

	// Replacing a location with the same coordinates must not duplicate its ID.
	b8.ECS.addComponent( id, 'Loc', { col: 2, row: 2 } );
	assert.deepEqual( [ ...b8.ECS.entitiesAt( 2, 2 ) ], [ id ] );
	b8.ECS.setLoc( id, 3, 3 );
	assert.equal( b8.ECS.entitiesAt( 2, 2 ).length, 0 );
	b8.ECS.removeComponent( id, 'Loc' );
	b8.ECS.removeComponent( id, 'Loc' );
	assert.equal( b8.ECS.entitiesAt( 3, 3 ).length, 0 );
	assert.equal( b8.ECS.hasComponent( id, 'Loc' ), false );
	assert.deepEqual( [ ...b8.ECS.entitiesAt( 1, 1 ) ], [ neighbour ] );

} );

/** Defaults and restored values must remain reactive after their merge. */
test( 'state initialization preserves values and emits changes', () => {

	const { b8, events, storage } = loadEngine( [ 'state' ] );
	b8.State.init( { score: 0, player: { health: 3 } } );
	b8.data.score = 1;
	b8.data.player.health = 2;
	assert.equal( events.length, 2 );
	assert.equal( events[ 0 ].name, 'stateChange' );
	assert.equal( events[ 1 ].data.prop, 'health' );
	assert.equal( events[ 1 ].data.value, 2 );

	// Substitute serialization only; exercise the real load and merge paths.
	storage.set( '', 'saved-game' );
	b8.Utilities.decodeData = () => ( { time: 123, data: { score: 7, player: { health: 1 } } } );
	b8.State.init( { score: 0, player: { health: 3, lives: 2 } } );
	assert.equal( b8.data.score, 7 );
	assert.equal( b8.data.player.health, 1 );
	assert.equal( b8.data.player.lives, 2 );
	assert.equal( b8.State.lastSave, 123 );
	events.length = 0;
	b8.data.score = 8;
	b8.data.player.health = 2;
	assert.equal( events.length, 2 );

} );

/** Adding, removing, and changing wall types must agree with a fresh map. */
test( 'wall edits match full regeneration while preserving game data', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const pattern = { '#': { t: 'wall:thin', fg: 3 }, '+': { t: 'wall:half' }, '.': { t: 0 } };
	const grid = [ [ '#', '#', '#' ], [ '#', '.', '+' ], [ '#', '#', '+' ] ];
	const map = b8.Tilemap.createFromArray( grid, pattern );
	for ( const [ x, y, symbol ] of [ [ 1, 1, '#' ], [ 1, 0, '.' ], [ 2, 1, '#' ], [ 1, 1, '+' ] ] ) {
		grid[ y ][ x ] = symbol;
		b8.Tilemap.setTile( map, x, y, { ...pattern[ symbol ], coll: true, data: { edited: true } } );
		const expected = b8.Tilemap.createFromArray( grid, pattern );
		for ( let row = 0; row < grid.length; row++ ) {
			for ( let col = 0; col < grid[ row ].length; col++ ) {
				assert.equal( map[ row ][ col ][ 0 ], expected[ row ][ col ][ 0 ] );
				assert.equal( map[ row ][ col ][ 5 ], expected[ row ][ col ][ 5 ] );
			}
		}
		assert.equal( map[ y ][ x ][ 3 ], true );
		assert.equal( map[ y ][ x ][ 4 ].edited, true );
	}

} );

/** All map entry points should retain the wall identity needed by later edits. */
test( 'raw wall arrays and serialized maps remain editable', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	let map = b8.Tilemap.createEmptyTilemap( 3, 1 );
	b8.Tilemap.setTile( map, 0, 0, [ 'wall:thin', 4, 0, true, { key: 1 } ] );
	// JSON round-tripping also verifies metadata is plain serializable array data.
	map = JSON.parse( JSON.stringify( map ) );
	b8.Tilemap.setTile( map, 1, 0, { t: 'wall:thin' } );
	assert.equal( map[ 0 ][ 0 ][ 5 ], 2 );
	assert.equal( map[ 0 ][ 1 ][ 5 ], 8 );
	assert.equal( map[ 0 ][ 0 ][ 1 ], 4 );
	assert.equal( map[ 0 ][ 0 ][ 3 ], true );
	assert.equal( map[ 0 ][ 0 ][ 4 ].key, 1 );

} );

/** Different source symbols may style the same connected wall type. */
test( 'wall connectivity uses the wall type rather than the source symbol', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createFromArray( [ [ '#', '+' ] ], {
		'#': { t: 'wall:thin', fg: 3 }, '+': { t: 'wall:thin', fg: 4 }
	} );
	assert.equal( map[ 0 ][ 0 ][ 5 ], 2 );
	assert.equal( map[ 0 ][ 1 ][ 5 ], 8 );
	b8.Tilemap.setTile( map, 1, 0, { t: 0 } );
	assert.equal( map[ 0 ][ 0 ][ 5 ], 0 );
	assert.equal( map[ 0 ][ 0 ][ 1 ], 3 );

} );

/** Wrapped edges must update the opposite cell; connected boundaries stay joined. */
test( 'wall edits respect wrap and connect edge modes', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	b8.Tilemap.addAutotileSet( 'loop', { edgeMode: 'wrap', tiles: {} } );
	const map = b8.Tilemap.createEmptyTilemap( 4, 3 );
	b8.Tilemap.setTile( map, 0, 1, { t: 'wall:loop' } );
	b8.Tilemap.setTile( map, 3, 1, { t: 'wall:loop' } );
	assert.equal( map[ 1 ][ 0 ][ 5 ], 8 );
	assert.equal( map[ 1 ][ 3 ][ 5 ], 2 );
	b8.Tilemap.setTile( map, 0, 1, { t: 0 } );
	assert.equal( map[ 1 ][ 3 ][ 5 ], 0 );
	b8.Tilemap.setTile( map, 2, 0, { t: 'wall:loop' } );
	b8.Tilemap.setTile( map, 2, 2, { t: 'wall:loop' } );
	assert.equal( map[ 0 ][ 2 ][ 5 ], 1 );
	assert.equal( map[ 2 ][ 2 ][ 5 ], 4 );
	const single = b8.Tilemap.createEmptyTilemap( 1, 1 );
	b8.Tilemap.setTile( single, 0, 0, { t: 'wall:water' } );
	assert.equal( single[ 0 ][ 0 ][ 5 ], 15 );

} );

/** Colour variants change with the mask without overwriting per-cell overrides. */
test( 'neighbour refresh preserves colour precedence', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	b8.Tilemap.addAutotileSet( 'coloured', { tiles: {}, colours: { 2: { fg: 6, bg: 7 } } } );
	const map = b8.Tilemap.createFromArray( [ [ '#', '.' ] ], {
		'#': { t: 'wall:coloured', fg: 3, bg: 4, colours: { 2: { fg: 8 } } }
	}, null, [ [ { bg: -1 } ] ] );
	b8.Tilemap.setTile( map, 1, 0, { t: 'wall:coloured' } );
	assert.equal( map[ 0 ][ 0 ][ 1 ], 8 );
	assert.equal( map[ 0 ][ 0 ][ 2 ], -1 );
	b8.Tilemap.setTile( map, 1, 0, { t: 0 } );
	assert.equal( map[ 0 ][ 0 ][ 1 ], 3 );
	assert.equal( map[ 0 ][ 0 ][ 2 ], -1 );

} );

/** Count reads to catch full-map scans and random picks to catch needless rerolls. */
test( 'wall edits do bounded work and skip unchanged neighbours', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	const map = b8.Tilemap.createEmptyTilemap( 100, 100 );
	for ( let x = 0; x < 100; x++ ) b8.Tilemap.setTile( map, x, 50, { t: 'wall:pipe' } );
	let reads = 0;
	let picks = 0;
	// Track cell reads without changing the map's values or array behavior.
	const observed = map.map( row => new Proxy( row, { get( target, key ) {
		if ( /^\d+$/.test( String( key ) ) ) reads++;
		return target[ key ];
	} } ) );
	b8.Random.pickWeighted = values => { picks++; return values[ 0 ]; };
	b8.Tilemap.setTile( observed, 50, 50, { t: 'wall:pipe' } );
	assert.ok( reads < 40, `Expected local checks, got ${reads} cell reads` );
	assert.equal( picks, 1, 'Only the assigned cell should select fresh artwork' );

} );

/** Both prefixes must share the same autotile definitions. */
test( 'auto and wall prefixes connect through a shared autotile registry', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	b8.Tilemap.addAutotileSet( 'grass', { tiles: { 0: 100, 2: 102, 8: 108, 10: 110 } } );
	assert.equal( b8.Tilemap.getAutotileSet( 'grass' ).tiles[ 2 ], 102 );
	b8.Tilemap.addAutotileSet( 'road', { tiles: { 0: 200 } } );
	assert.equal( b8.Tilemap.getAutotileSet( 'road' ).tiles[ 0 ], 200 );
	const map = b8.Tilemap.createFromArray( [ [ '#', '+', '.' ] ], {
		'#': { t: 'auto:grass' }, '+': { t: 'wall:grass' }, '.': { t: 0 }
	} );
	assert.equal( map[ 0 ][ 0 ][ 0 ], 102 );
	assert.equal( map[ 0 ][ 1 ][ 0 ], 108 );
	b8.Tilemap.setTile( map, 2, 0, [ 'auto:grass', 3, 0 ] );
	assert.equal( map[ 0 ][ 1 ][ 0 ], 110 );
	assert.equal( map[ 0 ][ 2 ][ 0 ], 108 );
	b8.Tilemap.setTile( map, 0, 0, { t: 'wall:road' } );
	assert.equal( map[ 0 ][ 1 ][ 0 ], 102 );
	assert.equal( map[ 0 ][ 0 ][ 0 ], 200 );

} );

/** Old persisted metadata must connect to new prefixes, including wrapped edges. */
test( 'saved wall metadata connects to auto tiles without affecting vfx', () => {

	const { b8 } = loadEngine( [ 'random', 'tilemap' ] );
	b8.Tilemap.addAutotileSet( 'loop', { tiles: {}, edgeMode: 'wrap' } );
	const map = b8.Tilemap.createEmptyTilemap( 3, 3 );
	b8.Tilemap.setTile( map, 0, 1, { t: 'wall:loop' } );
	// Recreate the metadata spelling used by maps saved before auto: existed.
	map[ 1 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE ].type = 'wall:loop';
	b8.Tilemap.setTile( map, 2, 1, { t: 'auto:loop' } );
	assert.equal( map[ 1 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 8 );
	assert.equal( map[ 1 ][ 2 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 2 );
	b8.Tilemap.setTile( map, 2, 1, { t: 'vfx:fire' } );
	assert.equal( map[ 1 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], 0 );
	assert.equal( map[ 1 ][ 2 ][ 0 ], 'vfx:fire' );
	assert.equal( map[ 1 ][ 2 ][ b8.Tilemap.MAP_AUTOTILE ], null );
	const effects = b8.Tilemap.createFromArray( [ [ 'f', 'g' ] ], {
		f: { t: 'vfx:fire' }, g: { t: 'auto:water' }
	} );
	assert.equal( effects[ 0 ][ 0 ][ 0 ], 'vfx:fire' );
	assert.equal( effects[ 0 ][ 0 ][ b8.Tilemap.MAP_AUTOTILE_MASK ], null );

} );
