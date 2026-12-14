/** @file Animation timing and actor/effect integration with a controlled clock. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, font, plain } from './helpers/engine.js';

/** Record only the sprite boundary so frame selection uses real engine code. */
function setup() {
	const engine = loadEngine( [ 'animation', 'actors', 'vfx' ] );
	const calls = [];
	engine.b8.TextRenderer = {
		curActors_: font( 'actors' ), curVfx_: font( 'effects' ),
		spr: ( ...args ) => calls.push( args )
	};
	engine.b8.Core.startTime = 1000;
	return { ...engine, calls };
}

/** Cursor-based effect entry points must share sprite timing and tile-to-pixel conversion. */
test( 'cursor effects and outlines respect offsets, expiry and caller drawing state', () => {
	const { b8, calls, clock } = setup();
	b8.Vfx.animations.probe = { frames: [ 3, 4 ], fps: 4 };
	b8.Core.setCursorLocation( 2, 3 );
	b8.Core.setColor( 2, 4 );
	const before = plain( b8.Core.drawState );
	assert.equal( b8.Vfx.draw( 'probe', 1000, 0.5, -1 ), true );
	assert.deepEqual( calls.at( -1 ).slice( 0, 3 ), [ 3, 30, 24 ] );
	assert.deepEqual( plain( b8.Core.drawState ), { ...before, cursorCol: 3 } );
	// Successful cursor effects advance one cell; reset to compare the two entry points.
	b8.Core.setCursorLocation( 2, 3 );
	calls.length = 0;
	assert.equal( b8.Vfx.drawOutline( 'probe', 1000, 0.5, -1 ), true );
	assert.deepEqual( calls.at( -1 ).slice( 0, 3 ), [ 3, 30, 24 ] );
	assert.deepEqual( plain( b8.Core.drawState ), { ...before, cursorCol: 3 } );
	clock.now = 1500;
	calls.length = 0;
	assert.equal( b8.Vfx.draw( 'probe', 1000 ), false );
	assert.equal( b8.Vfx.drawOutline( 'probe', 1000 ), false );
	assert.equal( calls.length, 0 );
	assert.deepEqual( plain( b8.Core.drawState ), { ...before, cursorCol: 3 } );
} );

/** Name and object completion queries must agree at the exact final-frame boundary. */
test( 'effect completion accepts names or objects and rejects invalid query inputs', () => {
	const { b8, clock } = setup();
	const animation = { frames: [ 3, 4 ], fps: 4 };
	b8.Vfx.animations.probe = animation;
	for ( const [ now, expected ] of [ [ 1000, true ], [ 1499, true ], [ 1500, false ] ] ) {
		clock.now = now;
		assert.equal( b8.Vfx.shouldLoop( 'probe', 1000 ), expected );
		assert.equal( b8.Vfx.shouldLoop( animation, 1000 ), expected );
	}
	animation.loop = true;
	assert.equal( b8.Vfx.shouldLoop( 'probe', 1000 ), true );
	assert.throws( () => b8.Vfx.shouldLoop( 'missing', 1000 ), /Invalid Vfx/ );
	for ( const value of [ null, undefined, false, '1000', NaN, Infinity ] ) {
		assert.throws( () => b8.Vfx.shouldLoop( animation, value ) );
	}
} );

/** Exact frame boundaries must advance once and wrap at the full duration. */
test( 'animation selects frames at exact boundaries and uses explicit start times', () => {
	const { b8, clock } = setup();
	const anim = { frames: [ 7, -8, 9 ], fps: 4 };
	for ( const [ elapsed, frame ] of [ [ 0, 7 ], [ 249, 7 ], [ 250, -8 ], [ 749, 9 ], [ 750, 7 ], [ 1500, 7 ] ] ) {
		clock.now = 1000 + elapsed;
		assert.equal( b8.Animation.frame( anim ), frame );
		assert.equal( b8.Animation.frame( anim, clock.now ), 7 );
	}
} );

/** Default speed is one frame per second; static animations never change art. */
test( 'animation supports default speed and single-frame definitions', () => {
	const { b8, clock } = setup();
	clock.now = 1999;
	assert.equal( b8.Animation.frame( { frames: [ 2, 3 ] } ), 2 );
	clock.now = 2000;
	assert.equal( b8.Animation.frame( { frames: [ 2, 3 ] } ), 3 );
	assert.equal( b8.Animation.frame( { frames: [ -5 ], fps: 60 } ), -5 );
	assert.throws( () => b8.Animation.frame( undefined ), /not found/ );
	assert.throws( () => b8.Animation.frame( { frames: [] } ), /no frames/ );
} );

