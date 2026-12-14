/** @file Real PNG decoding, font preparation, image conversion and screen snapshots. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { canvasModule, loadCanvasEngine, pngFixture, pixel } from './helpers/canvas.js';

const red = [ 255, 0, 0, 255 ];
const green = [ 0, 255, 0, 255 ];
const blue = [ 0, 0, 255, 255 ];
const transparent = [ 0, 0, 0, 0 ];

/** Decode actual PNG bytes and verify corrupted bytes reject instead of hanging. */
test( 'native assets: PNG loading preserves dimensions and pixels and rejects invalid images', { timeout: 5000 }, async () => {
	const { b8 } = loadCanvasEngine();
	const fixture = pngFixture( 2, 2, [ ...red, ...green, ...blue, ...transparent ] );
	const image = await b8.Image.loadImageAsync( fixture.url );
	assert.equal( image.width, 2 );
	assert.equal( image.height, 2 );
	assert.deepEqual( pixel( image, 0, 0 ), red );
	assert.deepEqual( pixel( image, 1, 0 ), green );
	assert.deepEqual( pixel( image, 0, 1 ), blue );
	assert.deepEqual( pixel( image, 1, 1 ), transparent );
	await assert.rejects( b8.Image.loadImageAsync( 'data:image/png;base64,AAAA' ), /Failed to load image/ );
} );

/** Inclusive RGB tolerance removes the key colour without changing unrelated alpha. */
test( 'native assets: colour-key transparency respects tolerance and source ownership', async () => {
	const { b8 } = loadCanvasEngine();
	const source = pngFixture( 4, 1, [ 255, 0, 255, 255, 250, 5, 250, 255,
		249, 0, 255, 255, 255, 0, 0, 128 ] ).canvas;
	const output = await b8.Utilities.makeColorTransparent( source );
	assert.deepEqual( pixel( output, 0, 0 ), transparent );
	assert.deepEqual( pixel( output, 1, 0 ), transparent );
	assert.deepEqual( pixel( output, 2, 0 ), [ 249, 0, 255, 255 ] );
	assert.deepEqual( pixel( output, 3, 0 ), [ 255, 0, 0, 128 ] );
	assert.deepEqual( pixel( source, 0, 0 ), [ 255, 0, 255, 255 ] );
	const custom = await b8.Utilities.makeColorTransparent( source, [ 255, 0, 0 ], 0 );
	assert.deepEqual( pixel( custom, 3, 0 ), transparent );
	assert.deepEqual( pixel( custom, 0, 0 ), [ 255, 0, 255, 255 ] );
} );

/** Build a regular sheet with one transparent key pixel and one shaded pixel. */
function fontSheet() {
	const canvas = canvasModule.createCanvas( 24, 12 );
	const ctx = canvas.getContext( '2d' );
	ctx.fillStyle = '#ffffff';
	ctx.fillRect( 0, 0, 24, 12 );
	ctx.fillStyle = '#ff00ff';
	ctx.fillRect( 0, 0, 1, 1 );
	ctx.fillStyle = '#808080';
	ctx.fillRect( 1, 0, 1, 1 );
	return canvas.toDataURL();
}

/** Real font loading should derive grid sizes and build palette-specific transparent sheets. */
test( 'native assets: tinted fonts expose dimensions and preserve transparency and shading', async () => {
	const { b8 } = loadCanvasEngine();
	b8.CONFIG.SCREEN_COLORS = 2;
	const font = await b8.TextRenderer.loadFontAsync( 'fixture', fontSheet(), 0.5, 1 );
	assert.equal( font.getCharWidth(), 6 );
	assert.equal( font.getCharHeight(), 12 );
	assert.equal( font.getCharColCount(), 0.5 );
	assert.equal( font.getCharRowCount(), 1 );
	assert.equal( font.getColCount(), 4 );
	assert.equal( font.getRowCount(), 1 );
	assert.equal( b8.TextRenderer.getFontByName( 'fixture' ), font );
	assert.deepEqual( pixel( font.getImageForColor( 2 ), 0, 0 ), transparent );
	assert.deepEqual( pixel( font.getImageForColor( 2 ), 1, 0 ), [ 128, 0, 0, 255 ] );
	assert.deepEqual( pixel( font.getImageForColor( 2 ), 2, 0 ), red );
	assert.deepEqual( pixel( font.getImageForColor( 3 ), 2, 0 ), green );
	b8.CONFIG.SCREEN_COLORS = 1;
	await font.regenColors();
	assert.deepEqual( pixel( font.getImageForColor( 2 ), 1, 0 ), red );
} );

