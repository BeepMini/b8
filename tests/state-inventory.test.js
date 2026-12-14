/** @file Persistence and inventory contracts, including real CBOR save round trips. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

/** Cached proxies preserve references for objects, arrays and aliases without duplicate events. */
test( 'nested state identity stays stable across reads and proxy reassignment', () => {
	const { b8, events } = setup();
	b8.State.init( { player: { health: 3 }, slots: [ { count: 1 } ] } );
	assert.equal( b8.data.player, b8.data.player );
	assert.equal( b8.data.slots, b8.data.slots );
	assert.equal( b8.data.slots[ 0 ], b8.data.slots[ 0 ] );
	const player = b8.data.player;
	b8.data.alias = player;
	assert.equal( b8.data.alias, player );
	events.length = 0;
	b8.data.alias.health = 2;
	assert.equal( player.health, 2 );
	assert.deepEqual( events, [ { prop: 'health', value: 2 } ] );
	b8.data.player = { health: 5 };
	assert.notEqual( b8.data.player, player );
	assert.equal( b8.data.player, b8.data.player );
	b8.State.save();
	b8.State.load();
	assert.equal( b8.data.player, b8.data.player );
	assert.equal( b8.data.slots[ 0 ], b8.data.slots[ 0 ] );
} );

/** Deletion events distinguish actual removals from absent or nonconfigurable properties. */
test( 'state deletion notifies once for nested keys and array entries', () => {
	const { b8, document } = setup();
	b8.State.init( { player: { health: 3 }, slots: [ 'key', 'coin' ] } );
	const changes = [];
	// Observe raw details because JSON-based test helpers omit undefined values.
	document.addEventListener( 'b8.stateChange', event => changes.push( event.detail ) );
	delete b8.data.player.health;
	delete b8.data.player.health;
	delete b8.data.slots[ 0 ];
	assert.equal( changes.length, 2 );
	assert.equal( changes[ 0 ].prop, 'health' );
	assert.equal( changes[ 0 ].value, undefined );
	assert.equal( changes[ 1 ].prop, '0' );
	assert.equal( 'health' in b8.data.player, false );
	assert.equal( 0 in b8.data.slots, false );
	assert.equal( b8.data.slots.length, 2 );
	Object.defineProperty( b8.data.player, 'fixed', { value: 1, configurable: false } );
	assert.equal( Reflect.deleteProperty( b8.data.player, 'fixed' ), false );
	assert.equal( changes.length, 2 );
} );

/** Initialize the game-name storage key without invoking unrelated startup handlers. */
function setup() {
	const engine = loadEngine( [ 'state', 'inventory' ] );
	engine.b8.State.reset();
	engine.b8.Inventory.reset();
	return engine;
}

test( 'explicit checkpoint keys restore values and the original save timestamp', () => {
	const { b8, clock } = setup();
	b8.State.init( { score: 0, player: { health: 3 }, route: [ 'a', 'b' ] } );
	b8.data.score = 12;
	b8.Inventory.add( 'coin', 7 );
	b8.Inventory.setFlag( 'door', true );
	b8.State.save();
	assert.equal( b8.State.lastSave, clock.now );
	b8.State.clear();
	// Restore from a separate slot to exercise explicit keys as well.
	b8.State.init( { score: 5 } );
	b8.State.save( 'checkpoint' );
	b8.data.score = 99;
	clock.now += 1000;
	b8.State.load( 'checkpoint' );
	assert.equal( b8.data.score, 5 );
	assert.equal( b8.State.lastSave, 1000 );
} );

test( 'global regex inventory filters match every item consistently', () => {
	const { b8, evaluate } = setup();
	b8.Inventory.add( 'key-red' );
	b8.Inventory.add( 'key-blue' );
	const matches = evaluate( 'b8.Inventory.filter(/^key-/g)' );
	assert.deepEqual( plain( matches ).map( item => item.id ), [ 'key-red', 'key-blue' ] );
} );

/** Filtering must not consume the caller's global or sticky regex state. */
test( 'regex filters preserve caller state and give repeatable global and sticky results', () => {
	const { b8, evaluate } = setup();
	b8.Inventory.add( 'key-red' );
	b8.Inventory.add( 'coin' );
	b8.Inventory.add( 'key-blue' );
	for ( const flags of [ 'g', 'y', 'gy' ] ) {
		// Construct in the engine's realm for the existing instanceof convention.
		const regex = evaluate( `new RegExp('key-', '${flags}')` );
		regex.lastIndex = 4;
		for ( let i = 0; i < 2; i++ ) {
			assert.deepEqual( plain( b8.Inventory.filter( regex ) ).map( item => item.id ), [ 'key-red', 'key-blue' ] );
			assert.equal( regex.lastIndex, 4 );
		}
	}
} );

