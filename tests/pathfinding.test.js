/** @file Route correctness against an independent breadth-first distance oracle. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine, plain } from './helpers/engine.js';

/** Find minimum distance without A* heuristics or engine path reconstruction. */
function shortestDistance( rows, start, goal ) {
	const queue = [ [ start.col, start.row, 0 ] ];
	const seen = new Set( [ `${start.col},${start.row}` ] );
	for ( let i = 0; i < queue.length; i++ ) {
		const [ col, row, distance ] = queue[ i ];
		if ( col === goal.col && row === goal.row ) return distance;
		for ( const [ dx, dy ] of [ [ 1, 0 ], [ -1, 0 ], [ 0, 1 ], [ 0, -1 ] ] ) {
			const x = col + dx;
			const y = row + dy;
			const key = `${x},${y}`;
			if ( !rows[ y ] || x < 0 || x >= rows[ 0 ].length || seen.has( key ) ) continue;
			if ( rows[ y ][ x ] === '#' && !( x === goal.col && y === goal.row ) ) continue;
			seen.add( key );
			queue.push( [ x, y, distance + 1 ] );
		}
	}
	return null;
}

/** Exhaustive small maps catch detours, disconnection, thin routes and tie choices. */
test( 'AStar matches shortest distances and returns valid cardinal steps across 512 maps', () => {
	const { b8 } = loadEngine( [ 'math', 'astar' ] );
	const start = { col: 0, row: 0 };
	const goal = { col: 2, row: 2 };
	for ( let mask = 0; mask < 512; mask++ ) {
		const rows = Array.from( { length: 3 }, ( _, row ) => Array.from( { length: 3 }, ( _, col ) => mask & ( 1 << ( row * 3 + col ) ) ? '#' : '.' ) );
		const path = b8.AStar.pathfind( start, goal, ( col, row ) => {
			assert.ok( col >= 0 && col < 3 && row >= 0 && row < 3 );
			return rows[ row ][ col ] !== '#';
		}, 3, 3 );
		const distance = shortestDistance( rows, start, goal );
		if ( distance === null ) { assert.equal( path, null ); continue; }
		assert.equal( path.length, distance, `map mask ${mask}` );
		let previous = start;
		for ( const step of path ) {
			assert.equal( Math.abs( step.col - previous.col ) + Math.abs( step.row - previous.row ), 1 );
			if ( step.col !== goal.col || step.row !== goal.row ) assert.equal( rows[ step.row ][ step.col ], '.' );
			previous = step;
		}
		assert.deepEqual( plain( previous ), goal );
	}
} );

/** Endpoints can contain entities and therefore intentionally bypass walkability. */
test( 'AStar handles occupied endpoints, an existing arrival and one-cell-wide maps', () => {
	const { b8 } = loadEngine( [ 'math', 'astar' ] );
	assert.deepEqual( plain( b8.AStar.pathfind( { col: 0, row: 0 }, { col: 0, row: 0 }, () => false, 1, 1 ) ), [] );
	assert.deepEqual( plain( b8.AStar.pathfind( { col: 0, row: 0 }, { col: 0, row: 2 }, () => true, 1, 3 ) ), [ { col: 0, row: 1 }, { col: 0, row: 2 } ] );
	assert.deepEqual( plain( b8.AStar.pathfind( { col: 0, row: 0 }, { col: 1, row: 0 }, () => false, 2, 1 ) ), [ { col: 1, row: 0 } ] );
	assert.equal( b8.AStar.pathfind( { col: 0, row: 0 }, { col: 2, row: 0 }, () => false, 3, 1 ), null );
} );

/** Invalid API types must fail before invoking the walkability callback. */
test( 'AStar rejects fractional coordinates and invalid callback or dimensions', () => {
	const { b8 } = loadEngine( [ 'math', 'astar' ] );
	const start = { col: 0, row: 0 };
	const goal = { col: 2, row: 2 };
	assert.throws( () => b8.AStar.pathfind( { col: 0.5, row: 0 }, goal, () => true, 3, 3 ) );
	assert.throws( () => b8.AStar.pathfind( start, goal, null, 3, 3 ) );
	assert.throws( () => b8.AStar.pathfind( start, goal, () => true, 3.5, 3 ) );
} );

/** Movement counts expand into absolute positions; facing and pauses stay in place. */
test( 'path commands expand counts and preserve coordinates for facing and pause', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	assert.deepEqual( plain( b8.Path.parseCode( ' r2 u FL2 p ', -2, 4, 'L' ) ), [
		{ col: -1, row: 4, dir: 'R' }, { col: 0, row: 4, dir: 'R' },
		{ col: 0, row: 3, dir: 'U' }, { col: 0, row: 3, dir: 'FL' },
		{ col: 0, row: 3, dir: 'FL' }, { col: 0, row: 3, dir: 'L' }
	] );
	assert.deepEqual( plain( b8.Path.parseCode( 'R0P0FU0' ) ), [] );
	assert.equal( b8.Path.parseCode( 'R12' ).length, 12 );
} );

/** Clearly malformed commands must fail rather than produce partial movement. */
test( 'path parsing rejects invalid commands, facing instructions and argument types', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	for ( const code of [ 'X', '2R', 'F', 'FP', 'R-2', 'R1.5' ] ) assert.throws( () => b8.Path.parseCode( code ), code );
	assert.throws( () => b8.Path.parseCode( null ) );
	assert.throws( () => b8.Path.parseCode( 'R', 0, 0, 'X' ) );
	for ( const code of [ '', '   ', 'X', '2R', null ] ) assert.equal( b8.Path.validPathSyntax( code ), false );
	for ( const code of [ 'R2', 'U2R3DL4P2', 'FUR2FD2P3' ] ) assert.equal( b8.Path.validPathSyntax( code ), true );
} );