/** Completion is exclusive at the duration, while explicitly looping art continues. */
test( 'animation completion distinguishes finite, looping and implicit-start playback', () => {
	const { b8, clock } = setup();
	const anim = { frames: [ 1, 2 ], fps: 4 };
	clock.now = 1499;
	assert.equal( b8.Animation.shouldLoop( anim, 1000 ), true );
	clock.now = 1500;
	assert.equal( b8.Animation.shouldLoop( anim, 1000 ), false );
	assert.equal( b8.Animation.shouldLoop( { ...anim, loop: true }, 1000 ), true );
	assert.equal( b8.Animation.shouldLoop( anim, null ), true );
} );

/** Registration copies caller data and invalid replacements leave existing art intact. */
test( 'actor animation registration copies frames and preserves omitted settings', () => {
	const { b8 } = setup();
	const frames = [ 2, -3 ];
	b8.Actors.setAnimation( 'custom', frames, { fps: 8, loop: false } );
	frames[ 0 ] = 99;
	assert.deepEqual( plain( b8.Actors.animations.custom ), { frames: [ 2, -3 ], fps: 8, loop: false, holdLastFrame: false } );
	b8.Actors.setAnimation( 'custom', [ 4 ] );
	assert.deepEqual( plain( b8.Actors.animations.custom ), { frames: [ 4 ], fps: 8, loop: false, holdLastFrame: false } );
	for ( const [ frames, options ] of [ [ [], {} ], [ [ 1.5 ], {} ], [ [ 1 ], { fps: 0 } ], [ [ 1 ], { loop: 'yes' } ] ] ) {
		assert.throws( () => b8.Actors.setAnimation( 'custom', frames, options ) );
		assert.deepEqual( plain( b8.Actors.animations.custom ), { frames: [ 4 ], fps: 8, loop: false, holdLastFrame: false } );
	}
} );

/** Actor rows and mirrored frames must use the caller's explicit playback start. */
test( 'actor sprites respect start times, mirrored frames and finite completion', () => {
	const { b8, clock, calls } = setup();
	b8.Actors.setAnimation( 'custom', [ 2, -3 ], { fps: 4, loop: false } );
	clock.now = 2250;
	assert.equal( b8.Actors.spr( 2, 'custom', -4, 7, 2000 ), true );
	assert.equal( calls[ 0 ][ 0 ], 35 );
	assert.deepEqual( calls[ 0 ].slice( 1, 3 ), [ -4, 7 ] );
	assert.equal( calls[ 0 ][ 4 ], 1 );
	clock.now = 2500;
	assert.equal( b8.Actors.spr( 2, 'custom', -4, 7, 2000 ), false );
	assert.equal( calls.length, 1 );
} );

/** Delayed effects draw nothing until their start and stop exactly at completion. */
test( 'effects delay drawing and stop at their duration', () => {
	const { b8, clock, calls } = setup();
	b8.Vfx.animations.custom = { frames: [ 2, 3 ], fps: 4 };
	assert.equal( b8.Vfx.spr( 'custom', 2000, 8, 9 ), true );
	assert.equal( calls.length, 0 );
	clock.now = 2250;
	assert.equal( b8.Vfx.spr( 'custom', 2000, 8, 9 ), true );
	assert.equal( calls[ 0 ][ 0 ], 3 );
	clock.now = 2500;
	assert.equal( b8.Vfx.spr( 'custom', 2000, 8, 9 ), false );
	assert.equal( calls.length, 1 );
	assert.throws( () => b8.Vfx.get( 'missing' ), /Invalid Vfx/ );
} );

/** Cursor-based actor drawing converts tile offsets without moving the cursor. */
test( 'actor drawing converts locate and offsets into logical pixels', () => {
	const { b8, calls } = setup();
	b8.Actors.setAnimation( 'static', [ 3 ] );
	b8.Core.setCursorLocation( 2, 3 );
	b8.Actors.draw( 1, 'static', -1, 0.5 );
	assert.equal( calls[ 0 ][ 0 ], 19 );
	assert.deepEqual( calls[ 0 ].slice( 1, 3 ), [ 12, 42 ] );
	assert.equal( b8.Core.drawState.cursorCol, 2 );
	assert.equal( b8.Core.drawState.cursorRow, 3 );
} );

/** Outline rendering draws surrounding pixels first and restores drawing colours. */
test( 'effect outlines draw behind the effect and restore foreground and background', () => {
	const { b8, calls } = setup();
	const colours = [];
	const sprite = b8.TextRenderer.spr;
	b8.TextRenderer.spr = ( ...args ) => {
		colours.push( [ b8.Core.drawState.fgColor, b8.Core.drawState.bgColor ] );
		sprite( ...args );
	};
	b8.Vfx.animations.static = { frames: [ 3 ], fps: 4 };
	b8.Core.setColor( 2, 4 );
	assert.equal( b8.Vfx.sprOutline( 'static', 1000, 20, 30 ), true );
	assert.ok( calls.length > 1 );
	for ( let i = 0; i < calls.length - 1; i++ ) {
		assert.deepEqual( colours[ i ], [ 4, -1 ] );
		assert.ok( Math.abs( calls[ i ][ 1 ] - 20 ) <= 1 );
		assert.ok( Math.abs( calls[ i ][ 2 ] - 30 ) <= 1 );
	}
	assert.deepEqual( calls.at( -1 ).slice( 0, 3 ), [ 3, 20, 30 ] );
	assert.deepEqual( colours.at( -1 ), [ 2, -1 ] );
	assert.equal( b8.Core.drawState.fgColor, 2 );
	assert.equal( b8.Core.drawState.bgColor, 4 );
} );

