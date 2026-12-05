/** @file Keyboard aliases, modal contexts, asynchronous input and pointer lifecycle. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { setImmediate } from 'node:timers/promises';
import { loadEngine, keyEvent, plain } from './helpers/engine.js';

/** Bind real input listeners to the isolated test event targets. */
function setup() {
	const engine = loadEngine( [ 'input' ] );
	engine.b8.Input.init();
	return engine;
}

test( 'keyboard aliases track held, pressed and released states independently', () => {
	const { b8, window } = setup();
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	assert.equal( b8.Input.keyHeld( 'W' ), true );
	assert.equal( b8.Input.keyHeld( 'ArrowUp' ), true );
	assert.equal( b8.Input.keyJustPressed( 'arrowup' ), true );
	b8.Input.onEndFrame();
	assert.equal( b8.Input.keyHeld( 'W' ), true );
	assert.equal( b8.Input.keyJustPressed( 'W' ), false );
	window.dispatchEvent( keyEvent( 'keyup', 'w' ) );
	assert.equal( b8.Input.keyHeld( 'W' ), false );
	assert.equal( b8.Input.keyHeld( 'ArrowUp' ), false );
	window.dispatchEvent( keyEvent( 'keydown', 'z' ) );
	assert.equal( b8.Input.keyJustPressed( 'ButtonA' ), true );
} );

test( 'game navigation prevents browser defaults without blocking ordinary text', () => {
	const { window } = setup();
	const arrow = keyEvent( 'keydown', 'ArrowDown' );
	const letter = keyEvent( 'keydown', 'q' );
	window.dispatchEvent( arrow );
	window.dispatchEvent( letter );
	assert.equal( arrow.defaultPrevented, true );
	assert.equal( letter.defaultPrevented, false );
} );

test( 'modal capture suspends gameplay presses and queues keys in order', async () => {
	const { b8, window } = setup();
	b8.Input.pushContext( 'dialog', { capture: true } );
	window.dispatchEvent( keyEvent( 'keydown', 'q' ) );
	window.dispatchEvent( keyEvent( 'keydown', 'r' ) );
	assert.equal( b8.Input.keyHeld( 'q' ), true );
	assert.equal( b8.Input.keyJustPressed( 'q' ), false );
	assert.deepEqual( plain( await b8.Input.readKeyAsync() ), [ 'q' ] );
	assert.deepEqual( plain( await b8.Input.readKeyAsync() ), [ 'r' ] );
	assert.equal( !!b8.Core.hasPendingAsync(), false );
	b8.Input.popContext();
	window.dispatchEvent( keyEvent( 'keydown', 't' ) );
	assert.equal( b8.Input.keyJustPressed( 't' ), true );
} );

test( 'passthrough capture delivers keys to both gameplay and the modal queue', async () => {
	const { b8, window } = setup();
	b8.Input.pushContext( 'overlay', { capture: true, passthrough: true } );
	window.dispatchEvent( keyEvent( 'keydown', 'z' ) );
	assert.equal( b8.Input.keyJustPressed( 'ButtonA' ), true );
	assert.deepEqual( plain( await b8.Input.readKeyAsync() ), [ 'Z', 'ButtonA' ] );
} );

test( 'nested input contexts isolate their queues and retain the base context', async () => {
	const { b8, window } = setup();
	b8.Input.pushContext( 'parent', { capture: true } );
	window.dispatchEvent( keyEvent( 'keydown', 'q' ) );
	b8.Input.pushContext( 'child', { capture: true } );
	window.dispatchEvent( keyEvent( 'keydown', 'r' ) );
	assert.deepEqual( plain( await b8.Input.readKeyAsync() ), [ 'r' ] );
	b8.Input.popContext();
	assert.deepEqual( plain( await b8.Input.readKeyAsync() ), [ 'q' ] );
	b8.Input.popContext();
	b8.Input.popContext();
	b8.Input.popContext();
	window.dispatchEvent( keyEvent( 'keydown', 't' ) );
	assert.equal( b8.Input.keyJustPressed( 't' ), true );
} );