test( 'default storage round-trip preserves inventory and reactive nested state', () => {
	const { b8, events } = setup();
	b8.State.init( { player: { health: 3 }, route: [ 'a', 'b' ] } );
	b8.Inventory.add( 'coin', 7 );
	b8.Inventory.setFlag( 'door' );
	b8.State.save();
	b8.data.player.health = 0;
	b8.data.route.push( 'c' );
	b8.Inventory.reset();
	b8.State.load();
	assert.equal( b8.data.player.health, 3 );
	assert.deepEqual( plain( b8.data.route ), [ 'a', 'b' ] );
	assert.equal( b8.Inventory.getCount( 'coin' ), 7 );
	assert.equal( b8.Inventory.getFlag( 'door' ), true );
	events.length = 0;
	b8.data.player.health = 2;
	assert.deepEqual( events, [ { prop: 'health', value: 2 } ] );
} );

test( 'state fills missing defaults while preserving saved zero, false and null values', () => {
	const { b8 } = setup();
	b8.State.init( { score: 0, enabled: false, optional: null, player: { health: 1 } } );
	b8.State.save();
	b8.State.init( { score: 10, enabled: true, optional: 'default', player: { health: 3, lives: 2 } } );
	assert.equal( b8.data.score, 0 );
	assert.equal( b8.data.enabled, false );
	assert.equal( b8.data.optional, null );
	assert.deepEqual( plain( b8.data.player ), { health: 1, lives: 2 } );
} );

test( 'missing saves leave live data alone and clear removes only the requested slot', () => {
	const { b8, storage } = setup();
	b8.State.init( { score: 8 } );
	b8.State.load( 'missing' );
	assert.equal( b8.data.score, 8 );
	b8.State.save( 'one' );
	b8.State.save( 'two' );
	b8.State.clear( 'one' );
	assert.equal( storage.has( 'one' ), false );
	assert.equal( storage.has( 'two' ), true );
	assert.deepEqual( plain( b8.data ), {} );
} );

test( 'corrupt saved data throws without replacing live state', () => {
	const { b8, storage } = setup();
	b8.State.init( { score: 8 } );
	storage.set( 'broken', '%%%invalid-base64' );
	assert.throws( () => b8.State.load( 'broken' ) );
	assert.equal( b8.data.score, 8 );
} );

test( 'game names isolate save slots', () => {
	const { b8 } = setup();
	b8.State.init( { score: 8 } );
	b8.State.save();
	b8.CONFIG.NAME = 'Other game';
	b8.State.reset();
	assert.deepEqual( plain( b8.data ), {} );
	b8.CONFIG.NAME = 'Module tests';
	b8.State.reset();
	assert.equal( b8.data.score, 8 );
} );

test( 'inventory count bounds, availability, flags and reset', () => {
	const { b8 } = setup();
	assert.equal( b8.Inventory.getCount( 'coin' ), 0 );
	assert.equal( b8.Inventory.has( 'coin' ), false );
	b8.Inventory.add( 'coin' );
	b8.Inventory.add( 'coin', 10, 5 );
	assert.equal( b8.Inventory.getCount( 'coin' ), 5 );
	assert.equal( b8.Inventory.has( 'coin', 6 ), false );
	b8.Inventory.remove( 'coin', 20 );
	assert.equal( b8.Inventory.getCount( 'coin' ), 0 );
	assert.equal( b8.Inventory.getFlag( 'door' ), false );
	b8.Inventory.setFlag( 'door' );
	assert.equal( b8.Inventory.getFlag( 'door' ), true );
	b8.Inventory.setFlag( 'door', false );
	assert.equal( b8.Inventory.getFlag( 'door' ), false );
	b8.Inventory.reset();
	assert.deepEqual( plain( b8.data.inventory ), { counts: {}, flags: {} } );
} );

