/** @file Procedural song structure and playback lifecycle without audio hardware. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

/** Substitute only the p1 playback boundary; use real generation and visibility code. */
function setup() {
	const engine = loadEngine( [ 'random', 'music', 'pageVisibility' ] );
	const calls = [];
	let playing = false;
	const player = song => { calls.push( song ); playing = !!song; };
	player.isPlaying = () => playing;
	player.setTempo = value => calls.push( [ 'tempo', value ] );
	player.setVolume = value => calls.push( [ 'volume', value ] );
	engine.setGlobal( 'p1', player );
	return { ...engine, calls };
}

/** Every style and several song lengths must produce playable, repeatable notation. */
test( 'music generation is deterministic and produces the requested track lengths', () => {
	const { b8 } = setup();
	for ( const style of b8.Music.getStyleKeys() ) {
		for ( const noteCount of [ 1, 8, 17, 64, 160 ] ) {
			const options = { seed: noteCount * 7, style, noteCount, channelCount: 6, tempo: 120, hold: 90 };
			const before = { ...options };
			const song = b8.Music.generate( options );
			assert.equal( b8.Music.generate( options ), song );
			assert.deepEqual( options, before );
			assert.deepEqual( plain( b8.Music.currentSongProperties ), options );
			const [ tempo, ...tracks ] = song.split( '\n' );
			assert.equal( tempo, '120.90' );
			assert.ok( tracks.length >= 2 && tracks.length <= 6 );
			for ( const track of tracks ) {
				assert.match( track, /^[0-7]\|[A-Za-z |\-]*\|$/ );
				assert.equal( track.slice( 2 ).replaceAll( '|', '' ).length, noteCount );
			}
		}
	}
} );

/** Explicit null disables headers; defaults and unknown styles must remain usable. */
test( 'music headers, channel limits, defaults and style fallback remain consistent', () => {
	const { b8 } = setup();
	const options = { seed: 12, noteCount: 16, channelCount: 1, style: 'arcade' };
	assert.equal( b8.Music.generate( { ...options, tempo: null, hold: null } ).split( '\n' ).length, 1 );
	assert.equal( b8.Music.generate( { ...options, tempo: 100, hold: null } ).split( '\n' )[ 0 ], '100' );
	assert.equal( b8.Music.generate( { ...options, style: 'unknown' } ), b8.Music.generate( options ) );
	const first = b8.Music.generate( { seed: 99 } );
	assert.equal( b8.Music.generate( { seed: 99 } ), first );
	assert.equal( typeof b8.Music.generate(), 'string' );
	assert.notEqual( b8.Music.generate( { ...options, seed: 1 } ), b8.Music.generate( { ...options, seed: 2 } ) );
	// Callers may edit the returned list without changing the generator's registry.
	const styles = b8.Music.getStyleKeys();
	styles.length = 0;
	assert.ok( b8.Music.getStyleKeys().length > 0 );
} );

/** Repeated pauses/resumes must be harmless; stop/reset must discard the saved song. */
test( 'music pause resumes the last song once while stop and reset discard it', () => {
	const { b8, calls } = setup();
	b8.Music.resume();
	b8.Music.pause();
	assert.deepEqual( calls, [] );
	b8.Music.play( 'song' );
	assert.equal( b8.Music.isPlaying(), true );
	b8.Music.resume();
	b8.Music.pause();
	b8.Music.pause();
	assert.equal( b8.Music.isPlaying(), false );
	b8.Music.resume();
	b8.Music.resume();
	assert.deepEqual( calls, [ 'song', '', 'song' ] );
	b8.Music.stop();
	b8.Music.resume();
	assert.deepEqual( calls, [ 'song', '', 'song', '' ] );
	b8.Music.play( 'other' );
	b8.Music.reset();
	b8.Music.resume();
	assert.deepEqual( calls.slice( -2 ), [ 'other', '' ] );
} );

/** Invalid settings must fail before reaching the playback service. */
test( 'music validates playback controls and clamps low tempos', () => {
	const { b8, calls } = setup();
	b8.Music.setTempo( 20 );
	b8.Music.setTempo( 180 );
	b8.Music.setVolume( 0 );
	b8.Music.setVolume( 1 );
	assert.deepEqual( calls, [ [ 'tempo', 50 ], [ 'tempo', 180 ], [ 'volume', 0 ], [ 'volume', 1 ] ] );
	for ( const action of [ () => b8.Music.setTempo( 60.5 ), () => b8.Music.setVolume( NaN ),
		() => b8.Music.setVolume( '1' ), () => b8.Music.stop( 'yes' ) ] ) assert.throws( action );
	assert.equal( calls.length, 4 );
} );

/** Blur plus visibilitychange represents one sleep, followed by one timed wake. */
test( 'visibility deduplicates overlapping browser events and measures each sleep', () => {
	const { document, window, clock, b8, calls } = setup();
	const events = [];
	document.addEventListener( 'b8.pageVisibility.sleep', () => events.push( 'sleep' ) );
	document.addEventListener( 'b8.pageVisibility.wake', event => events.push( event.detail.time ) );
	window.dispatchEvent( new Event( 'focus' ) );
	assert.deepEqual( events, [] );
	b8.Music.play( 'song' );
	window.dispatchEvent( new Event( 'blur' ) );
	document.hidden = true;
	document.dispatchEvent( new Event( 'visibilitychange' ) );
	clock.now += 1250;
	document.hidden = false;
	document.dispatchEvent( new Event( 'visibilitychange' ) );
	window.dispatchEvent( new Event( 'focus' ) );
	assert.deepEqual( events, [ 'sleep', 1250 ] );
	assert.deepEqual( calls, [ 'song', '', 'song' ] );
	window.dispatchEvent( new Event( 'blur' ) );
	clock.now += 75;
	window.dispatchEvent( new Event( 'focus' ) );
	assert.deepEqual( events, [ 'sleep', 1250, 'sleep', 75 ] );
} );

/** Visibility changes must not start music before a song has been selected. */
test( 'visibility events leave an unused music player stopped', () => {
	const { window, b8, calls } = setup();
	window.dispatchEvent( new Event( 'blur' ) );
	window.dispatchEvent( new Event( 'focus' ) );
	assert.equal( b8.Music.isPlaying(), false );
	assert.deepEqual( calls, [] );
} );