test( 'withContext restores gameplay after fulfillment and rejection', async () => {
	const { b8, window } = setup();
	assert.equal( await b8.Input.withContext( 'dialog', { capture: true }, async () => 42 ), 42 );
	const error = new Error( 'dialog failed' );
	await assert.rejects( b8.Input.withContext( 'dialog', { capture: true }, async () => {
		window.dispatchEvent( keyEvent( 'keydown', 'q' ) );
		assert.equal( b8.Input.keyJustPressed( 'q' ), false );
		throw error;
	} ), thrown => thrown === error );
	window.dispatchEvent( keyEvent( 'keydown', 't' ) );
	assert.equal( b8.Input.keyJustPressed( 't' ), true );
} );

test( 'pending async key and pointer reads use the real Core promise bookkeeping', async () => {
	const { b8, window } = setup();
	const key = b8.Input.readKeyAsync();
	assert.equal( b8.Core.hasPendingAsync( 'b8.Async.key' ), true );
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	assert.deepEqual( plain( await key ), [ 'W', 'ArrowUp' ] );
	assert.equal( !!b8.Core.hasPendingAsync(), false );
	const pointer = b8.Input.readPointerAsync();
	b8.Input.onPointerDown( { clientX: 34, clientY: 68, pointerId: 1 } );
	assert.deepEqual( plain( await pointer ), { x: 12, y: 24 } );
	assert.equal( !!b8.Core.hasPendingAsync(), false );
} );

test( 'pointer scaling, tile coordinates, frame flags and tap consumption', () => {
	const { b8 } = setup();
	b8.Input.onPointerDown( { clientX: 34, clientY: 68, pointerId: 1 } );
	assert.equal( b8.Input.pointerHeld(), true );
	assert.equal( b8.Input.pointerJustPressed(), true );
	assert.deepEqual( plain( b8.Input.pointerTile() ), { col: 1, row: 2 } );
	b8.Input.onEndFrame();
	assert.equal( b8.Input.pointerJustPressed(), false );
	assert.equal( b8.Input.pointerHeld(), true );
	b8.Input.onPointerMove( { clientX: 58, clientY: 92 } );
	assert.deepEqual( plain( b8.Input.pointerTile() ), { col: 2, row: 3 } );
	b8.Input.onPointerUp( { clientX: 58, clientY: 92 } );
	assert.equal( b8.Input.pointerHeld(), false );
	assert.equal( b8.Input.pointerJustReleased(), true );
	b8.Input.onEndFrame();
	assert.equal( b8.Input.pointerJustReleased(), false );
	assert.equal( b8.Input.hasTap(), true );
	assert.deepEqual( plain( b8.Input.tapTile() ), { col: 2, row: 3 } );
	b8.Input.consumeTap();
	assert.equal( b8.Input.hasTap(), false );
	assert.equal( b8.Input.tapTile(), null );
} );

test( 'reinitialization does not duplicate listeners and reset unbinds input', () => {
	const { b8, window } = setup();
	b8.Input.init();
	b8.Input.init();
	b8.Input.pushContext( 'modal', { capture: true } );
	window.dispatchEvent( keyEvent( 'keydown', 'q' ) );
	// One queued event must leave a second read pending, rather than duplicated.
	const first = b8.Input.readKeyAsync();
	const next = b8.Input.readKeyAsync();
	assert.equal( b8.Core.hasPendingAsync( 'b8.Async.key' ), true );
	b8.Core.resolveAsync( 'b8.Async.key', [ 'done' ] );
	b8.Input.reset();
	window.dispatchEvent( keyEvent( 'keydown', 't' ) );
	assert.equal( b8.Input.keyHeld( 'q' ), false );
	assert.equal( b8.Input.keyHeld( 't' ), false );
	return Promise.all( [ first, next ] );
} );

test( 'desktop line input handles backspace and length limits and releases its context', { timeout: 1000 }, async () => {
	const { b8, window } = setup();
	b8.Core.isMobile = () => false;
	b8.TextRenderer = { print() {}, measure: text => ( { cols: text.length } ) };
	b8.CursorRenderer = { setCursorVisible( visible ) { b8.Core.drawState.cursorVisible = visible; } };
	b8.Sfx = { play() {} };
	const line = b8.Input.readLine( '', 'a', 2 );
	for ( const key of [ 'b', 'c', 'Backspace', 'q', 'Enter' ] ) {
		window.dispatchEvent( keyEvent( 'keydown', key ) );
		// Flush the promise continuation before delivering the next physical key.
		await setImmediate();
	}
	assert.equal( await line, 'aq' );
	assert.equal( b8.Core.drawState.cursorVisible, false );
	window.dispatchEvent( keyEvent( 'keydown', 'q' ) );
	assert.equal( b8.Input.keyJustPressed( 'q' ), true );
} );

