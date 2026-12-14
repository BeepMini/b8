/** @file UI hit detection through real pointer input, without rendering widgets. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Convert logical tile positions into the helper canvas's scaled client coordinates. */
function tap( b8, col, row ) {
	const event = { clientX: 10 + col * 24, clientY: 20 + row * 24, pointerId: 1 };
	b8.Input.onPointerDown( event );
	b8.Input.onPointerUp( event );
}

/** One pending tap may activate only one of several overlapping regions. */
test( 'UI regions consume matching taps exactly once across frame boundaries', () => {
	const { b8 } = loadEngine( [ 'input', 'ui' ] );
	b8.Input.init();
	b8.Core.setCursorLocation( 1, 2 );
	assert.equal( b8.UI.region(), false );
	tap( b8, 1.5, 2.5 );
	b8.Input.onEndFrame();
	assert.equal( b8.UI.region(), true );
	assert.equal( b8.UI.region(), false );
	assert.equal( b8.Input.hasTap(), false );
} );

/** Left/top are included; right/bottom and points outside are excluded. */
test( 'UI regions use half-open tile boundaries without consuming misses', () => {
	for ( const [ col, row, expected ] of [
		[ 1, 2, true ], [ 2.99, 3.99, true ], [ 0.99, 2, false ],
		[ 1, 1.99, false ], [ 3, 2, false ], [ 1, 4, false ]
	] ) {
		const { b8 } = loadEngine( [ 'input', 'ui' ] );
		b8.Input.init();
		b8.Core.setCursorLocation( 1, 2 );
		tap( b8, col, row );
		assert.equal( b8.UI.region( { width: 2, height: 2 } ), expected );
		assert.equal( b8.Input.hasTap(), !expected );
	}
} );

/** Disabled and empty regions leave a tap available for another control. */
test( 'disabled and empty UI regions preserve pending taps and cursor position', () => {
	const { b8 } = loadEngine( [ 'input', 'ui' ] );
	b8.Input.init();
	b8.Core.setCursorLocation( 1, 2 );
	tap( b8, 1.5, 2.5 );
	assert.equal( b8.UI.region( { disabled: true } ), false );
	assert.equal( b8.UI.region( { width: 0 } ), false );
	assert.equal( b8.UI.region( { height: 0 } ), false );
	assert.equal( b8.Input.hasTap(), true );
	assert.equal( b8.Core.drawState.cursorCol, 1 );
	assert.equal( b8.Core.drawState.cursorRow, 2 );
	assert.equal( b8.UI.region(), true );
} );