test( 'inventory filtering returns positive matching counts only', () => {
	const { b8, evaluate } = setup();
	b8.Inventory.add( 'key-red', 2 );
	b8.Inventory.add( 'key-blue', 1 );
	b8.Inventory.add( 'coin', 3 );
	b8.Inventory.add( 'key-empty', 0 );
	assert.deepEqual( plain( b8.Inventory.filter( 'key-' ) ), [ { id: 'key-red', count: 2 }, { id: 'key-blue', count: 1 } ] );
	// Construct the regex inside the module's realm for its instanceof check.
	assert.deepEqual( plain( evaluate( 'b8.Inventory.filter(/^key-/)' ) ), plain( b8.Inventory.filter( 'key-' ) ) );
} );

test( 'startup preserves restored inventory', () => {
	const { b8 } = setup();
	b8.Inventory.add( 'coin', 7 );
	b8.Inventory.setFlag( 'door' );
	b8.State.save();
	b8.State.reset();
	b8.Utilities.event( 'initComplete' );
	assert.equal( b8.Inventory.getCount( 'coin' ), 7 );
	assert.equal( b8.Inventory.getFlag( 'door' ), true );
} );

test( 'state changes do not modify reusable default values', () => {
	const { b8 } = setup();
	const defaults = { player: { health: 3 }, route: [ 'a', 'b' ] };
	b8.State.init( defaults );
	b8.data.player.health = 1;
	b8.data.route.push( 'c' );
	assert.deepEqual( defaults, { player: { health: 3 }, route: [ 'a', 'b' ] } );
} );

test( 'engine reset preserves saved inventory regardless of namespace registration order', () => {
	const { b8 } = setup();
	b8.Inventory.add( 'coin', 7 );
	b8.Inventory.setFlag( 'door' );
	b8.State.save();
	b8.Core.resetAll();
	assert.equal( b8.Inventory.getCount( 'coin' ), 7 );
	assert.equal( b8.Inventory.getFlag( 'door' ), true );
	// Move State after Inventory to exercise both possible reset orders.
	const state = b8.State;
	delete b8.State;
	b8.State = state;
	for ( let i = 0; i < 2; i++ ) {
		b8.Core.resetAll();
		assert.equal( b8.Inventory.getCount( 'coin' ), 7 );
		assert.equal( b8.Inventory.getFlag( 'door' ), true );
	}
	// Explicit inventory resets still clear progress when a game requests it.
	b8.Inventory.reset();
	assert.deepEqual( plain( b8.data.inventory ), { counts: {}, flags: {} } );
} );

test( 'inventory initialization fills missing fields without changing existing values', () => {
	const { b8 } = setup();
	b8.data.inventory = { counts: { coin: 0, key: 2 } };
	b8.Inventory.init();
	assert.deepEqual( plain( b8.data.inventory ), { counts: { coin: 0, key: 2 }, flags: {} } );
	b8.data.inventory = { flags: { door: false } };
	b8.Inventory.init();
	assert.deepEqual( plain( b8.data.inventory ), { counts: {}, flags: { door: false } } );
	b8.State.clear();
	b8.Core.resetAll();
	assert.deepEqual( plain( b8.data.inventory ), { counts: {}, flags: {} } );
} );

test( 'array merging preserves trailing defaults and copies nested values from both inputs', () => {
	const { b8 } = setup();
	const defaults = { slots: [ { value: 1 }, { nested: [ 2, 3 ] } ] };
	const incoming = { slots: [ { value: 9 } ], extra: { values: [ false, null, 0 ] } };
	const defaultsBefore = plain( defaults );
	const incomingBefore = plain( incoming );
	const merged = b8.Utilities.deepMergeByIndex( defaults, incoming );
	assert.deepEqual( plain( merged ), {
		slots: [ { value: 9 }, { nested: [ 2, 3 ] } ], extra: { values: [ false, null, 0 ] }
	} );
	merged.slots[ 0 ].value = 5;
	merged.slots[ 1 ].nested.push( 4 );
	merged.extra.values[ 0 ] = true;
	assert.deepEqual( defaults, defaultsBefore );
	assert.deepEqual( incoming, incomingBefore );
} );

test( 'new game initialization can reuse the original defaults after a save/load cycle', () => {
	const { b8 } = setup();
	const defaults = { player: { health: 3 }, slots: [ { count: 1 }, { count: 2 } ] };
	b8.State.init( defaults );
	b8.data.player.health = 1;
	b8.data.slots[ 0 ].count = 9;
	b8.State.save();
	b8.State.init( defaults );
	assert.equal( b8.data.slots[ 0 ].count, 9 );
	assert.equal( defaults.slots[ 0 ].count, 1 );
	b8.State.clear();
	b8.State.init( defaults );
	assert.deepEqual( plain( b8.data ), defaults );
} );