test( 'text entry preserves the case of movement keys', async () => {
	const { b8, window } = setup();
	b8.Core.isMobile = () => false;
	b8.TextRenderer = { print() {}, measure: text => ( { cols: text.length } ) };
	b8.CursorRenderer = { setCursorVisible( visible ) { b8.Core.drawState.cursorVisible = visible; } };
	b8.Sfx = { play() {} };
	const line = b8.Input.readLine( '', '', 10 );
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	await setImmediate();
	window.dispatchEvent( keyEvent( 'keydown', 'Enter' ) );
	assert.equal( await line, 'w' );
} );

/** Use the real keyboard queue and line editor with only presentation substituted. */
function setupTextInput() {
	const engine = setup();
	const { b8 } = engine;
	b8.Core.isMobile = () => false;
	b8.TextRenderer = { print() {}, measure: text => ( { cols: text.length } ) };
	b8.CursorRenderer = { setCursorVisible( visible ) { b8.Core.drawState.cursorVisible = visible; } };
	b8.Sfx = { play() {} };
	return engine;
}

test( 'queued text retains lowercase, uppercase, spaces and shifted symbols', async () => {
	const { b8, window } = setupTextInput();
	const expected = 'wasdznmxWASDZNMX 1!€?';
	const line = b8.Input.readLine( '', '', -1 );
	// Send without waiting to cover both a pending read and buffered key events.
	for ( const key of [ ...expected, 'Enter' ] ) {
		window.dispatchEvent( keyEvent( 'keydown', key ) );
	}
	assert.equal( await line, expected );
	assert.equal( !!b8.Core.hasPendingAsync(), false );
	assert.equal( b8.Core.drawState.cursorVisible, false );
} );

test( 'raw text editing ignores navigation keys and retains backspace and length limits', async () => {
	const { b8, window } = setupTextInput();
	const line = b8.Input.readLine( '', '', 2 );
	for ( const key of [ 'w', 'ArrowUp', 'Shift', 'A', 's', 'Backspace', 'd', 'Enter' ] ) {
		window.dispatchEvent( keyEvent( 'keydown', key ) );
	}
	assert.equal( await line, 'wd' );
	// The text context must be gone; subsequent async reads still expose aliases.
	const next = b8.Input.readKeyAsync();
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	assert.deepEqual( plain( await next ), [ 'W', 'ArrowUp' ] );
	assert.equal( b8.Input.keyJustPressed( 'ArrowUp' ), true );
	window.dispatchEvent( keyEvent( 'keyup', 'w' ) );
	assert.equal( b8.Input.keyHeld( 'ArrowUp' ), false );
} );

test( 'raw-key contexts preserve the outer modal alias queue', async () => {
	const { b8, window } = setupTextInput();
	b8.Input.pushContext( 'menu', { capture: true } );
	window.dispatchEvent( keyEvent( 'keydown', 'z' ) );
	const line = b8.Input.readLine( '', '', -1 );
	for ( const key of [ 'z', 'Enter' ] ) window.dispatchEvent( keyEvent( 'keydown', key ) );
	assert.equal( await line, 'z' );
	assert.deepEqual( plain( await b8.Input.readKeyAsync() ), [ 'Z', 'ButtonA' ] );
	b8.Input.popContext();
} );

test( 'text wrapping and backspace across rows preserve the edited value', async () => {
	const { b8, window } = setupTextInput();
	const line = b8.Input.readLine( '', '', -1, 2 );
	for ( const key of [ 'a', 'b', 'c', 'Backspace', 'Backspace', 'd', 'Enter' ] ) {
		window.dispatchEvent( keyEvent( 'keydown', key ) );
	}
	assert.equal( await line, 'ad' );
	assert.equal( b8.Core.drawState.cursorVisible, false );
} );

