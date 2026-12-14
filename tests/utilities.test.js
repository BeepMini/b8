/** @file Validation, geometry, data conversion and HTTP failure paths. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

/** Reject malformed values and bounds while preserving valid values by reference. */
test( 'utility validators reject invalid types, non-finite numbers and out-of-range values', () => {
	const { b8 } = loadEngine( [] );
	const u = b8.Utilities;
	for ( const value of [ NaN, Infinity, -Infinity, '1', null, undefined ] ) {
		assert.throws( () => u.checkNumber( 'value', value ) );
	}
	assert.equal( u.checkNumber( 'value', 0, 0, 1 ), 0 );
	assert.equal( u.checkNumber( 'value', 1, 0, 1 ), 1 );
	assert.throws( () => u.checkNumber( 'value', -1, 0, 1 ), />=/ );
	assert.throws( () => u.checkNumber( 'value', 2, 0, 1 ), /<=/ );
	assert.throws( () => u.checkInt( 'value', 1.2 ), /integer/ );
	assert.equal( u.checkInt( 'value', -2 ), -2 );
	for ( const [ method, valid, invalid ] of [
		[ 'checkString', '', 1 ], [ 'checkBoolean', false, 0 ],
		[ 'checkObject', {}, null ], [ 'checkArray', [], {} ],
		[ 'checkFunction', () => {}, null ], [ 'checkIsSet', 0, undefined ]
	] ) {
		assert.equal( u[ method ]( 'value', valid ), valid );
		assert.throws( () => u[ method ]( 'value', invalid ), /value/ );
	}
	const value = new Map();
	assert.equal( u.checkInstanceOf( 'value', value, Map ), value );
	assert.throws( () => u.checkInstanceOf( 'value', {}, Map ), /instance/ );
	assert.equal( u.assertEquals( 3, 3, 'score' ), 3 );
	assert.throws( () => u.assertEquals( 3, 4, 'score' ), /score/ );
} );

/** Compare inclusive interval intersections with an independent enumeration model. */
test( 'interval intersections agree with enumerated integer ranges', () => {
	const { b8 } = loadEngine( [] );
	for ( let a = -3; a <= 3; a++ ) {
		for ( let b = a; b <= 3; b++ ) {
			for ( let c = -3; c <= 3; c++ ) {
				for ( let d = c; d <= 3; d++ ) {
					const common = [];
					for ( let n = a; n <= b; n++ ) if ( n >= c && n <= d ) common.push( n );
					const result = { unchanged: true };
					assert.equal( b8.Utilities.intersectIntervals( a, b, c, d, result ), common.length > 0 );
					if ( common.length ) {
						assert.equal( result.start, common[ 0 ] );
						assert.equal( result.end, common.at( -1 ) );
					} else assert.deepEqual( result, { unchanged: true } );
				}
			}
		}
	}
	assert.equal( b8.Utilities.intersectIntervals( 1, 3, 3, 5 ), true );
} );

/** Rectangle results must include translated positions and preserve failed output. */
test( 'rectangle intersections return inclusive dimensions and respect offsets', () => {
	const { b8 } = loadEngine( [] );
	const first = { x: 0, y: 0, w: 4, h: 4 };
	const second = { x: 3, y: 2, w: 4, h: 4 };
	const result = {};
	assert.equal( b8.Utilities.intersectRects( first, second, 0, 0, 0, 0, result ), true );
	assert.deepEqual( result, { x: 3, y: 2, w: 1, h: 2 } );
	assert.equal( b8.Utilities.intersectRects( first, second, 3, 2, 0, 0, result ), true );
	assert.deepEqual( result, second );
	const previous = { ...result };
	assert.equal( b8.Utilities.intersectRects( first, second, -10 ), false );
	assert.equal( b8.Utilities.intersectRects( first, second, 0, -10 ), false );
	assert.equal( b8.Utilities.intersectRects( { ...first, w: 0 }, second ), false );
	assert.deepEqual( result, previous );
	assert.deepEqual( first, { x: 0, y: 0, w: 4, h: 4 } );
} );

