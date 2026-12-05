/** @file Entity identity, component queries, spatial indexing, and ordered systems. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

test( 'entity IDs are unique and components are deliberately stored by reference', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	const health = { value: 3 };
	const first = b8.ECS.create( { Health: health } );
	const second = b8.ECS.create( { Health: { value: 8 } } );
	assert.notEqual( first, second );
	assert.equal( b8.ECS.getComponent( first, 'Health' ), health );
	b8.ECS.get( first ).Health.value = 2;
	assert.equal( health.value, 2 );
	assert.equal( b8.ECS.getEntity( first ).Health, health );
	assert.deepEqual( plain( b8.ECS.getAllEntities() ), [ first, second ] );
} );

test( 'queries return only entities with every requested component', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	const first = b8.ECS.create( { Health: {}, Type: { name: 'enemy' } } );
	const second = b8.ECS.create( { Health: {}, Type: { name: 'enemy' }, Loot: {} } );
	b8.ECS.create( { Type: { name: 'player' } } );
	assert.deepEqual( plain( b8.ECS.query( 'Health', 'Loot' ) ), [ second ] );
	assert.deepEqual( plain( b8.ECS.query( [ 'Type', 'Health' ] ) ), [ first, second ] );
	assert.deepEqual( plain( b8.ECS.query( 'Missing' ) ), [] );
	assert.deepEqual( plain( b8.ECS.query() ), [] );
	assert.equal( b8.ECS.countByType( 'enemy' ), 2 );
	assert.equal( b8.ECS.countByType( 'unknown' ), 0 );
} );

test( 'component replacement and removal leave other entities and components intact', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	const first = b8.ECS.create( { Health: { value: 3 }, Loot: {} } );
	const second = b8.ECS.create( { Health: { value: 5 } } );
	b8.ECS.setComponent( first, 'Health', { value: 1 } );
	assert.equal( b8.ECS.getComponent( first, 'Health' ).value, 1 );
	b8.ECS.removeComponent( first, 'Health' );
	b8.ECS.removeComponent( first, 'Health' );
	assert.equal( b8.ECS.hasComponent( first, 'Health' ), false );
	assert.equal( b8.ECS.hasComponent( first, 'Loot' ), true );
	assert.equal( b8.ECS.getComponents( 'Health' ).get( second ).value, 5 );
	assert.equal( b8.ECS.getComponents( 'Unknown' ).size, 0 );
} );

test( 'moving and removing entities maintain occupied cells and their neighbours', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	const first = b8.ECS.create( { Loc: { col: 2, row: 3 }, Health: {} } );
	const second = b8.ECS.create( { Loc: { col: 2, row: 3 } } );
	b8.ECS.setLoc( first, 2, 3 );
	assert.deepEqual( plain( b8.ECS.entitiesAt( 2, 3 ) ).sort(), [ first, second ].sort() );
	b8.ECS.setLoc( first, -1, -2 );
	assert.deepEqual( plain( b8.ECS.entitiesAt( 2, 3 ) ), [ second ] );
	assert.deepEqual( plain( b8.ECS.entitiesAt( -1, -2 ) ), [ first ] );
	b8.ECS.removeEntity( first );
	b8.ECS.removeEntity( first );
	assert.deepEqual( plain( b8.ECS.entitiesAt( -1, -2 ) ), [] );
	assert.equal( b8.ECS.getComponents( 'Health' ).size, 0 );
	assert.deepEqual( plain( b8.ECS.entitiesAt( 2, 3 ) ), [ second ] );
} );

test( 'systems run in priority order with filters, replacement and removal', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	b8.Utilities.warn = () => {};
	const calls = [];
	b8.ECS.addSystem( 'later', dt => calls.push( [ 'later', dt ] ), 20 );
	b8.ECS.addSystem( 'first', dt => calls.push( [ 'old', dt ] ), 10 );
	b8.ECS.addSystem( 'first', dt => calls.push( [ 'new', dt ] ), 5 );
	b8.ECS.addSystem( 'skip', () => calls.push( [ 'skipped' ] ), 0 );
	b8.ECS.run( 0.25, name => name !== 'skip' );
	assert.deepEqual( calls, [ [ 'new', 0.25 ], [ 'later', 0.25 ] ] );
	calls.length = 0;
	b8.ECS.removeSystem( 'first' );
	b8.ECS.removeSystem( 'skip' );
	b8.ECS.run( 0.5 );
	assert.deepEqual( calls, [ [ 'later', 0.5 ] ] );
} );

test( 'ECS reset removes entities, spatial entries and systems', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	b8.ECS.create( { Loc: { col: 1, row: 1 } } );
	let ran = false;
	b8.ECS.addSystem( 'system', () => { ran = true; } );
	b8.ECS.reset();
	b8.ECS.run( 1 );
	assert.equal( ran, false );
	assert.deepEqual( plain( b8.ECS.getAllEntities() ), [] );
	assert.deepEqual( plain( b8.ECS.entitiesAt( 1, 1 ) ), [] );
	assert.equal( b8.ECS.create( { Type: { name: 'player' } } ), 1 );
} );

test( 'invalid ECS arguments fail before creating components or systems', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	assert.throws( () => b8.ECS.create( null ) );
	assert.throws( () => b8.ECS.addComponent( 'one', 'Health', {} ) );
	assert.throws( () => b8.ECS.addComponent( 1, 'Health', null ) );
	assert.throws( () => b8.ECS.addSystem( 'invalid', null ) );
	assert.throws( () => b8.ECS.addSystem( 'invalid', () => {}, 1.5 ) );
	assert.deepEqual( plain( b8.ECS.getAllEntities() ), [] );
} );

/** Model entity locations independently and compare every spatial/query result. */
test( 'mixed entity edits keep component queries and spatial indexing synchronized', () => {
	const { b8 } = loadEngine( [ 'ecs' ] );
	const model = new Map();
	let seed = 4567;
	for ( let step = 0; step < 160; step++ ) {
		seed = ( Math.imul( seed, 1664525 ) + 1013904223 ) >>> 0;
		const ids = [ ...model.keys() ];
		const id = ids[ seed % ids.length ];
		const col = ( seed >>> 8 ) % 5 - 2;
		const row = ( seed >>> 16 ) % 5 - 2;
		const action = step % 6;
		if ( action === 0 || !ids.length ) {
			const created = b8.ECS.create( { Type: { name: 'test' }, Loc: { col, row } } );
			model.set( created, { loc: { col, row }, health: false } );
		} else if ( action === 1 ) {
			b8.ECS.setComponent( id, 'Loc', { col, row } );
			model.get( id ).loc = { col, row };
		} else if ( action === 2 ) {
			b8.ECS.removeComponent( id, 'Loc' );
			model.get( id ).loc = null;
		} else if ( action === 3 ) {
			b8.ECS.removeEntity( id );
			model.delete( id );
		} else if ( action === 4 ) {
			b8.ECS.setComponent( id, 'Health', { value: 3 } );
			model.get( id ).health = true;
		} else {
			b8.ECS.removeComponent( id, 'Health' );
			model.get( id ).health = false;
		}
		const expected = [ ...model.entries() ];
		assert.deepEqual( plain( b8.ECS.query( 'Loc', 'Health' ) ).sort(),
			expected.filter( ( [ , value ] ) => value.loc && value.health ).map( ( [ id ] ) => id ).sort() );
		assert.equal( b8.ECS.countByType( 'test' ), model.size );
		for ( let y = -2; y <= 2; y++ ) {
			for ( let x = -2; x <= 2; x++ ) {
				assert.deepEqual( plain( b8.ECS.entitiesAt( x, y ) ).sort(), expected
					.filter( ( [ , value ] ) => value.loc?.col === x && value.loc?.row === y )
					.map( ( [ id ] ) => id ).sort(), `edit ${step}, cell ${x},${y}` );
			}
		}
	}
} );
