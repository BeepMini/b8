/** @file Check that every core module can register together without starting a game. */
import assert from 'node:assert/strict';
import { readdirSync } from 'node:fs';
import test from 'node:test';
import { loadEngine } from './helpers/engine.js';

/** Load all core files, including modules not yet exercised by focused tests. */
test( 'all core modules register their public interfaces without scheduling work', () => {
	const files = readdirSync( new URL( '../src/internal/', import.meta.url ) )
		.filter( name => name.endsWith( '.js' ) )
		.map( name => name.slice( 0, -3 ) );
	// Core and Utilities are already loaded by the helper; Hooks precedes dependants.
	const modules = [ 'public', 'public-async', 'hooks', ...files.filter(
		name => ![ 'core', 'utilities', 'hooks' ].includes( name )
	) ];
	const { b8, frames, intervals } = loadEngine( modules, { stubRenderer: false } );
	for ( const name of [ 'Actors', 'Animation', 'Async', 'Cart', 'Collision', 'Core',
		'ECS', 'Hooks', 'Image', 'Input', 'Intro', 'Inventory', 'Joystick', 'Math',
		'Menu', 'Music', 'Particles', 'Passcodes', 'Path', 'Random', 'Renderer',
		'Scene', 'Sfx', 'State', 'Textmode', 'TextRenderer', 'UI', 'Utilities', 'Vfx' ] ) {
		assert.ok( b8[ name ], `${name} should register` );
	}
	assert.equal( typeof b8.TextRendererFont, 'function' );
	assert.equal( typeof b8.init, 'function' );
	assert.equal( frames.size, 0 );
	assert.equal( intervals.size, 0 );
} );