/** Serialization must preserve nested data, Unicode and falsey values. */
test( 'utility data encoding round-trips nested values and rejects corrupt input', () => {
	const { b8 } = loadEngine( [] );
	for ( const value of [ null, false, 0, '', '🎮 café', [ 1, null, false ],
		{ score: 0, done: false, nested: { items: [ 'key', 'gem' ] } } ] ) {
		assert.deepEqual( plain( b8.Utilities.decodeData( b8.Utilities.encodeData( value ) ) ), value );
	}
	assert.throws( () => b8.Utilities.decodeData( '!!!!' ) );
	assert.throws( () => b8.Utilities.decodeData( '' ) );
} );

/** Formatting helpers should handle empty values and preserve reusable arrays. */
test( 'utility formatting, clamping and array helpers handle boundary values', () => {
	const { b8 } = loadEngine( [] );
	const u = b8.Utilities;
	assert.equal( u.clamp01( -1 ), 0 );
	assert.equal( u.clamp01( 2 ), 1 );
	assert.equal( u.clamp01( 0.3 ), 0.3 );
	assert.deepEqual( plain( u.hexToRgb( '#12abEF' ) ), { r: 18, g: 171, b: 239 } );
	assert.deepEqual( plain( u.hexToRgb( '000000' ) ), { r: 0, g: 0, b: 0 } );
	assert.equal( u.makeUrlPretty( ' /Hello,  World! // Test/ ' ), 'hello-world-test' );
	assert.equal( u.makeUrlPretty( '!!!' ), '' );
	assert.equal( u.padWithZeros( 7, 3 ), '007' );
	assert.equal( u.padWithZeros( 1234, 2 ), '1234' );
	assert.throws( () => u.padWithZeros( -1, 3 ), /negative/ );
	assert.throws( () => u.padWithZeros( 1, 2.5 ), /integer/ );
	const array = [ 1, 2 ];
	assert.deepEqual( plain( u.repeatArray( array, 3 ) ), [ 1, 2, 1, 2, 1, 2 ] );
	assert.deepEqual( plain( u.repeatArray( array, 0 ) ), [] );
	assert.deepEqual( array, [ 1, 2 ] );
	assert.throws( () => u.repeatArray( array, -1 ) );
} );

/** Use EventTarget to check actual event delivery and prefixing. */
test( 'utility events reach only the requested target with their original detail', () => {
	const { b8, document, window } = loadEngine( [] );
	const received = [];
	document.addEventListener( 'b8.custom', event => received.push( [ 'document', event.detail ] ) );
	window.addEventListener( 'b8.custom', event => received.push( [ 'window', event.detail ] ) );
	const detail = { value: 42 };
	b8.Utilities.event( 'custom', detail );
	b8.Utilities.event( 'custom', detail, window );
	assert.deepEqual( received, [ [ 'document', detail ], [ 'window', detail ] ] );
	assert.equal( received[ 0 ][ 1 ], detail );
} );

/** A controlled XMLHttpRequest exercises completion and network-error listeners. */
test( 'file loading accepts all successful HTTP statuses and propagates failures', async () => {
	const { b8, setGlobal } = loadEngine( [] );
	let request;
	/** Store request metadata and expose the real event listener path to the test. */
	class Request extends EventTarget {
		constructor() { super(); request = this; }
		open( method, url ) { this.method = method; this.url = url; }
		send() { this.sent = true; }
	}
	setGlobal( 'XMLHttpRequest', Request );
	for ( const status of [ 200, 204, 299, 199, 404, 500 ] ) {
		const pending = b8.Utilities.loadFileAsync( '/map.txt' );
		assert.equal( request.method, 'GET' );
		assert.equal( request.url, '/map.txt' );
		assert.equal( request.sent, true );
		request.status = status;
		request.responseText = 'map data';
		request.dispatchEvent( new Event( 'load' ) );
		if ( status >= 200 && status <= 299 ) assert.equal( await pending, 'map data' );
		else await assert.rejects( pending, error => error === `HTTP request finished with status ${status}` );
	}
	const pending = b8.Utilities.loadFileAsync( '/offline' );
	const error = new Event( 'error' );
	request.dispatchEvent( error );
	await assert.rejects( pending, received => received === error );
} );
