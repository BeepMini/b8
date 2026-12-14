/** @file Sound-effect cutoff smoothing through actual synthesis and recorded audio buffers. */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Run the bundled synthesizer with an audio boundary that records submitted samples. */
function setup() {
	const engine = loadEngine( [ 'sfx' ] );
	const played = [];
	/** Minimal audio context records buffer output without requiring speakers. */
	class AudioContext {
		/** Allocate the same float32 channel storage used by browser audio. */
		createBuffer( channels, length, rate ) {
			const data = new Float32Array( length );
			return { getChannelData: () => data, length, sampleRate: rate };
		}
		/** Record playback when the source starts. */
		createBufferSource() {
			return { connect() {}, start() { played.push( this.buffer ); } };
		}
	}
	engine.setGlobal( 'AudioContext', AudioContext );
	engine.evaluate( readFileSync( new URL( '../src/libraries/zzfx.micro.js', import.meta.url ), 'utf8' ) );
	return { ...engine, played };
}

/** Abrupt, bitcrushed and filtered presets must reach zero without changing duration or earlier samples. */
test( 'sound effects fade only their tail and preserve presets and sample timing', () => {
	const { b8, evaluate, setGlobal, played } = setup();
	for ( const preset of [
		[ 1, 0, 440, 0.01, 0.05, 0 ],
		[ 1, 0, 220, 0.01, 0.05, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0.1 ],
		[ 1, 0, 220, 0.01, 0.05, 0, 1, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 500 ],
		[ 1, 0, 440, 0, 0, 0 ]
	] ) {
		const before = preset.slice();
		setGlobal( 'preset', preset );
		const raw = evaluate( 'zzfxG(...preset)' );
		b8.Sfx.playFromArray( preset );
		const buffer = played.at( -1 );
		const output = buffer.getChannelData( 0 );
		assert.deepEqual( preset, before );
		assert.equal( output.length, raw.length );
		assert.equal( buffer.sampleRate, 44100 );
		assert.equal( Math.abs( output.at( -1 ) ), 0 );
		const fadeStart = raw.length - Math.min( raw.length, Math.round( 44100 * 0.005 ) );
		for ( let i = 0; i < output.length; i++ ) {
			assert.ok( Number.isFinite( output[ i ] ) );
			if ( i < fadeStart ) assert.equal( output[ i ], Math.fround( raw[ i ] ) );
			else assert.ok( Math.abs( output[ i ] ) <= Math.abs( Math.fround( raw[ i ] ) ) );
		}
	}
} );

/** Named presets use the same smoothing path as custom arrays. */
test( 'named beep effects end at zero through the public sound-effect API', () => {
	const { b8, played } = setup();
	b8.Sfx.play( 'tone/beep/001' );
	assert.equal( played.length, 1 );
	assert.equal( Math.abs( played[ 0 ].getChannelData( 0 ).at( -1 ) ), 0 );
} );

/** Registration should make a custom preset playable without exposing the returned name list. */
test( 'custom sound effects register, play and return independent name lists', () => {
	const { b8, played } = setup();
	const preset = [ 0.2, 0, 440, 0.01, 0.02, 0.01 ];
	const before = preset.slice();
	b8.Sfx.add( 'test/custom', preset );
	assert.ok( b8.Sfx.get().includes( 'test/custom' ) );
	const names = b8.Sfx.get();
	names.length = 0;
	assert.ok( b8.Sfx.get().includes( 'test/custom' ) );
	b8.Sfx.play( 'test/custom' );
	assert.equal( played.length, 1 );
	assert.ok( played[ 0 ].length > 0 );
	assert.equal( Math.abs( played[ 0 ].getChannelData( 0 ).at( -1 ) ), 0 );
	assert.deepEqual( preset, before );
} );

/** Invalid registration must preserve the existing preset and never reach synthesis. */
test( 'sound registration and playback reject invalid arguments without altering presets', () => {
	const { b8, played } = setup();
	const preset = [ 0.2, 0, 440 ];
	b8.Sfx.add( 'test/custom', preset );
	for ( const value of [ undefined, null, 1, false, 'preset', {} ] ) {
		assert.throws( () => b8.Sfx.add( 'test/custom', value ) );
		assert.equal( b8.Sfx.library[ 'test/custom' ], preset );
	}
	for ( const value of [ undefined, null, 1, false, [], {} ] ) {
		assert.throws( () => b8.Sfx.add( value, preset ) );
		// Empty/falsy names intentionally mean "no sound"; truthy invalid names reject.
		if ( value ) assert.throws( () => b8.Sfx.play( value ) );
		else assert.equal( b8.Sfx.play( value ), undefined );
	}
	assert.throws( () => b8.Sfx.play( 'test/missing' ), /not found/ );
	assert.equal( played.length, 0 );
} );