/** Fractional speeds and long-running sessions must still select valid frames. */
test( 'animation handles fractional frame rates and many complete loops', () => {
	const { b8, clock } = setup();
	const anim = { frames: [ 10, 20, 30 ], fps: 2.5 };
	for ( const [ elapsed, expected ] of [ [ 399, 10 ], [ 400, 20 ], [ 800, 30 ], [ 1200, 10 ], [ 1200000800, 30 ] ] ) {
		clock.now = 1000 + elapsed;
		assert.equal( b8.Animation.frame( anim, 1000 ), expected );
	}
} );

/** Failed registration must not replace working built-in animation data. */
test( 'actor registration rejects sparse frames and invalid options atomically', () => {
	const { b8 } = setup();
	const original = b8.Actors.animations.idle;
	const sparse = [ 1, , 3 ];
	for ( const [ frames, options ] of [
		[ sparse, {} ], [ [ NaN ], {} ], [ [ Infinity ], {} ],
		[ [ 1 ], { fps: -1 } ], [ [ 1 ], { fps: NaN } ],
		[ [ 1 ], { fps: Infinity } ], [ [ 1 ], null ]
	] ) {
		assert.throws( () => b8.Actors.setAnimation( 'idle', frames, options ) );
		assert.equal( b8.Actors.animations.idle, original );
	}
	b8.Actors.setAnimation( 'idle', [ 8, 9 ] );
	assert.deepEqual( plain( b8.Actors.animations.idle ), { frames: [ 8, 9 ], fps: original.fps, loop: original.loop ?? false, holdLastFrame: false } );
} );

/** Holding preserves the final artwork and mirror sign without extending playback duration. */
test( 'held actor animations draw their final frame but report completion at the boundary', () => {
	const { b8, clock, calls } = setup();
	b8.Actors.setAnimation( 'crash', [ 19, 20, 21, -22 ], {
		fps: 6, loop: false, holdLastFrame: true
	} );
	const start = 2000;
	// Six fps finishes between milliseconds; check the first whole millisecond afterward.
	const duration = Math.ceil( 4 * ( 1000 / 6 ) );
	for ( const [ elapsed, expectedFrame, playing ] of [
		[ 0, 19, true ], [ 200, 20, true ], [ 400, 21, true ],
		[ 600, -22, true ], [ duration, -22, false ], [ 1000000, -22, false ]
	] ) {
		clock.now = start + elapsed;
		assert.equal( b8.Actors.spr( 2, 'crash', 8, 9, start ), playing );
		assert.equal( calls.at( -1 )[ 0 ], 32 + Math.abs( expectedFrame ) );
		assert.equal( calls.at( -1 )[ 4 ], expectedFrame < 0 ? 1 : 0 );
		assert.equal( b8.Animation.shouldLoop( b8.Actors.animations.crash, start ), playing );
	}
	assert.equal( calls.length, 6 );
} );

/** The option is validated before registration, retained when omitted and explicitly reversible. */
test( 'holdLastFrame registration validates and preserves its setting', () => {
	const { b8, clock, calls } = setup();
	b8.Actors.setAnimation( 'crash', [ 1, 2 ], { loop: false, holdLastFrame: true } );
	const original = b8.Actors.animations.crash;
	for ( const holdLastFrame of [ null, 1, 'true' ] ) {
		assert.throws( () => b8.Actors.setAnimation( 'crash', [ 3 ], { holdLastFrame } ) );
		assert.equal( b8.Actors.animations.crash, original );
	}
	b8.Actors.setAnimation( 'crash', [ 3 ] );
	assert.equal( b8.Actors.animations.crash.holdLastFrame, true );
	// One frame at the default 4 fps finishes exactly 250 milliseconds after start.
	clock.now = 1250;
	assert.equal( b8.Actors.spr( 0, 'crash', 0, 0, 1000 ), false );
	assert.equal( calls.at( -1 )[ 0 ], 3 );
	b8.Actors.setAnimation( 'crash', [ 3 ], { holdLastFrame: false } );
	const count = calls.length;
	assert.equal( b8.Actors.spr( 0, 'crash', 0, 0, 1000 ), false );
	assert.equal( calls.length, count );
} );

