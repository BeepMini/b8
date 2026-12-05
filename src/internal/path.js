/**
 * @file Parse compact movement commands into tile-coordinate paths.
 */
( function( b8 ) {

	b8.Path = {};


	b8.Path.AnimationMode = {
		LOOP: 'loop',
		PINGPONG: 'pingpong',
		ONCE: 'once',
	};


	const movementMap = {
		U: { dx: 0, dy: -1 },
		D: { dx: 0, dy: 1 },
		L: { dx: -1, dy: 0 },
		R: { dx: 1, dy: 0 },
	};


	/**
	 * Parse a path code string into an array of steps.
	 *
	 * Commands:
	 * U - move up
	 * D - move down
	 * L - move left
	 * R - move right
	 * P - pause (stay in place)
	 * F + direction - face direction without moving (U/D/L/R)
	 *
	 * Each command can be followed by a number to indicate how many steps to take.
	 * If no number is provided, it defaults to 1. Zero counts do nothing.
	 * Pauses retain the latest movement or facing direction. Commands are
	 * case-insensitive and whitespace is ignored.
	 *
	 * Examples:
	 * "UUDDLRLR" - up 2, down 2, left 1, right 1, left 1, right 1
	 * "U2R3DL4P2" - up 2, right 3, down 1, left 4, pause 2
	 * "FUR2FD2P3" - face up, right 2, face down 2, pause 3
	 * "R5P" - right 5, pause 1
	 *
	 * @param {string} code - The path code string.
	 * @param {number} [startCol=0] - The starting column position.
	 * @param {number} [startRow=0] - The starting row position.
	 * @param {string} [initialDir='D'] - The initial facing direction ('U', 'D', 'L', 'R').
	 * @returns {Array} Array of steps with col, row, and dir properties.
	 */
	b8.Path.parseCode = function( code, startCol = 0, startRow = 0, initialDir = 'D' ) {

		b8.Utilities.checkString( 'code', code );
		b8.Utilities.checkNumber( 'startRow', startRow );
		b8.Utilities.checkNumber( 'startCol', startCol );
		b8.Utilities.checkString( 'initialDir', initialDir );
		if ( initialDir.length !== 1 || !'UDLR'.includes( initialDir ) ) {
			b8.Utilities.fatal( 'Path.parseCode: initialDir must be one of U, D, L, R' );
		}

		let col = startCol;
		let row = startRow;
		let currentDir = initialDir;
		const steps = [];

		const cleaned = _normalizeCode( code );
		let i = 0;

		while ( i < cleaned.length ) {

			const cmd = cleaned[ i ];

			// simple movement command
			if ( 'UDLR'.includes( cmd ) ) {

				i++;

				const { count, index } = _parseNumber( cleaned, i );
				i = index;

				for ( let n = 0; n < count; n++ ) {
					currentDir = cmd;
					col += movementMap[ cmd ].dx;
					row += movementMap[ cmd ].dy;
					_pushStep( steps, col, row, cmd );
				}

				continue;

			}

			// pause command
			// This duplicates the current position in the steps array.
			if ( cmd === 'P' ) {

				i++;
				const { count, index } = _parseNumber( cleaned, i );
				i = index;

				_pushStep( steps, col, row, currentDir, count );

				continue;

			}

			// facing command: F + U/D/L/R + optional number
			if ( cmd === 'F' ) {

				i++;
				const faceDir = cleaned[ i ];
				if ( !'UDLR'.includes( faceDir ) ) {
					b8.Utilities.fatal( 'F must be followed by U/D/L/R, got: ' + faceDir );
				}
				i++;

				const { count, index } = _parseNumber( cleaned, i );
				i = index;

				// A zero-count facing command must not change later pauses.
				if ( count > 0 ) currentDir = faceDir;
				_pushStep( steps, col, row, cmd + faceDir, count );

				continue;

			}

			b8.Utilities.fatal( `Invalid path command: ${cmd} in path code: ${code}` );

		}

		return steps;

	};


	/**
	 * Validates the syntax of a beepmini path string without expanding its steps.
	 * Uses the same case and whitespace normalization as parsing. Empty paths
	 * return false, although parsing them produces an empty step array.
	 *
	 * @param {string} path - The path string to validate.
	 * @returns {boolean} - True if the path syntax is valid, false otherwise.
	 */
	b8.Path.validPathSyntax = function( path ) {

		if ( typeof path !== 'string' ) return false;

		// Match complete commands, not merely a set of allowed characters.
		// At least one command is required; F always needs a cardinal direction.
		return /^(?:[UDLRP]\d*|F[UDLR]\d*)+$/.test( _normalizeCode( path ) );

	};


	/**
	 * Normalize path commands consistently for parsing and syntax validation.
	 * @param {string} code Path text already checked to be a string.
	 * @returns {string} Uppercase commands with whitespace removed.
	 */
	function _normalizeCode( code ) {

		return code.replace( /\s+/g, '' ).toUpperCase();

	}


	/**
	 * Parse a number from the cleaned string starting at index i.
	 * If no number is found, defaults to 1.
	 *
	 * @param {string} cleaned - The cleaned path code string.
	 * @param {number} i - The current index in the string.
	 * @returns {number} The parsed number or 1 if no number is found.
	 */
	function _parseNumber( cleaned, i ) {

		let numStr = '';

		while ( i < cleaned.length && /[0-9]/.test( cleaned[ i ] ) ) {
			numStr += cleaned[ i++ ];
		}

		return { count: numStr ? parseInt( numStr, 10 ) : 1, index: i };

	}


	/**
	 * Push steps into the steps array.
	 *
	 * @param {Array} steps - The array to store steps.
	 * @param {number} col - The x-coordinate of the step.
	 * @param {number} row - The y-coordinate of the step.
	 * @param {string|null} [dir=null] - The direction of the step.
	 * @param {number} [count=1] - The number of steps to push.
	 * @returns {void}
	 */
	function _pushStep( steps, col, row, dir = null, count = 1 ) {

		for ( let n = 0; n < count; n++ ) {
			steps.push(
				{
					col,
					row,
					dir: dir,
				}
			);
		}

	}

} )( b8 );
