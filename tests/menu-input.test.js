/** @file Menu navigation and invalid data through the real modal input queue. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, font, keyEvent, plain } from './helpers/engine.js';

/** Keep menu, input and async logic real, substituting only final text output and audio. */
function setup( keys = [] ) {
	const engine = loadEngine( [ 'scene', 'input', 'textrenderer', 'menu', 'public', 'public-async' ] );
	const { b8, window } = engine;
	const sounds = [];
	const typed = [];
	b8.TextRenderer.curFont_ = font( 'menu' );
	b8.TextRenderer.printStyledBox = () => {};
	b8.TextRenderer.print = () => {};
	b8.TextRenderer.printTypewriter = async ( ...args ) => typed.push( args );
	b8.Sfx = { play: sound => sounds.push( sound ) };
	b8.Input.init();
	b8.Input.pushContext( 'menu', { capture: true } );
	for ( const key of keys ) window.dispatchEvent( keyEvent( 'keydown', key ) );
	b8.Scene.add( 'game', { render() {} } );
	b8.Scene.set( 'game' );
	return { ...engine, sounds, typed };
}

/** Up/down wrap at either end and all confirmation aliases select the current row. */
test( 'menus wrap navigation and return valid selection indices for each confirm key', async () => {
	for ( const confirm of [ 'Enter', 'z', 'x', ' ' ] ) {
		const { b8, sounds, frames } = setup( [ 'ArrowUp', 'ArrowDown', 'ArrowDown', confirm ] );
		const originalColours = [ b8.Core.drawState.fgColor, b8.Core.drawState.bgColor ];
		assert.equal( await b8.Async.menu( [ 'First', 'Second', 'Third' ] ), 1 );
		assert.deepEqual( sounds, [ b8.CONFIG.SFX.MENU_UP, b8.CONFIG.SFX.MENU_DOWN,
			b8.CONFIG.SFX.MENU_DOWN, b8.CONFIG.SFX.MENU_SELECT ] );
		assert.deepEqual( [ b8.Core.drawState.fgColor, b8.Core.drawState.bgColor ], originalColours );
		assert.equal( frames.size, 1 );
		assert.equal( b8.Core.hasPendingAsync(), false );
	}
} );

/** A single choice ignores unrelated keys and avoids navigation sound effects. */
test( 'single-choice menus ignore unrelated input and keep navigation in bounds', async () => {
	const { b8, sounds } = setup( [ 'q', 'ArrowDown', 'ArrowUp', 'Enter' ] );
	assert.equal( await b8.Async.menu( [ '' ] ), 0 );
	assert.deepEqual( sounds, [ b8.CONFIG.SFX.MENU_SELECT ] );
} );

/** Starting selections must be actual in-range integer indices, never coerced values. */
test( 'menus reject empty, sparse and mixed-type choices before changing state', async () => {
	const { b8, frames } = setup();
	b8.locate( 1, 2 );
	const before = plain( b8.Core.drawState );
	for ( const choices of [ [], [ null ], [ undefined ], [ 1 ], [ true ], [ {} ],
		[ [ 'nested' ] ], [ 'valid', false ], new Array( 2 ) ] ) {
		await assert.rejects( b8.Async.menu( choices ) );
		assert.deepEqual( plain( b8.Core.drawState ), before );
		assert.equal( frames.size, 1 );
	}
	for ( const index of [ null, -1, 2, 0.5, NaN, Infinity, '0', false, [], {} ] ) {
		await assert.rejects( b8.Async.menu( [ 'A', 'B' ], { selIndex: index } ) );
		assert.deepEqual( plain( b8.Core.drawState ), before );
	}
} );

/** Explicit undefined has the same meaning as omitting the optional selection. */
test( 'menus default an explicitly undefined selection to the first choice', async () => {
	const { b8 } = setup( [ 'Enter' ] );
	assert.equal( await b8.Async.menu( [ 'First', 'Second' ], { selIndex: undefined } ), 0 );
} );

/** Verify the speed survives both async wrappers and the actual menu implementation. */
test( 'typewriter dialogs preserve speed, explicit selection and caller options', async () => {
	const { b8, typed } = setup( [ 'Enter' ] );
	const options = { selIndex: 1, center: false, padding: 0 };
	const before = { ...options };
	assert.equal( await b8.Async.dialogTypewriter( 'Choose', [ 'A', 'B' ], -1, 0.2, options ), 1 );
	assert.deepEqual( typed, [ [ 'Choose', -1, 0.2, null ] ] );
	assert.deepEqual( options, before );
} );