/** A failed replacement must not evict a previously valid font from its registry. */
test( 'native assets: invalid font sheets fail atomically and loaded fonts can regenerate palettes', async () => {
	const { b8 } = loadCanvasEngine();
	const font = await b8.TextRenderer.loadFontAsync( 'fixture', fontSheet() );
	const invalid = pngFixture( 1, 1, red );
	await assert.rejects( b8.TextRenderer.loadFontAsync( 'fixture', invalid.url ), /dimensions/ );
	assert.equal( b8.TextRenderer.getFontByName( 'fixture' ), font );
	b8.Core.defineColors( [ '#000000', '#0000ff' ] );
	assert.equal( font.chrImages_.length, 2 );
	assert.deepEqual( pixel( font.getImageForColor( 1 ), 2, 0 ), blue );
} );

/** Multicolour fonts must preserve PNG alpha and rematch the original source on palette changes. */
test( 'native assets: multicolour fonts share a sheet and reapply palettes from the original image', async () => {
	const { b8 } = loadCanvasEngine();
	const source = canvasModule.createCanvas( 12, 12 );
	const ctx = source.getContext( '2d' );
	ctx.fillStyle = '#ff0000';
	ctx.fillRect( 0, 0, 6, 12 );
	const font = await b8.TextRenderer.loadFontAsync( 'multi', source.toDataURL(), 1, 1, { multicolor: true } );
	assert.equal( font.getImageForColor( 0 ), font.getImageForColor( 4 ) );
	assert.deepEqual( pixel( font.getImageForColor( 0 ), 0, 0 ), red );
	assert.deepEqual( pixel( font.getImageForColor( 0 ), 11, 0 ), transparent );
	b8.CONFIG.COLORS = [ '#0000ff' ];
	await font.regenColors();
	assert.deepEqual( pixel( font.getImageForColor( 0 ), 0, 0 ), blue );
	b8.CONFIG.COLORS = [ '#ff0000' ];
	await font.regenColors();
	assert.deepEqual( pixel( font.getImageForColor( 0 ), 0, 0 ), red );
	assert.deepEqual( pixel( font.getImageForColor( 0 ), 11, 0 ), transparent );
} );

/** Both image conversion paths should return actual PNG images with palette colours and alpha. */
test( 'native assets: image loading quantises and dithers PNG data without losing alpha', async () => {
	const { b8 } = loadCanvasEngine();
	const source = pngFixture( 2, 1, [ 250, 2, 2, 255, 0, 255, 0, 128 ] );
	for ( const options of [ { dither: 'none' }, { dither: 'ordered', size: 2 } ] ) {
		const image = await b8.Core.loadImage( source.url, options );
		assert.ok( image instanceof canvasModule.Image );
		assert.equal( image.width, 2 );
		assert.deepEqual( pixel( image, 0, 0 ), red );
		assert.deepEqual( pixel( image, 1, 0 ), [ 0, 255, 0, 128 ] );
	}
} );

/** Source rectangles must select the requested pixels rather than the entire source image. */
test( 'native assets: public image drawing and cropping select exact source pixels', async () => {
	const { b8, canvas } = loadCanvasEngine();
	const image = await b8.Image.loadImageAsync( pngFixture( 2, 1, [ ...red, ...green ] ).url );
	b8.drawImage( 2, 3, image );
	assert.deepEqual( pixel( canvas, 2, 3 ), red );
	assert.deepEqual( pixel( canvas, 3, 3 ), green );
	b8.drawImageRect( 5, 6, image, 1, 0, 1, 1 );
	assert.deepEqual( pixel( canvas, 5, 6 ), green );
	assert.deepEqual( pixel( canvas, 6, 6 ), transparent );
	const before = b8.saveScreen();
	assert.throws( () => b8.drawImageRect( 0, 0, image, NaN, 0, 1, 1 ) );
	assert.deepEqual( b8.saveScreen().data, before.data );
} );

/** Snapshots must own their pixels and round-trip through the public save/restore APIs. */
test( 'native assets: screen snapshots restore every pixel and reject invalid snapshot types', () => {
	const { b8, canvas, ctx } = loadCanvasEngine();
	ctx.fillStyle = '#ff0000';
	ctx.fillRect( 0, 0, 72, 60 );
	const snapshot = b8.saveScreen();
	ctx.clearRect( 0, 0, 72, 60 );
	assert.deepEqual( pixel( canvas, 0, 0 ), transparent );
	b8.restoreScreen( snapshot );
	assert.deepEqual( b8.saveScreen().data, snapshot.data );
	assert.deepEqual( pixel( canvas, 0, 0 ), red );
	for ( const value of [ null, undefined, {}, [], 'pixels' ] ) assert.throws( () => b8.restoreScreen( value ) );
	assert.deepEqual( b8.saveScreen().data, snapshot.data );
} );

/** Zero is an explicit setting, not a request for the default dither strength/amplitude. */
test( 'native assets: zero dither strength and amplitude match direct quantisation', async () => {
	const { b8 } = loadCanvasEngine();
	b8.CONFIG.COLORS = [ '#000000', '#ffffff' ];
	const source = pngFixture( 4, 4, Array.from( { length: 16 }, () => [ 127, 127, 127, 255 ] ).flat() );
	const baseline = await b8.Core.loadImage( source.url, { dither: 'none' } );
	for ( const options of [ { dither: 'ordered', strength: 0 }, { dither: 'ordered', amplitude: 0 } ] ) {
		const converted = await b8.Core.loadImage( source.url, options );
		for ( let y = 0; y < 4; y++ ) {
			for ( let x = 0; x < 4; x++ ) assert.deepEqual( pixel( converted, x, y ), pixel( baseline, x, y ) );
		}
	}
} );

