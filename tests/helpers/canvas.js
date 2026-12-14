/** @file Native canvas services for Node pixel and asset-pipeline tests. */
import { createRequire } from 'node:module';
import { loadEngine } from './engine.js';

const require = createRequire( import.meta.url );
// A declared development dependency must load; missing native binaries should fail tests.
export const canvasModule = require( process.env.BEEP8_CANVAS_MODULE || '@napi-rs/canvas' );

/**
 * Load real image/font modules with native canvases as the platform boundary.
 * @param {string[]} [modules=[]] Extra source modules needed by the test.
 * @returns {Object} Engine environment with native canvas and context.
 */
export function loadCanvasEngine( modules = [] ) {
	const engine = loadEngine( [ 'image', 'textRendererFont', 'textrenderer', 'public', ...modules ] );
	const { b8, document, setGlobal } = engine;
	const canvas = canvasModule.createCanvas( 72, 60 );
	const ctx = canvas.getContext( '2d' );
	document.createElement = tag => {
		if ( tag !== 'canvas' ) throw new Error( `Unexpected test element: ${tag}` );
		return canvasModule.createCanvas( 1, 1 );
	};
	for ( const [ name, value ] of Object.entries( {
		Image: canvasModule.Image, HTMLImageElement: canvasModule.Image,
		ImageData: canvasModule.ImageData, Path2D: canvasModule.Path2D,
		HTMLCanvasElement: canvas.constructor, CanvasRenderingContext2D: ctx.constructor
	} ) ) setGlobal( name, value );
	b8.Core.offCanvas = b8.Core.realCanvas = canvas;
	b8.Core.offCtx = b8.Core.realCtx = ctx;
	b8.CONFIG.COLORS = [ '#000000', '#ffffff', '#ff0000', '#00ff00', '#0000ff' ];
	b8.CONFIG.SCREEN_COLORS = 1;
	return { ...engine, canvas, ctx };
}

/**
 * Create a tiny lossless PNG fixture without external files or network requests.
 * @param {number} width Image width in pixels.
 * @param {number} height Image height in pixels.
 * @param {number[]} rgba Row-major RGBA channel values.
 * @returns {Object} Fixture canvas and encoded PNG data URL.
 */
export function pngFixture( width, height, rgba ) {
	const canvas = canvasModule.createCanvas( width, height );
	canvas.getContext( '2d' ).putImageData(
		new canvasModule.ImageData( new Uint8ClampedArray( rgba ), width, height ), 0, 0
	);
	return { canvas, url: canvas.toDataURL( 'image/png' ) };
}

/**
 * Read one pixel from a native image or canvas for a precise assertion.
 * @param {Object} source Image or canvas accepted by drawImage.
 * @param {number} x Pixel column.
 * @param {number} y Pixel row.
 * @returns {number[]} Red, green, blue and alpha channels.
 */
export function pixel( source, x, y ) {
	const canvas = canvasModule.createCanvas( source.width, source.height );
	const ctx = canvas.getContext( '2d' );
	ctx.drawImage( source, 0, 0 );
	return Array.from( ctx.getImageData( x, y, 1, 1 ).data );
}