/** Looping playback ignores holding, while cursor drawing shares the held frame calculation. */
test( 'holdLastFrame respects looping and cursor-based drawing', () => {
	const { b8, clock, calls } = setup();
	b8.Actors.setAnimation( 'loop', [ 3, 4 ], { fps: 4, loop: true, holdLastFrame: true } );
	clock.now = 1500;
	assert.equal( b8.Actors.spr( 0, 'loop', 0, 0, 1000 ), true );
	assert.equal( calls.at( -1 )[ 0 ], 3 );
	b8.Actors.setAnimation( 'held', [ 3, -4 ], { fps: 4, loop: false, holdLastFrame: true } );
	clock.now = 1000000;
	b8.Actors.draw( 0, 'held' );
	assert.equal( calls.at( -1 )[ 0 ], 4 );
	assert.equal( calls.at( -1 )[ 4 ], 1 );
} );

/** Object-property names are valid registrations without modifying the registry prototype. */
test( 'actor animation names safely support prototype-related property names', () => {
	const { b8, calls } = setup();
	const prototype = Object.getPrototypeOf( b8.Actors.animations );
	for ( const name of [ '__proto__', 'constructor', 'toString' ] ) {
		b8.Actors.setAnimation( name, [ 7 ] );
		assert.equal( Object.hasOwn( b8.Actors.animations, name ), true );
		assert.equal( b8.Actors.spr( 0, name, 0, 0 ), true );
		assert.equal( calls.at( -1 )[ 0 ], 7 );
	}
	assert.equal( Object.getPrototypeOf( b8.Actors.animations ), prototype );
} );

/** Outlined effects share the ordinary effect's future-start and completion rules. */
test( 'outlined effects wait for future starts and cease drawing at completion', () => {
	const { b8, clock, calls } = setup();
	b8.Vfx.animations.custom = { frames: [ 2, 3 ], fps: 4 };
	b8.Core.setColor( 2, 4 );
	assert.equal( b8.Vfx.sprOutline( 'custom', 2000, 3, 4 ), true );
	assert.equal( calls.length, 0 );
	assert.equal( b8.Core.drawState.cursorCol, 0 );
	clock.now = 2000;
	assert.equal( b8.Vfx.sprOutline( 'custom', 2000, 3, 4 ), true );
	assert.equal( calls.at( -1 )[ 0 ], 2 );
	const count = calls.length;
	clock.now = 2500;
	assert.equal( b8.Vfx.sprOutline( 'custom', 2000, 3, 4 ), false );
	assert.equal( calls.length, count );
	assert.equal( b8.Core.drawState.fgColor, 2 );
	assert.equal( b8.Core.drawState.bgColor, 4 );
} );

/** Verify the complete outline footprint, not just a bound on its coordinates. */
test( 'effect outlines cover each surrounding pixel exactly once', () => {
	const { b8, calls } = setup();
	b8.Vfx.animations.static = { frames: [ 1 ] };
	b8.Vfx.sprOutline( 'static', 1000, 20, 30 );
	const actual = calls.slice( 0, -1 ).map( call => `${call[ 1 ] - 20},${call[ 2 ] - 30}` ).sort();
	assert.deepEqual( actual, [ '-1,-1', '-1,0', '-1,1', '0,-1', '0,1', '1,-1', '1,0', '1,1' ].sort() );
} );

/** Negative frame indices should retain the same mirror convention used by actors. */
test( 'effects retain mirrored frame direction for normal and outlined sprites', () => {
	const { b8, calls } = setup();
	b8.Vfx.animations.mirrored = { frames: [ -3 ] };
	b8.Vfx.spr( 'mirrored', 1000, 0, 0 );
	b8.Vfx.sprOutline( 'mirrored', 1000, 0, 0 );
	for ( const call of calls ) {
		assert.equal( call[ 0 ], 3 );
		assert.equal( call[ 4 ], 1 );
	}
} );

/** Both outline and foreground draw failures should release temporary colours. */
test( 'effect outline errors restore drawing colours', () => {
	const restored = [];
	for ( const failAt of [ 1, 9 ] ) {
		const { b8 } = setup();
		let count = 0;
		const error = new Error( 'sprite failed' );
		b8.TextRenderer.spr = () => { if ( ++count === failAt ) throw error; };
		b8.Vfx.animations.static = { frames: [ 1 ] };
		b8.Core.setColor( 2, 4 );
		assert.throws( () => b8.Vfx.sprOutline( 'static', 1000, 0, 0 ), thrown => thrown === error );
		restored.push( [ b8.Core.drawState.fgColor, b8.Core.drawState.bgColor ] );
	}
	assert.deepEqual( restored, [ [ 2, 4 ], [ 2, 4 ] ] );
} );