/** Actual ImageData checks every supported matrix, alpha preservation, and invalid-size errors. */
test( 'native assets: ordered dithering supports all matrix sizes and preserves alpha bytes', () => {
	const { b8 } = loadCanvasEngine();
	for ( const size of [ 2, 4, 8 ] ) {
		const rgba = Array.from( { length: 64 }, ( _, index ) => [ 127, 127, 127, index * 4 ] ).flat();
		const data = new canvasModule.ImageData( new Uint8ClampedArray( rgba ), 8, 8 );
		const result = b8.Image.ditherOrdered( data, ( r, g, b ) => {
			assert.ok( [ r, g, b ].every( value => value >= 0 && value <= 255 ) );
			const channel = r < 128 ? 0 : 255;
			return { r: channel, g: channel, b: channel };
		}, { size, amplitude: 1000, strength: 1 } );
		assert.equal( result, data );
		for ( let index = 0; index < 64; index++ ) {
			assert.ok( [ 0, 255 ].includes( data.data[ index * 4 ] ) );
			assert.equal( data.data[ index * 4 + 3 ], index * 4 );
		}
	}
	const data = new canvasModule.ImageData( new Uint8ClampedArray( red ), 1, 1 );
	for ( const size of [ 1, 3, 16, -1, 'invalid' ] ) {
		assert.throws( () => b8.Image.ditherOrdered( data, () => {}, { size } ), /Unsupported Bayer size/ );
		assert.deepEqual( Array.from( data.data ), red );
	}
} );

/** Invalid multipliers should fail before requesting or registering an image. */
test( 'native assets: font dimensions reject mixed types, zero and negative multipliers', () => {
	const { b8 } = loadCanvasEngine();
	for ( const value of [ null, true, false, '1', [], {}, NaN, Infinity, 0, -1 ] ) {
		assert.throws( () => new b8.TextRendererFont( 'invalid', 'unused.png', value, 1 ) );
		assert.throws( () => new b8.TextRendererFont( 'invalid', 'unused.png', 1, value ) );
	}
	assert.equal( b8.TextRenderer.fonts_.invalid, undefined );
} );

/** Repeated exports at different sizes must resize and reset the cached native context. */
test( 'native assets: screenshot exports use nearest-neighbour scaling without transform accumulation', async () => {
	const { b8 } = loadCanvasEngine();
	const source = pngFixture( 2, 1, [ ...red, ...green ] ).canvas;
	for ( const scale of [ 2, 4, 1, 2 ] ) {
		const url = b8.Core.getHighResDataURL( source, scale );
		assert.match( url, /^data:image\/png;base64,/ );
		const image = await b8.Image.loadImageAsync( url );
		assert.equal( image.width, 2 * scale );
		assert.equal( image.height, scale );
		for ( let y = 0; y < scale; y++ ) {
			for ( let x = 0; x < 2 * scale; x++ ) assert.deepEqual( pixel( image, x, y ), x < scale ? red : green );
		}
	}
} );

/** Exercise the bundled assets and default font initialization rather than metadata substitutes. */
test( 'native assets: bundled default fonts initialize and render text through the public API', async () => {
	const { b8, ctx } = loadCanvasEngine();
	for ( const [ key, filename ] of Object.entries( {
		FONT_DEFAULT: 'font-default-thin.png', FONT_TILES: 'font-tiles.png',
		FONT_ACTORS: 'font-actors.png', FONT_VFX: 'font-vfx.png'
	} ) ) {
		// Browser-relative URLs become absolute local paths for native image decoding.
		b8.CONFIG[ key ] = fileURLToPath( new URL( `../assets/${filename}`, import.meta.url ) );
	}
	await b8.TextRenderer.initAsync();
	for ( const name of [ 'default-thin', 'tiles', 'actors', 'vfx' ] ) {
		const font = b8.getFontByName( name );
		assert.ok( font.getColCount() > 0 && Number.isInteger( font.getColCount() ) );
		assert.ok( font.getRowCount() > 0 && Number.isInteger( font.getRowCount() ) );
		assert.equal( font.chrImages_.length, b8.CONFIG.COLORS.length );
	}
	assert.equal( b8.getFont(), b8.getFontByName( 'default-thin' ) );
	b8.cls( 0 );
	b8.color( 1, -1 );
	b8.print( 'Hello' );
	assert.equal( b8.col(), 2.5 );
	const pixels = ctx.getImageData( 0, 0, 30, 12 ).data;
	assert.ok( pixels.some( ( value, index ) => index % 4 !== 3 && value > 0 ), 'Loaded glyphs should draw visible pixels' );
} );