/** Syntax validation should reject incomplete facing instructions before parsing. */
test( 'path syntax validation rejects malformed facing commands', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	for ( const code of [ 'F', 'FP', 'F2' ] ) assert.equal( b8.Path.validPathSyntax( code ), false, code );
} );

/** Larger mazes exercise repeated detours and searches in both directions. */
test( 'AStar finds shortest routes through larger mazes in either direction', () => {
	const { b8 } = loadEngine( [ 'math', 'astar' ] );
	const rows = Array.from( { length: 15 }, ( _, row ) => Array.from( { length: 21 }, ( _, col ) => {
		// Alternating gaps force a route through several vertical barriers.
		return col % 4 === 2 && row !== ( col % 8 === 2 ? 13 : 1 ) ? '#' : '.';
	} ) );
	for ( const [ start, goal ] of [
		[ { col: 0, row: 0 }, { col: 20, row: 14 } ],
		[ { col: 20, row: 14 }, { col: 0, row: 0 } ]
	] ) {
		const before = JSON.stringify( { rows, start, goal } );
		const path = b8.AStar.pathfind( start, goal, ( col, row ) => rows[ row ][ col ] === '.', 21, 15 );
		assert.equal( path.length, shortestDistance( rows, start, goal ) );
		let previous = start;
		for ( const step of path ) {
			assert.equal( rows[ step.row ][ step.col ], '.' );
			assert.equal( Math.abs( previous.col - step.col ) + Math.abs( previous.row - step.row ), 1 );
			previous = step;
		}
		assert.deepEqual( plain( previous ), goal );
		assert.equal( JSON.stringify( { rows, start, goal } ), before );
	}
} );

/** Searches must use current obstacles without retaining visited nodes from earlier calls. */
test( 'AStar recalculates after routes are blocked and reopened', () => {
	const { b8 } = loadEngine( [ 'math', 'astar' ] );
	const rows = Array.from( { length: 5 }, () => Array( 7 ).fill( '.' ) );
	const start = { col: 0, row: 2 };
	const goal = { col: 6, row: 2 };
	for ( const gap of [ 2, 0, -1, 4, 2 ] ) {
		for ( let row = 0; row < 5; row++ ) rows[ row ][ 3 ] = row === gap ? '.' : '#';
		const path = b8.AStar.pathfind( start, goal, ( col, row ) => rows[ row ][ col ] === '.', 7, 5 );
		const distance = shortestDistance( rows, start, goal );
		assert.equal( path === null ? null : path.length, distance );
	}
} );

/** Out-of-grid endpoints should yield no route; integer validation alone is insufficient. */
test( 'AStar returns no route for endpoints outside the grid', () => {
	const { b8 } = loadEngine( [ 'math', 'astar' ] );
	for ( const [ start, goal ] of [
		[ { col: -1, row: 0 }, { col: 1, row: 0 } ],
		[ { col: 3, row: 0 }, { col: 1, row: 0 } ],
		[ { col: 0, row: -1 }, { col: 0, row: 1 } ],
		[ { col: 0, row: 3 }, { col: 0, row: 1 } ],
		[ { col: 0, row: 0 }, { col: 3, row: 0 } ],
		[ { col: -1, row: 0 }, { col: -1, row: 0 } ]
	] ) assert.equal( b8.AStar.pathfind( start, goal, () => true, 3, 3 ), null );
} );

/** Pauses should keep the latest orientation instead of reverting to initialDir. */
test( 'path pauses retain the latest movement and facing directions', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	const steps = plain( b8.Path.parseCode( 'R2P2FUPL P', 0, 0, 'D' ) );
	assert.deepEqual( steps.map( step => step.dir ), [ 'R', 'R', 'R', 'R', 'FU', 'U', 'L', 'L' ] );
	assert.deepEqual( steps.map( step => [ step.col, step.row ] ), [ [ 1, 0 ], [ 2, 0 ], [ 2, 0 ], [ 2, 0 ], [ 2, 0 ], [ 2, 0 ], [ 1, 0 ], [ 1, 0 ] ] );
} );

/** A zero repeat does not move, create steps, or change the initial pause position. */
test( 'zero-count path commands do not emit steps or alter position', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	assert.deepEqual( plain( b8.Path.parseCode( 'R0U0FL0P2', -3, 7, 'R' ) ), [
		{ col: -3, row: 7, dir: 'R' }, { col: -3, row: 7, dir: 'R' }
	] );
	assert.deepEqual( plain( b8.Path.parseCode( 'L2D2R2U2', 0, 0 ).at( -1 ) ), { col: 0, row: 0, dir: 'U' } );
} );

/** Normalization accepted by parsing should also be accepted by validation. */
test( 'path validation accepts the same case and whitespace normalization as parsing', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	for ( const code of [ 'r2', ' R2', '\tFu p2\n' ] ) {
		assert.ok( b8.Path.parseCode( code ).length > 0 );
		assert.equal( b8.Path.validPathSyntax( code ), true, code );
	}
} );

/** initialDir describes one cardinal direction, not an arbitrary substring of UDLR. */
test( 'path initial direction rejects empty and multiple-letter values', () => {
	const { b8 } = loadEngine( [ 'path' ] );
	for ( const direction of [ '', 'UD', 'DLR' ] ) assert.throws( () => b8.Path.parseCode( 'P', 0, 0, direction ) );
} );
