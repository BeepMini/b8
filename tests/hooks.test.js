/** @file Hook names, priority, removal and reset contracts. */
import assert from 'node:assert/strict';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Exercise every registry operation with names inherited by ordinary objects. */
test( 'hooks support prototype-related names with ordered callbacks, removal and reset', () => {
	const { b8 } = loadEngine( [ 'hooks' ] );
	for ( const name of [ 'toString', 'constructor', '__proto__', 'hasOwnProperty' ] ) {
		const calls = [];
		const later = value => calls.push( value + 1 );
		const earlier = value => calls.push( value );
		assert.doesNotThrow( () => b8.Hooks.doAction( name, 3 ) );
		assert.equal( b8.Hooks.applyFilters( name, 3 ), 3 );
		b8.Hooks.removeAction( name, later );
		b8.Hooks.removeFilter( name, later );
		b8.Hooks.addAction( name, later, 20 );
		b8.Hooks.addAction( name, earlier, 5 );
		b8.Hooks.doAction( name, 3 );
		assert.deepEqual( calls, [ 3, 4 ] );
		b8.Hooks.removeAction( name, earlier );
		calls.length = 0;
		b8.Hooks.doAction( name, 5 );
		assert.deepEqual( calls, [ 6 ] );
		const double = value => value * 2;
		b8.Hooks.addFilter( name, value => value + 1, 20 );
		b8.Hooks.addFilter( name, double, 5 );
		assert.equal( b8.Hooks.applyFilters( name, 3 ), 7 );
		b8.Hooks.removeFilter( name, double );
		assert.equal( b8.Hooks.applyFilters( name, 3 ), 4 );
		b8.Hooks.reset();
		calls.length = 0;
		b8.Hooks.doAction( name, 3 );
		assert.deepEqual( calls, [] );
		assert.equal( b8.Hooks.applyFilters( name, 3 ), 3 );
	}
} );
