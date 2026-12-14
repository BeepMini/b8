/** @file Text measurement and wrapping, including malformed escape sequences. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, font, plain } from './helpers/engine.js';

/** Text processing needs font dimensions but no canvas or image loading. */
function setup() {
	const engine = loadEngine( [ 'textrenderer', 'public' ] );
	engine.b8.TextRenderer.curFont_ = font( 'text' );
	return engine;
}

/** Exact widths and explicit blank lines should survive ordinary word wrapping. */
test( 'text wrapping preserves words and explicit line breaks without adding blank lines', () => {
	const { b8 } = setup();
	for ( const [ text, width, expected ] of [
		[ '', 4, '' ], [ 'one two', 7, 'one two' ], [ 'one two', 3, 'one\ntwo' ],
		[ 'longword', 3, 'longword' ], [ 'a longword b', 3, 'a\nlongword\nb' ],
		[ '\none\n\ntwo\n', 3, '\none\n\ntwo\n' ],
		[ 'one two', 0, 'one two' ], [ 'one two', -1, 'one two' ]
	] ) assert.equal( b8.wrapText( text, width ), expected );
} );

/** Explicit font dimensions must drive both wrapping and returned measurements. */
test( 'text processing honors explicit font sizes without changing the current font', () => {
	const { b8 } = setup();
	const initial = b8.TextRenderer.curFont_;
	const thin = font( 'thin', 6, 24 );
	assert.deepEqual( plain( b8.TextRenderer.measure( 'ab\nc', thin ) ), { cols: 1, rows: 4 } );
	assert.equal( b8.TextRenderer.wrapText( 'ab cd', 3, thin ), 'ab cd' );
	assert.equal( b8.TextRenderer.wrapText( 'ab cd', 3 ), 'ab\ncd' );
	assert.equal( b8.TextRenderer.curFont_, initial );
} );

/** Adjacent and trailing formatting codes occupy no text columns and cause no side effects. */
test( 'text measurement excludes adjacent and trailing escape sequences', () => {
	const { b8 } = setup();
	const before = plain( b8.Core.drawState );
	for ( const [ text, cols, rows ] of [
		[ '', 0, 0 ], [ 'ab\nc', 2, 2 ], [ '\n', 0, 2 ],
		[ 'a{{f2}}', 1, 1 ], [ '{{f2}}', 0, 1 ],
		[ '{{f2}}{{b3}}ab{{z}}', 2, 1 ], [ '{{f2}}\nab', 2, 2 ]
	] ) assert.deepEqual( plain( b8.measure( text ) ), { cols, rows } );
	assert.deepEqual( plain( b8.Core.drawState ), before );
} );

/** A VM time limit protects the runner against regressions that stop advancing the parser. */
test( 'unterminated escape sequences are treated as literal text and always terminate', () => {
	const { b8, evaluate } = setup();
	for ( const text of [ '{{', 'abc{{f2', 'abc{{f2}}tail{{', 'a{{{{' ] ) {
		const expression = `b8.measure(${JSON.stringify( text )})`;
		const result = evaluate( expression, undefined, { timeout: 100 } );
		const literal = text.replace( /\{\{[^{}]*\}\}/g, '' );
		assert.equal( result.cols, literal.length );
	}
	b8.CONFIG.PRINT_ESCAPE_START = '';
	assert.equal( b8.measure( '{{f2}}' ).cols, 6 );
} );

/** Values that happen to coerce to strings or numbers must still fail validation. */
test( 'text APIs reject mixed-type text and width inputs', () => {
	const { b8 } = setup();
	for ( const value of [ undefined, null, true, 3, [], {}, Symbol( 'text' ) ] ) {
		assert.throws( () => b8.measure( value ) );
		assert.throws( () => b8.wrapText( value, 3 ) );
	}
	for ( const value of [ undefined, null, true, '3', [], {}, NaN, Infinity ] ) {
		assert.throws( () => b8.wrapText( 'text', value ) );
	}
} );

/** A separate stripping model checks hundreds of deterministic malformed/valid mixtures. */
test( 'generated escape mixtures terminate and match independent visible-text measurements', () => {
	const { evaluate } = setup();
	const fragments = [ 'a', 'word', ' ', '\n', '{{f2}}', '{{b3}}', '{{z}}', '{{', '}}', '{', '}' ];
	let seed = 42;
	for ( let sample = 0; sample < 250; sample++ ) {
		let text = '';
		for ( let part = 0; part < 12; part++ ) {
			seed = ( Math.imul( seed, 1664525 ) + 1013904223 ) >>> 0;
			text += fragments[ seed % fragments.length ];
		}
		// This reference uses regex stripping rather than the engine's scanning loop.
		const visible = text.replace( /\{\{[\s\S]*?\}\}/g, '' );
		const lines = visible.split( '\n' );
		const measured = evaluate( `b8.measure(${JSON.stringify( text )})`, undefined, { timeout: 100 } );
		assert.deepEqual( plain( measured ), {
			cols: Math.max( ...lines.map( line => line.length ) ), rows: text ? lines.length : 0
		}, `sample ${sample}: ${JSON.stringify( text )}` );
	}
} );
