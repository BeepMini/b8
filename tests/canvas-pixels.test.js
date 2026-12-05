/** @file Optional raster tests exercise actual pixels through the source renderers. */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import test from 'node:test';
import { loadEngine, font } from './helpers/engine.js';

// Keep the ordinary suite dependency-free; an explicitly requested backend must load.
const require = createRequire( import.meta.url );
let canvasModule;
try {
	canvasModule = require( process.env.BEEP8_CANVAS_MODULE || '@napi-rs/canvas' );
} catch ( error ) {
	if ( process.env.BEEP8_CANVAS_MODULE || error.code !== 'MODULE_NOT_FOUND' ) throw error;
}
const options = { skip: !canvasModule && 'Install @napi-rs/canvas or set BEEP8_CANVAS_MODULE to run pixel tests.' };

/** Create a native canvas and solid test glyphs without depending on game assets. */
function setup() {
	const env = loadEngine( [ 'textrenderer', 'tilemap', 'particles', 'public' ] );
	const { b8 } = env;
	const canvas = canvasModule.createCanvas( 72, 60 );
	const ctx = canvas.getContext( '2d' );
	b8.Core.offCanvas = canvas;
	b8.Core.offCtx = ctx;
	env.setGlobal( 'Path2D', canvasModule.Path2D );
	b8.CONFIG.COLORS = [ '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff' ];
	b8.CONFIG.SCREEN_COLORS = 1;
	const glyphs = font( 'pixels' );
	const atlases = new Map();
	glyphs.getImageForColor = color => {
		if ( !atlases.has( color ) ) {
			const atlas = canvasModule.createCanvas( 192, 12 );
			const drawing = atlas.getContext( '2d' );
			drawing.fillStyle = b8.CONFIG.COLORS[ color ];
			drawing.fillRect( 0, 0, 192, 12 );
			atlases.set( color, atlas );
		}
		return atlases.get( color );
	};
	b8.TextRenderer.curFont_ = b8.TextRenderer.curTiles_ = glyphs;
	b8.TextRenderer.prepareCharMap();
	return { b8, ctx, glyphs };
}

/** Compare every pixel, including clip boundaries that operation mocks cannot verify. */
function expectPixels( ctx, expected ) {
	const pixels = ctx.getImageData( 0, 0, 72, 60 ).data;
	for ( let y = 0; y < 60; y++ ) {
		for ( let x = 0; x < 72; x++ ) {
			const index = ( y * 72 + x ) * 4;
			assert.deepEqual( Array.from( pixels.slice( index, index + 4 ) ), expected( x, y ), `pixel ${x},${y}` );
		}
	}
}
const red = [ 255, 0, 0, 255 ];
const white = [ 255, 255, 255, 255 ];
const black = [ 0, 0, 0, 255 ];

/** Every renderer must respect the same translated world area below a HUD. */
test( 'native pixels: sprites, text, tilemaps, shapes and particles respect viewport offsets', options, () => {
	const paths = [
		b8 => b8.spr( 1, 0, 0 ),
		b8 => b8.printChar( 1 ),
		b8 => b8.Tilemap.draw( [ [ [ 1, 1, -1 ] ] ] ),
		b8 => b8.fillRect( 0, 0, 12, 12 ),
		b8 => { b8.Particles.add( 6, 6, { size: 12, color: 1 } ); b8.Particles.render(); }
	];
	for ( const draw of paths ) {
		const { b8, ctx } = setup();
		b8.cls( 2 );
		b8.color( 1, -1 );
		b8.locate( 0, 2 );
		b8.withViewport( 6, 3, () => { b8.locate( 0, 0 ); draw( b8 ); }, { offsetY: 24 } );
		expectPixels( ctx, ( x, y ) => x < 12 && y >= 24 && y < 36 ? white : red );
	}
} );

/** Child geometry may extend beyond its parent, but its pixels cannot escape. */
test( 'native pixels: nested clipping intersects parent rectangles', options, () => {
	const { b8, ctx } = setup();
	b8.cls( 0 );
	b8.color( 1, -1 );
	b8.locate( 1, 1 );
	b8.withViewport( 2, 2, () => {
		b8.locate( 0, 0 );
		b8.withViewport( 6, 5, () => b8.fillRect( 0, 0, 72, 60 ), { offsetX: -12, offsetY: -12 } );
	}, { offsetX: 12, offsetY: 12 } );
	expectPixels( ctx, ( x, y ) => x >= 12 && x < 36 && y >= 12 && y < 36 ? white : black );
} );

/** Clearing ignores world translation while retaining the fixed viewport clip. */
test( 'native pixels: clearing a viewport preserves the HUD with extreme offsets', options, () => {
	const { b8, ctx } = setup();
	b8.cls( 2 );
	b8.locate( 0, 2 );
	b8.withViewport( 6, 3, () => b8.cls( 0 ), { offsetX: -400, offsetY: 400 } );
	expectPixels( ctx, ( x, y ) => y < 24 ? red : black );
} );

/** A failed callback must release its clip and preserve the caller's current path. */
test( 'native pixels: errors restore transforms, clipping and the caller path', options, () => {
	const { b8, ctx, glyphs } = setup();
	b8.cls( 0 );
	ctx.beginPath();
	ctx.rect( 0, 0, 4, 4 );
	b8.locate( 0, 2 );
	assert.throws( () => b8.withViewport( 6, 3, () => {
		b8.color( 2, 0 );
		b8.TextRenderer.curFont_ = {};
		throw new Error( 'draw failed' );
	}, { offsetY: 24 } ), /draw failed/ );
	assert.equal( b8.TextRenderer.curFont_, glyphs );
	assert.equal( ctx.getTransform().isIdentity, true );
	ctx.fillStyle = '#ffffff';
	ctx.fill();
	expectPixels( ctx, ( x, y ) => x < 4 && y < 4 ? white : black );
} );

/** Transparent multicolour sprite pixels retain the already drawn background. */
test( 'native pixels: multicolour sprite transparency preserves existing pixels', options, () => {
	const { b8, ctx, glyphs } = setup();
	const atlas = canvasModule.createCanvas( 192, 12 );
	const drawing = atlas.getContext( '2d' );
	drawing.fillStyle = '#ff0000';
	drawing.fillRect( 12, 0, 6, 12 );
	glyphs.multicolor_ = true;
	glyphs.getImageForColor = () => atlas;
	b8.cls( 0 );
	b8.color( 1, 1 );
	b8.spr( 1, 0, 0 );
	expectPixels( ctx, ( x, y ) => x < 6 && y < 12 ? red : black );
} );
