/** @file Small platform contracts exercised through controlled browser service boundaries. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, keyEvent } from './helpers/engine.js';

/** Device detection must combine user-agent and touch signals without assuming one platform. */
test( 'device detection distinguishes desktop, mobile user agents and touch capabilities', () => {
	for ( const [ userAgent, touches, legacyTouches, ios, android, mobile ] of [
		[ 'Desktop browser', 0, 0, false, false, false ],
		[ 'Mozilla iPhone', 0, 0, true, false, true ],
		[ 'Mozilla IPAD', 0, 0, true, false, true ],
		[ 'Mozilla iPod', 0, 0, true, false, true ],
		[ 'Mozilla Android', 0, 0, false, true, true ],
		[ 'Desktop browser', 2, 0, false, false, true ],
		[ 'Desktop browser', 0, 1, false, false, true ]
	] ) {
		const { b8, setGlobal } = loadEngine( [] );
		setGlobal( 'navigator', { userAgent, maxTouchPoints: touches, msMaxTouchPoints: legacyTouches } );
		assert.equal( b8.Core.isIOS(), ios );
		assert.equal( b8.Core.isAndroid(), android );
		assert.equal( b8.Core.isTouchDevice(), touches > 0 || legacyTouches > 0 );
		assert.equal( b8.Core.isMobile(), mobile );
	}
	const { b8, window, setGlobal } = loadEngine( [] );
	setGlobal( 'navigator', { userAgent: '', maxTouchPoints: 0, msMaxTouchPoints: 0 } );
	window.ontouchstart = null;
	assert.equal( b8.Core.isTouchDevice(), true );
	assert.equal( b8.Core.isMobile(), true );
} );

/** Repeated registration must not duplicate downloads, and reset must remove the shortcuts. */
test( 'screenshot shortcuts trigger only on zero and unbind when the core resets', () => {
	const { b8, document } = loadEngine( [] );
	let downloads = 0;
	b8.Core.downloadScreenshot = () => downloads++;
	b8.Core.initScreenshot();
	b8.Core.initScreenshot();
	document.dispatchEvent( keyEvent( 'keyup', 'q' ) );
	document.dispatchEvent( new Event( 'pointerup' ) );
	assert.equal( downloads, 0 );
	document.dispatchEvent( keyEvent( 'keyup', '0' ) );
	assert.equal( downloads, 1 );
	b8.Core.reset();
	document.dispatchEvent( keyEvent( 'keyup', '0' ) );
	assert.equal( downloads, 1 );
	b8.Core.initScreenshot();
	document.dispatchEvent( keyEvent( 'keyup', '0' ) );
	assert.equal( downloads, 2 );
} );

/** Speech settings use documented defaults while preserving explicit zero values. */
test( 'speech handles unsupported platforms, default options and invalid arguments', () => {
	const { b8, window, setGlobal } = loadEngine( [ 'public' ] );
	assert.equal( b8.speak( 'unsupported' ), undefined );
	const spoken = [];
	/** Capture submitted utterance values without depending on an installed voice. */
	class Utterance {
		constructor( text ) { this.text = text; }
	}
	window.speechSynthesis = { speak: value => spoken.push( value ) };
	setGlobal( 'speechSynthesis', window.speechSynthesis );
	setGlobal( 'SpeechSynthesisUtterance', Utterance );
	b8.speak( 'Hello' );
	assert.deepEqual( { ...spoken[ 0 ] }, { text: 'Hello', pitch: 1, rate: 1, volume: 1 } );
	const options = { pitch: 0, rate: 0.5, volume: 0 };
	b8.speak( 'Quiet', options );
	assert.deepEqual( { ...spoken[ 1 ] }, { text: 'Quiet', ...options } );
	assert.deepEqual( options, { pitch: 0, rate: 0.5, volume: 0 } );
	for ( const value of [ undefined, null, 1, false, [], {} ] ) assert.throws( () => b8.speak( value ) );
	for ( const value of [ null, 1, false, 'options' ] ) assert.throws( () => b8.speak( 'Hello', value ) );
	assert.equal( spoken.length, 2 );
} );
