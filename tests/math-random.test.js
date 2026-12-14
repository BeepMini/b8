/** @file Deterministic math, random sequences, and noise invariants. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

/** Distances must handle negative coordinates, symmetry, and identical points. */
test( 'math distances and interpolation preserve geometric identities', () => {
	const { b8 } = loadEngine( [ 'math' ] );
	assert.equal( b8.Math.dist2D( -1, -2, 2, 2 ), 5 );
	assert.equal( b8.Math.dist2d, b8.Math.dist2D );
	assert.equal( b8.Math.dist2D( 2, 2, -1, -2 ), 5 );
	assert.equal( b8.Math.dist2D( 2, 2, 2, 2 ), 0 );
	assert.equal( b8.Math.distManhattan( { col: -1, row: 2 }, { col: 2, row: -2 } ), 7 );
	assert.equal( b8.Math.lerp( -10, 30, 0 ), -10 );
	assert.equal( b8.Math.lerp( -10, 30, 1 ), 30 );
	assert.equal( b8.Math.lerp( -10, 30, 0.25 ), 0 );
	assert.equal( b8.Math.lerp( 2, 4, 2 ), 6 );
	for ( const invalid of [ NaN, Infinity, '1', null ] ) {
		for ( let index = 0; index < 4; index++ ) {
			const args = [ 0, 0, 3, 4 ];
			args[ index ] = invalid;
			assert.throws( () => b8.Math.dist2D( ...args ) );
		}
	}
} );

/** Easing should remain bounded and monotonic without changing its endpoints. */
test( 'easing curves are monotonic, symmetric and exact at endpoints', () => {
	const { b8 } = loadEngine( [ 'math' ] );
	for ( const curve of [ b8.Math.fade, b8.Math.smoothstep ] ) {
		assert.equal( curve( 0 ), 0 );
		assert.equal( curve( 0.5 ), 0.5 );
		assert.equal( curve( 1 ), 1 );
		let previous = 0;
		for ( let step = 0; step <= 100; step++ ) {
			const value = curve( step / 100 );
			assert.ok( value >= previous && value <= 1 );
			assert.ok( Math.abs( value + curve( 1 - step / 100 ) - 1 ) < 1e-12 );
			previous = value;
		}
	}
} );

/** Replaying numeric or string seeds must reproduce the entire sequence. */
test( 'random seeds replay sequences and reset uses the controlled clock', () => {
	const { b8, clock } = loadEngine( [ 'random' ] );
	for ( const seed of [ 0, 1, -12, 4294967295, 'beepmini' ] ) {
		b8.Random.setSeed( seed );
		const initial = b8.Random.getSeed();
		const values = Array.from( { length: 100 }, () => b8.Random.num() );
		assert.ok( values.every( value => value >= 0 && value < 1 ) );
		assert.ok( new Set( values ).size > 90 );
		b8.Random.setSeed( seed );
		assert.equal( b8.Random.getSeed(), initial );
		assert.deepEqual( Array.from( { length: 100 }, () => b8.Random.num() ), values );
	}
	b8.Random.reset();
	const resetValue = b8.Random.num();
	b8.Random.setSeed( clock.now );
	assert.equal( b8.Random.num(), resetValue );
} );

/** Boundary draws avoid statistical assertions and test both interval endpoints. */
test( 'random intervals, integer validation and chance respect their boundaries', () => {
	const { b8 } = loadEngine( [ 'random' ] );
	for ( const value of [ 0, 0.25, 0.999999 ] ) {
		b8.Random.num = () => value;
		assert.equal( b8.Random.range( -4, 8 ), -4 + value * 12 );
		assert.equal( b8.Random.range( 8, -4 ), -4 + value * 12 );
		assert.equal( b8.Random.range( 3, 3 ), 3 );
		assert.equal( b8.Random.range(), value );
		assert.ok( Number.isInteger( b8.Random.int( -2, 3 ) ) );
	}
	b8.Random.num = () => 0.5;
	assert.equal( b8.Random.chance( 0 ), false );
	assert.equal( b8.Random.chance( 49 ), false );
	assert.equal( b8.Random.chance( 100 ), true );
	assert.throws( () => b8.Random.int( 0.5, 2 ) );
	assert.throws( () => b8.Random.range( NaN, 2 ) );
	assert.throws( () => b8.Random.chance( '50' ) );
} );

/** Shuffles preserve elements and references while leaving the input untouched. */
test( 'random picking, weighting and shuffling preserve their source collections', () => {
	const { b8 } = loadEngine( [ 'random' ] );
	const first = { id: 1 };
	const source = [ first, 'b', 'c' ];
	b8.Random.setSeed( 123 );
	assert.ok( source.includes( b8.Random.pick( source ) ) );
	assert.equal( b8.Random.pick( [ first ] ), first );
	assert.deepEqual( plain( b8.Random.weightedArray( [ 'a', 'b', 'c' ], 0.5 ) ),
		[ ...Array( 10 ).fill( 'a' ), ...Array( 5 ).fill( 'b' ), ...Array( 3 ).fill( 'c' ) ] );
	assert.deepEqual( plain( b8.Random.weightedArray( [], 0.5 ) ), [] );
	const shuffled = b8.Random.shuffleArray( source );
	assert.notEqual( shuffled, source );
	assert.equal( shuffled.length, source.length );
	assert.ok( source.every( item => shuffled.includes( item ) ) );
	assert.deepEqual( source, [ first, 'b', 'c' ] );
	assert.deepEqual( plain( b8.Random.shuffleArray( [] ) ), [] );
	b8.Random.setSeed( 12 );
	const chosen = b8.Random.pickWeighted( source, 0.5 );
	b8.Random.setSeed( 12 );
	assert.equal( b8.Random.pickWeighted( source, 0.5 ), chosen );
	assert.throws( () => b8.Random.pick( null ) );
	assert.throws( () => b8.Random.shuffleArray( 'abc' ) );
} );

/** Coordinate noise is bounded and independent of the mutable random stream. */
test( 'coordinate noise is repeatable and smooth noise agrees at lattice points', () => {
	const { b8 } = loadEngine( [ 'math', 'random' ] );
	b8.Random.setSeed( 9 );
	const initial = b8.Random.getSeed();
	for ( const seed of [ 0, 1, -123 ] ) {
		for ( let x = -3; x <= 3; x++ ) {
			for ( let y = -3; y <= 3; y++ ) {
				const value = b8.Random.coord2D( x, y, seed );
				assert.ok( value >= 0 && value < 1 );
				assert.equal( b8.Random.coord2D( x, y, seed ), value );
				assert.equal( b8.Random.smooth2D( x, y, seed ), value );
				const smooth = b8.Random.smooth2D( x + 0.3, y + 0.7, seed );
				assert.ok( smooth >= 0 && smooth <= 1 );
				assert.ok( Math.abs( b8.Random.smooth2D( x + 1e-7, y, seed ) - value ) < 1e-10 );
			}
		}
	}
	assert.equal( b8.Random.smooth2D( 0.25, 0.75, 3, 2 ), b8.Random.smooth2D( 0.5, 1.5, 3 ) );
	assert.equal( b8.Random.getSeed(), initial );
} );
