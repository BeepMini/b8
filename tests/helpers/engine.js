/** @file Shared source-level test environment; substitutes platform services only. */
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

/**
 * Convert plain cross-realm results into objects that strict assertions can compare.
 * Use reference assertions directly for APIs that deliberately share component data.
 * @param {*} value JSON-compatible engine output.
 * @returns {*} A host-realm copy.
 */
export function plain( value ) {
	return JSON.parse( JSON.stringify( value ) );
}

/**
 * Create an isolated engine with real validation, serialization, and async bookkeeping.
 * Canvas calls are recorded, not rasterized; these tests do not replace browser QA.
 * @param {string[]} modules Module names or paths relative to src, without .js.
 * @param {Object} [options={}] Optional platform substitutions.
 * @param {boolean} [options.stubRenderer=true] Substitute presentation outside integration checks.
 * @returns {Object} Engine, storage, events, drawing calls, and VM evaluation helper.
 */
export function loadEngine( modules, { stubRenderer = true } = {} ) {
	const document = new EventTarget();
	const window = new EventTarget();
	const canvas = new EventTarget();
	const storage = new Map();
	const events = [];
	const draws = [];
	const clock = { now: 1000 };
	const intervals = new Map();
	let nextInterval = 1;
	const frames = new Map();
	let nextFrame = 1;
	/** A controlled clock keeps save timestamps and animation checks deterministic. */
	class Clock extends Date {
		static now() { return clock.now; }
	}
	const ctx = {
		fillStyle: '', stack: [],
		save() { this.stack.push( this.fillStyle ); },
		restore() { this.fillStyle = this.stack.pop(); },
		translate( ...args ) { draws.push( { kind: 'translate', args } ); },
		rotate( ...args ) { draws.push( { kind: 'rotate', args } ); },
		scale( ...args ) { draws.push( { kind: 'scale', args } ); },
		fillRect( ...args ) { draws.push( { kind: 'fill', args, color: this.fillStyle } ); },
		drawImage( image, ...args ) { draws.push( { kind: 'image', image, args } ); }
	};
	/** Canvas interface identity for cursor validation, without claiming browser rasterization. */
	class RecordingContext {}
	Object.setPrototypeOf( ctx, RecordingContext.prototype );
	Object.assign( canvas, {
		width: 72, height: 60, setPointerCapture() {},
		getBoundingClientRect: () => ( { left: 10, top: 20, width: 144, height: 120 } )
	} );
	window.performance = { now: () => clock.now };
	window.requestAnimationFrame = callback => {
		const id = nextFrame++;
		frames.set( id, callback );
		return id;
	};
	window.cancelAnimationFrame = id => frames.delete( id );
	const b8 = {};
	const context = vm.createContext( {
		b8, document, window, console, Event, CustomEvent, Date: Clock, atob, btoa,
		// These standard data APIs support cartridge tests without browser mocks.
		TextEncoder, TextDecoder, Blob,
		CanvasRenderingContext2D: RecordingContext,
		setInterval: ( callback, delay ) => {
			const id = nextInterval++;
			intervals.set( id, { callback, delay } );
			return id;
		},
		clearInterval: id => intervals.delete( id ),
		localStorage: {
			getItem: key => storage.get( key ) ?? null,
			setItem: ( key, value ) => storage.set( key, String( value ) ),
			removeItem: key => storage.delete( key )
		}
	} );
	const files = [ 'config', 'libraries/cbor', 'internal/utilities', 'internal/core', ...modules.map(
		name => name.includes( '/' ) || name.startsWith( 'public' ) ? name : `internal/${name}`
	) ];
	for ( const file of files ) {
		// Absolute filenames let V8 attribute VM execution to the actual source files.
		const source = new URL( `../../src/${file}.js`, import.meta.url );
		vm.runInContext( readFileSync( source, 'utf8' ), context, { filename: fileURLToPath( source ) } );
	}
	Object.assign( b8.CONFIG, { NAME: 'Module tests', CHR_WIDTH: 12, CHR_HEIGHT: 12, SCREEN_COLS: 6, SCREEN_ROWS: 5 } );
	b8.Core.realCanvas = canvas;
	b8.Core.offCanvas = { width: 72, height: 60 };
	b8.Core.offCtx = ctx;
	// Asset initialization and browser presentation are outside these unit tests.
	b8.Core.preflight = () => {};
	if ( stubRenderer ) b8.Renderer = { render() {}, markDirty() {} };
	b8.Utilities.fatal = message => { throw new Error( String( message ) ); };
	b8.Utilities.log = () => {};
	document.addEventListener( 'b8.stateChange', event => events.push( plain( event.detail ) ) );
	return { b8, document, window, canvas, ctx, storage, events, draws, clock, intervals, frames,
		/** Evaluate a probe with optional VM limits and a source URL for coverage attribution. */
		evaluate: ( code, source, options = {} ) => vm.runInContext( code, context,
			{ ...options, ...( source ? { filename: fileURLToPath( source ) } : {} ) } ),
		/** Inject a platform service such as prompt() or a native canvas Path2D. */
		setGlobal( name, value ) { context[ name ] = value; },
		/** Advance one scheduled frame without sleeping or invoking real browser timers. */
		async advanceFrame( milliseconds ) {
			const next = frames.entries().next().value;
			if ( !next ) throw new Error( 'No animation frame is scheduled.' );
			const [ id, callback ] = next;
			frames.delete( id );
			clock.now += milliseconds;
			await callback( clock.now );
		}
	};
}

/**
 * Make a keyboard event that can use the real listener registration path.
 * @param {string} type Keyboard event name.
 * @param {string} key Browser key value.
 * @returns {Event} Cancelable event with a key property.
 */
export function keyEvent( type, key ) {
	return Object.assign( new Event( type, { cancelable: true } ), { key } );
}

/**
 * Create font metadata and observable image identities without loading browser images.
 * @param {string} name Font identity for drawing assertions.
 * @param {number} [width=12] Glyph width in pixels.
 * @param {number} [height=12] Glyph height in pixels.
 * @returns {Object} Font interface used by the actual text and sprite renderers.
 */
export function font( name, width = 12, height = 12 ) {
	return {
		charWidth_: width, charHeight_: height,
		getColCount: () => 16, getCharWidth: () => width, getCharHeight: () => height,
		getCharColCount: () => width / 12, getCharRowCount: () => height / 12,
		getImageForColor: color => ( { name, color } )
	};
}