test( 'failed text reads release their capture context and pending operation', async () => {
	const { b8, window } = setupTextInput();
	const error = new Error( 'input canceled' );
	const line = b8.Input.readLine( '', '', -1 );
	b8.Core.failAsync( 'b8.Async.key', error );
	await assert.rejects( line, thrown => thrown === error );
	assert.equal( b8.Core.hasPendingAsync(), false );
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	assert.equal( b8.Input.keyJustPressed( 'ArrowUp' ), true );
} );

test( 'mobile text retries empty input, filters unsupported characters and applies the length limit', async () => {
	const { b8, setGlobal } = setupTextInput();
	const answers = [ '   ', 'wa!😀SD   ' ];
	const prompts = [];
	const waits = [];
	const printed = [];
	b8.Core.isMobile = () => true;
	b8.print = text => printed.push( text );
	b8.Async = { wait: async seconds => { waits.push( seconds ); } };
	setGlobal( 'prompt', ( ...args ) => { prompts.push( args ); return answers.shift(); } );
	assert.equal( await b8.Input.readLine( '', 'initial', 4 ), 'wa!S' );
	assert.deepEqual( prompts, [ [ '', 'initial' ], [ '', 'initial' ] ] );
	assert.deepEqual( waits, [ 0.333, 0.333, 0.2 ] );
	assert.deepEqual( printed, [ 'wa!S\n' ] );
} );

test( 'mobile text preserves case and supports unlimited length', async () => {
	const { b8, setGlobal } = setupTextInput();
	b8.Core.isMobile = () => true;
	b8.print = () => {};
	b8.Async = { wait: async () => {} };
	setGlobal( 'prompt', () => 'wasd WASD 123' );
	assert.equal( await b8.Input.readLine( '', '', -1 ), 'wasd WASD 123' );
} );

test( 'mobile prompt failures restore the outer input context', async () => {
	const { b8, window, setGlobal } = setupTextInput();
	b8.Core.isMobile = () => true;
	b8.Async = { wait: async () => {} };
	const error = new Error( 'prompt unavailable' );
	setGlobal( 'prompt', () => { throw error; } );
	await assert.rejects( b8.Input.readLine( '', '', -1 ), thrown => thrown === error );
	window.dispatchEvent( keyEvent( 'keydown', 'z' ) );
	assert.equal( b8.Input.keyJustPressed( 'ButtonA' ), true );
} );

/** Both hidden and visible caller cursors survive an input rejection unchanged. */
test( 'failed desktop input restores previous cursor visibility', async () => {
	for ( const visible of [ false, true ] ) {
		const { b8 } = setupTextInput();
		b8.Core.drawState.cursorVisible = visible;
		const line = b8.Input.readLine( '', '', -1 );
		b8.Core.failAsync( 'b8.Async.key', new Error( 'input canceled' ) );
		await assert.rejects( line, /input canceled/ );
		assert.equal( b8.Core.drawState.cursorVisible, visible );
	}
} );

/** Cancel completes once and returns control to gameplay instead of reopening the prompt. */
test( 'canceling the mobile prompt returns an empty line without throwing', async () => {
	const { b8, window, setGlobal } = setupTextInput();
	let prompts = 0;
	b8.Core.isMobile = () => true;
	b8.print = () => {};
	b8.Async = { wait: async () => {} };
	setGlobal( 'prompt', () => { prompts++; return null; } );
	assert.equal( await b8.Input.readLine( '', '', -1 ), '' );
	assert.equal( prompts, 1 );
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	assert.equal( b8.Input.keyJustPressed( 'ArrowUp' ), true );
} );

/** Rendering can fail before a key read begins; cleanup still restores the cursor. */
test( 'desktop text drawing failures restore cursor and gameplay input', async () => {
	const { b8, window } = setupTextInput();
	b8.TextRenderer.print = () => { throw new Error( 'drawing failed' ); };
	await assert.rejects( b8.Input.readLine( '', '', -1 ), /drawing failed/ );
	assert.equal( b8.Core.drawState.cursorVisible, false );
	assert.equal( b8.Core.hasPendingAsync(), false );
	window.dispatchEvent( keyEvent( 'keydown', 'w' ) );
	assert.equal( b8.Input.keyJustPressed( 'ArrowUp' ), true );
} );
