/** @file Cartridge serialization and corruption checks using in-memory byte data. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Substitute canvas export and file saving; keep the real trailer and checksum code. */
function setup() {
	const engine = loadEngine( [ 'cart' ] );
	const saved = [];
	/** Supply fixed bytes so tests can distinguish image data from the appended trailer. */
	class Canvas {
		toBlob( callback, type ) {
			assert.equal( type, 'image/png' );
			callback( new Blob( [ new Uint8Array( [ 137, 80, 78, 71 ] ) ] ) );
		}
	}
	engine.setGlobal( 'HTMLCanvasElement', Canvas );
	engine.setGlobal( 'saveAs', ( blob, filename ) => saved.push( { blob, filename } ) );
	return { ...engine, saved, canvas: new Canvas() };
}

/** Unicode and empty payloads should round-trip without changing the original bytes. */
test( 'cartridges round-trip strings, retain their image prefix and use requested filenames', async () => {
	const { b8, canvas, saved } = setup();
	for ( const value of [ '', 'game data', '🎮 café 日本語' ] ) {
		await b8.Cart.save( canvas, value );
		const { blob, filename } = saved.at( -1 );
		assert.equal( filename, 'cart.png' );
		assert.equal( blob.type, 'image/png' );
		assert.equal( await b8.Cart.load( blob ), value );
		const bytes = new Uint8Array( await blob.arrayBuffer() );
		assert.deepEqual( Array.from( bytes.slice( 0, 4 ) ), [ 137, 80, 78, 71 ] );
	}
	await b8.Cart.save( canvas, 'custom', 'level.png' );
	assert.equal( saved.at( -1 ).filename, 'level.png' );
} );

/** Damaged trailers must fail rather than returning silently corrupted game data. */
test( 'cartridges reject absent trailers, unsupported versions, oversized payloads and bad checksums', async () => {
	const { b8, canvas, saved } = setup();
	await assert.rejects( b8.Cart.load( new Blob( [ 'ordinary image' ] ) ), /No b8 trailer/ );
	await b8.Cart.save( canvas, 'saved state' );
	const original = new Uint8Array( await saved[ 0 ].blob.arrayBuffer() );
	for ( const [ index, value, message ] of [
		[ 10, 99, /Unsupported version/ ],
		[ 11, 255, /length out of range/ ],
		[ 16, original[ 16 ] ^ 1, /Bad payload CRC/ ],
		[ original.length - 1, original.at( -1 ) ^ 1, /Bad payload CRC/ ]
	] ) {
		const bytes = original.slice();
		bytes[ index ] = value;
		await assert.rejects( b8.Cart.load( new Blob( [ bytes ] ) ), message );
	}
	await assert.rejects( b8.Cart.load( new Blob( [ original.slice( 0, -1 ) ] ) ), /length out of range/ );
} );

/** Fetch is just a transport boundary; rejection must propagate to the caller. */
test( 'cartridges load from URLs and propagate transport failures', async () => {
	const { b8, canvas, saved, setGlobal } = setup();
	await b8.Cart.save( canvas, 'from URL' );
	setGlobal( 'fetch', async url => {
		assert.equal( url, '/cart.png' );
		return saved[ 0 ].blob;
	} );
	assert.equal( await b8.Cart.load( '/cart.png' ), 'from URL' );
	const failure = new Error( 'offline' );
	setGlobal( 'fetch', async () => { throw failure; } );
	await assert.rejects( b8.Cart.load( '/cart.png' ), error => error === failure );
} );

/** Invalid arguments must not trigger a download. */
test( 'cartridge saving validates canvas, data and filename before exporting', async () => {
	const { b8, canvas, saved } = setup();
	await assert.rejects( b8.Cart.save( {}, 'data' ), /canvas/ );
	await assert.rejects( b8.Cart.save( canvas, null ), /data/ );
	await assert.rejects( b8.Cart.save( canvas, 'data', 1 ), /filename/ );
	assert.equal( saved.length, 0 );
} );
