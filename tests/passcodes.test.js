/** @file Passcode round trips, key isolation, validation and lookup boundaries. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Generated codes should be stable and tied to the configured secret key. */
test( 'passcodes are deterministic uppercase codes tied to the passkey', () => {
	const { b8 } = loadEngine( [ 'passcodes' ] );
	b8.CONFIG.PASSKEY = 'test-secret';
	for ( const id of [ 0, 1, 42, 998, 'boss' ] ) {
		const code = b8.Passcodes.getCode( id );
		assert.match( code, /^[A-Z]{4}$/ );
		assert.equal( b8.Passcodes.getCode( id ), code );
		assert.equal( b8.Passcodes.checkCode( id, code ), true );
		assert.equal( b8.Passcodes.checkCode( id, '!!!!' ), false );
	}
	const code = b8.Passcodes.getCode( 42 );
	b8.CONFIG.PASSKEY = 'different-secret';
	assert.notEqual( b8.Passcodes.getCode( 42 ), code );
	b8.Passcodes.codeLength = 6;
	assert.match( b8.Passcodes.getCode( 42 ), /^[A-Z]{6}$/ );
} );

/** Lookup accepts lowercase and returns the first match, without leaking a global. */
test( 'passcode lookup finds both ends of its search range and rejects missing codes', () => {
	const { b8, evaluate } = loadEngine( [ 'passcodes' ] );
	// Longer codes avoid accidental four-letter collisions in this range test.
	b8.Passcodes.codeLength = 10;
	for ( const id of [ 1, 42, 998 ] ) {
		assert.equal( b8.Passcodes.getId( b8.Passcodes.getCode( id ).toLowerCase() ), id );
	}
	assert.equal( b8.Passcodes.getId( '!!!!' ), null );
	assert.equal( evaluate( 'typeof c' ), 'undefined' );
} );

/** Missing ids and non-string codes should fail through normal validation. */
test( 'passcodes reject invalid ids and code values', () => {
	const { b8 } = loadEngine( [ 'passcodes' ] );
	for ( const id of [ null, undefined ] ) {
		assert.throws( () => b8.Passcodes.getCode( id ), /id/ );
		assert.throws( () => b8.Passcodes.checkCode( id, 'ABCD' ), /id/ );
	}
	for ( const code of [ null, undefined, 123, {} ] ) {
		assert.throws( () => b8.Passcodes.getId( code ), /code/ );
		assert.throws( () => b8.Passcodes.checkCode( 1, code ), /code/ );
	}
} );
