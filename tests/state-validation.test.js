/** @file Saved-state envelopes and mixed nested data, including failure atomicity. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

/** Decode malformed but syntactically valid CBOR instead of only broken base64. */
test( 'malformed saved-state envelopes cannot replace live data or its timestamp', () => {
	const { b8, storage } = loadEngine( [ 'state' ] );
	b8.State.init( { score: 7, player: { health: 3 } } );
	b8.State.save( 'good' );
	const original = b8.data;
	const timestamp = b8.State.lastSave;
	for ( const envelope of [ null, false, 0, 'state', [], {},
		{ data: null }, { data: false }, { data: 12 }, { data: 'text' }, { data: [] },
		{ data: { score: 100 }, time: null }, { data: { score: 100 }, time: '123' },
		{ data: { score: 100 }, time: NaN }, { data: { score: 100 }, time: Infinity } ] ) {
		storage.set( 'broken', b8.Utilities.encodeData( envelope ) );
		assert.throws( () => b8.State.load( 'broken' ) );
		assert.equal( b8.data, original );
		assert.equal( b8.State.lastSave, timestamp );
		assert.equal( b8.data.score, 7 );
	}
} );

/** Nested values retain their types; a timestamp of zero is a legitimate saved value. */
test( 'saved state preserves mixed nested data and zero timestamps', () => {
	const { b8, storage, events } = loadEngine( [ 'state' ] );
	const values = { score: 0, enabled: false, absent: null, text: '🎮 café',
		list: [ 1, 'two', false, null, { health: 3 } ], empty: {}, items: [] };
	storage.set( 'mixed', b8.Utilities.encodeData( { data: values, time: 0 } ) );
	b8.State.lastSave = 123;
	b8.State.load( 'mixed' );
	assert.deepEqual( plain( b8.data ), values );
	assert.equal( b8.State.lastSave, 0 );
	events.length = 0;
	b8.data.list[ 4 ].health = 2;
	assert.equal( events.length, 1 );
	assert.equal( events[ 0 ].value, 2 );
	// Older saves with data but no timestamp retain the previous known timestamp.
	storage.set( 'legacy', b8.Utilities.encodeData( { data: { legacy: true } } ) );
	b8.State.lastSave = 456;
	b8.State.load( 'legacy' );
	assert.equal( b8.data.legacy, true );
	assert.equal( b8.State.lastSave, 456 );
} );

/** Invalid defaults should fail before initializing or replacing live state. */
test( 'state initialization rejects non-record defaults before changing existing data', () => {
	for ( const value of [ undefined, null, false, 0, 'defaults', [], NaN, 1n, Symbol( 'defaults' ) ] ) {
		const { b8 } = loadEngine( [ 'state' ] );
		assert.throws( () => b8.State.init( value ) );
		assert.equal( b8.data, undefined );
		b8.State.init( { score: 1 } );
		const original = b8.data;
		assert.throws( () => b8.State.init( value ) );
		assert.equal( b8.data, original );
		assert.equal( b8.data.score, 1 );
	}
} );
