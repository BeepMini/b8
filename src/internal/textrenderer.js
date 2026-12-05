/**
 * @file Lay out and draw text, boxes, fonts, and sprite characters on the offscreen canvas.
 */
( function( b8 ) {

	b8.TextRenderer = {};

	/**
	 * An array of character codes for each character in the chars string.
	 * This is used to look up the index of a character in the chars string.
	 *
	 * @type {number[]}
	 */
	const charMap = [];


	/**
	 * Built-in box style presets.
	 *
	 * Each style defines border tiles and whether the interior should be filled.
	 *
	 * @type {Object<string, Object>}
	 */
	const BOX_STYLES_ = {
		plain: {
			fill: true,
			borders: false,
			borderChar: null,
		},
		border: {
			fill: true,
			borderChar: b8.CONFIG.BORDER_CHAR,
		},
		round: {
			invertBorder: true,
			fill: true,
			borders: {
				NW: 18,
				NE: 19,
				SW: 36,
				SE: 37,
				V: 1,
				H: 1,
			},
		},
	};

	// b8.TextRendererFont for each font, keyed by font name. The default font is called "default".
	b8.TextRenderer.fonts_ = {};

	// Current font. This is never null after initialization. This is a reference
	// to a b8.TextRendererFont object. For a font to be set as current, it must have a
	// character width and height that are INTEGER MULTIPLES of b8.CONFIG.CHR_WIDTH and
	// b8.CONFIG.CHR_HEIGHT, respectively, to ensure the row/column system continues to work.
	b8.TextRenderer.curFont_ = null;

	// Current tiles. This is a reference to a b8.TextRendererFont object.
	b8.TextRenderer.curTiles_ = null;

	// Current visual effects font. This is a reference to a b8.TextRendererFont object.
	b8.TextRenderer.curVfx_ = null;


	/**
	 * Prepares the charMap array.
	 *
	 * This is a list of character codes for each character in the chars string.
	 * This is used to look up the index of a character in the chars string.
	 *
	 * @returns {void}
	 */
	b8.TextRenderer.prepareCharMap = function() {

		let charString = [ ...b8.CONFIG.CHRS ];

		for ( let i = 0; i < charString.length; i++ ) {
			charMap.push( charString[ i ].charCodeAt( 0 ) );
		}

	};


	/**
	 * Initializes the b8.TextRenderer with the default font.
	 *
	 * @returns {Promise<void>}
	 */
	b8.TextRenderer.initAsync = async function() {

		b8.Utilities.log( "b8.TextRenderer init." );

		// Prepare the text font.
		b8.TextRenderer.curFont_ = await b8.TextRenderer.loadFontAsync( "default-thin", b8.CONFIG.FONT_DEFAULT, 0.5, 1 );

		// Prepare the tiles font.
		b8.TextRenderer.curTiles_ = await b8.TextRenderer.loadFontAsync( "tiles", b8.CONFIG.FONT_TILES );

		// Prepare the actors/ player characters.
		b8.TextRenderer.curActors_ = await b8.TextRenderer.loadFontAsync( "actors", b8.CONFIG.FONT_ACTORS );

		// Prepare the visual effects font.
		b8.TextRenderer.curVfx_ = await b8.TextRenderer.loadFontAsync( "vfx", b8.CONFIG.FONT_VFX );

		// Prepare the charMap array.
		b8.TextRenderer.prepareCharMap();

	};


	/**
	 * Loads a new font asynchronously.
	 *
	 * @param {string} fontName - The name of the font.
	 * @param {string} fontImageFile - The URL of the image file for the font.
	 * @param {number} [tileSizeWidthMultiplier=1] - The tile size width multiplier for the font.
	 * @param {number} [tileSizeHeightMultiplier=1] - The tile size height multiplier for the font.
	 * @param {Object} [options={}] - Options passed to TextRendererFont.
	 * @returns {Promise<void>}
	 */
	b8.TextRenderer.loadFontAsync = async function( fontName, fontImageFile, tileSizeWidthMultiplier = 1, tileSizeHeightMultiplier = 1, options = {} ) {

		b8.Utilities.checkString( "fontName", fontName );
		b8.Utilities.checkString( "fontImageFile", fontImageFile );

		const font = new b8.TextRendererFont( fontName, fontImageFile, tileSizeWidthMultiplier, tileSizeHeightMultiplier, options );
		await font.initAsync();

		b8.TextRenderer.fonts_[ fontName ] = font;

		return font;

	};


	/**
	 * Sets the current font.
	 *
	 * @param {string} fontName - The name of the font to set.
	 * @returns {void}
	 * @throws {Error} If the font is not found or its dimensions are not compatible.
	 */
	b8.TextRenderer.setFont = function( fontName ) {

		const font = b8.TextRenderer.getFontByName( fontName );

		if ( font ) {
			b8.TextRenderer.curFont_ = font;
		}

	};


	/**
	 * Get the current font.
	 *
	 * @returns {b8.TextRendererFont} The current font.
	 */
	b8.TextRenderer.getFont = function() {

		return b8.TextRenderer.curFont_;

	};


	/**
	 * Sets the current tiles font.
	 *
	 * @param {string} fontName - The name of the font to set.
	 * @returns {void}
	 */
	b8.TextRenderer.setTileFont = function( fontName ) {

		const font = b8.TextRenderer.getFontByName( fontName );

		if ( font ) {
			b8.TextRenderer.curTiles_ = font;
		}

	};


	/**
	 * Gets a font by name.
	 *
	 * @param {string} fontName - The name of the font to get.
	 * @returns {b8.TextRendererFont} The font.
	 */
	b8.TextRenderer.getFontByName = function( fontName ) {

		b8.Utilities.checkString( "fontName", fontName );
		const font = b8.TextRenderer.fonts_[ fontName ];

		if ( !font ) {
			b8.Utilities.fatal( `setFont(): font not found: ${fontName}` );
			return;
		}

		return font;

	};


	/**
	 * Prints text at the current cursor position.
	 *
	 * @param {string} text - The text to print.
	 * @param {b8.TextRendererFont} [font=null] - The font to use for printing.
	 * @param {number} [maxWidth=-1] - The maximum width to wrap text at.
	 * @returns {void}
	 */
	b8.TextRenderer.print = function( text, font = null, maxWidth = -1 ) {

		b8.TextRenderer.printFont_ = font || b8.TextRenderer.curFont_;

		// Property validation.
		b8.Utilities.checkString( "text", text );
		b8.Utilities.checkNumber( "maxWidth", maxWidth );
		if ( font !== null ) b8.Utilities.checkObject( "font", font );

		// Wrap text to specified width.
		text = b8.TextRenderer.wrapText( text, maxWidth, font );

		// Store the start location.
		let col = b8.Core.drawState.cursorCol;
		let row = b8.Core.drawState.cursorRow;

		// Store a backup of foreground/background colors and fonts.
		b8.TextRenderer.origFgColor_ = b8.Core.drawState.fgColor;
		b8.TextRenderer.origBgColor_ = b8.Core.drawState.bgColor;
		b8.TextRenderer.origFont_ = b8.TextRenderer.printFont_;

		const colInc = b8.TextRenderer.printFont_.getCharColCount();
		const rowInc = b8.TextRenderer.printFont_.getCharRowCount();

		const initialCol = col;

		for ( let i = 0; i < text.length; i++ ) {

			i = processEscapeSeq_( text, i );
			const ch = text.charCodeAt( i );

			// New line character so set a new line and reset the column.
			if ( ch === 10 ) {

				col = initialCol;
				row += rowInc;

			} else {

				// Get index for the character from charMap.
				const chIndex = charMap.indexOf( ch );

				if ( chIndex >= 0 ) {

					put_(
						chIndex,
						col, row,
						b8.Core.drawState.fgColor, b8.Core.drawState.bgColor,
						b8.TextRenderer.printFont_
					);
					col += colInc;

				}

			}

		}

		// Reset properties.
		b8.Core.drawState.cursorCol = col;
		b8.Core.drawState.cursorRow = row;
		b8.Core.drawState.fgColor = b8.TextRenderer.origFgColor_;
		b8.Core.drawState.bgColor = b8.TextRenderer.origBgColor_;

		b8.Renderer.markDirty();

	};


	/**
	 * Prints text character by character, as in a typewriter.
	 *
	 * @param {string} text - The text to print.
	 * @param {number} [maxWidth=-1] - The width to wrap text at.
	 * @param {number} [delay=0.05] - The delay between characters in seconds.
	 * @param {b8.TextRendererFont} [font=null] - The font to use.
	 * @returns {Promise<void>} Resolves after the text is printed.
	 */
	b8.TextRenderer.printTypewriter = async function( text, maxWidth = -1, delay = 0.05, font = null ) {

		b8.Utilities.checkString( "text", text );
		b8.Utilities.checkNumber( "maxWidth", maxWidth );
		b8.Utilities.checkNumber( "delay", delay );

		const startCol = b8.col();
		const startRow = b8.row();

		text = b8.TextRenderer.wrapText( text, maxWidth );

		for ( let i = 0; i <= text.length; i++ ) {

			// If this is the start of an escape sequence, skip to the end of it.
			if (
				b8.CONFIG.PRINT_ESCAPE_START &&
				text.substring( i, i + b8.CONFIG.PRINT_ESCAPE_START.length ) === b8.CONFIG.PRINT_ESCAPE_START
			) {

				const endPos = text.indexOf( b8.CONFIG.PRINT_ESCAPE_END, i + b8.CONFIG.PRINT_ESCAPE_START.length );

				if ( endPos >= 0 ) {
					i = endPos + b8.CONFIG.PRINT_ESCAPE_END.length;
				}

			}

			const c = text.charCodeAt( i );
			b8.Core.setCursorLocation( startCol, startRow );
			b8.TextRenderer.print( text.substring( 0, i ), font );

			if ( c !== 32 ) {
				await b8.Async.wait( delay );
			}

		}

	};


	/**
	 * Prints text centered within a given width.
	 *
	 * @param {string} text - The text to print.
	 * @param {number} width - The width to center the text within.
	 * @param {b8.TextRendererFont} [font=null] - The font to use.
	 * @returns {void}
	 */
	b8.TextRenderer.printCentered = function( text, width, font = null ) {

		b8.TextRenderer.printFont_ = font || b8.TextRenderer.curFont_;

		b8.Utilities.checkString( "text", text );
		b8.Utilities.checkNumber( "width", width );

		if ( !text ) {
			return;
		}

		const col = b8.Core.drawState.cursorCol;
		const rowInc = b8.TextRenderer.printFont_.getCharRowCount();

		// Split the text into lines.
		text = text.split( "\n" );

		// Remove last item from text if it is empty.
		if ( text[ text.length - 1 ] === "" ) text.pop();

		// Loop through each line of text.
		for ( let i = 0; i < text.length; i++ ) {

			const textWidth = b8.TextRenderer.measure( text[ i ] ).cols;
			const tempCol = col + ( width - textWidth ) / 2;

			b8.Core.drawState.cursorCol = tempCol;
			b8.TextRenderer.print( text[ i ], font, width );

			b8.Core.drawState.cursorRow += rowInc;

		}

		// Reset cursor position.
		b8.Core.drawState.cursorCol = col;

	};


	/**
	 * Prints text right-aligned within a given width.
	 *
	 * @param {string} text - The text to print.
	 * @param {number} width - The width to right-align the text within.
	 * @param {b8.TextRendererFont} [font=null] - The font to use.
	 * @returns {void}
	 */
	b8.TextRenderer.printRight = function( text, width, font = null ) {

		b8.TextRenderer.printFont_ = font || b8.TextRenderer.curFont_;

		b8.Utilities.checkString( "text", text );
		b8.Utilities.checkNumber( "width", width );

		if ( !text ) {
			return;
		}

		const col = b8.Core.drawState.cursorCol;
		const rowInc = b8.TextRenderer.printFont_.getCharRowCount();

		text = b8.TextRenderer.wrapText( text, width );

		// Split the text into lines.
		text = text.split( "\n" );

		// Remove last item from text if it is empty.
		if ( text[ text.length - 1 ] === "" ) text.pop();

		// Loop through each line of text.
		for ( let i = 0; i < text.length; i++ ) {

			let textWidth = b8.TextRenderer.measure( text[ i ] ).cols;
			const tempCol = col + width - textWidth;

			b8.Core.drawState.cursorCol = tempCol;
			b8.TextRenderer.print( text[ i ], font, width );

			b8.Core.drawState.cursorRow += rowInc;

		}

		// Reset cursor position.
		b8.Core.drawState.cursorCol = col;

	};


	/**
	 * Prints a character a specified number of times.
	 *
	 * @param {number} ch - The character to print.
	 * @param {number} n - The number of times to print the character.
	 * @param {b8.TextRendererFont} [font=null] - The font to use.
	 * @returns {void}
	 */
	b8.TextRenderer.printChar = function( ch, n, font = null ) {

		if ( n === undefined || isNaN( n ) ) {
			n = 1;
		}

		b8.Utilities.checkNumber( "ch", ch );
		b8.Utilities.checkNumber( "n", n );

		// Check cursorCol and cursorRow are within bounds.
		if (
			b8.Core.drawState.cursorCol < 0 ||
			b8.Core.drawState.cursorRow < 0 ||
			b8.Core.drawState.cursorCol >= b8.CONFIG.SCREEN_COLS ||
			b8.Core.drawState.cursorRow >= b8.CONFIG.SCREEN_ROWS
		) {
			// No need for an error. Just end silently.
			return;
		}

		while ( n-- > 0 ) {

			put_(
				ch,
				b8.Core.drawState.cursorCol,
				b8.Core.drawState.cursorRow,
				b8.Core.drawState.fgColor,
				b8.Core.drawState.bgColor,
				font
			);

			b8.Core.drawState.cursorCol++;

		}

		b8.Renderer.markDirty();

	};


	/**
	 * Prints a character as a "sprite" at a raw x, y position.
	 *
	 * @param {number} ch - The character to print.
	 * @param {number} x - The x-coordinate.
	 * @param {number} y - The y-coordinate.
	 * @param {b8.TextRendererFont} [font=null] - The font to use.
	 * @param {number} [direction=0] - The direction to face (0=up, 1=right, 2=down, 3=left).
	 * @returns {void}
	 */
	b8.TextRenderer.spr = function( ch, x, y, font = null, direction = 0 ) {

		b8.Utilities.checkNumber( "ch", ch );
		b8.Utilities.checkNumber( "x", x );
		b8.Utilities.checkNumber( "y", y );
		b8.Utilities.checkInt( "direction", direction );
		if ( font !== null ) b8.Utilities.checkObject( "font", font );

		putxy_(
			ch,
			x,
			y,
			b8.Core.drawState.fgColor,
			b8.Core.drawState.bgColor,
			font,
			direction
		);

	};


	/**
	 * Rotates a tile about its centre using the canvas's native image renderer.
	 * Reuses sprite drawing so palette colours and transparent backgrounds work.
	 *
	 * @param {number} ch - The tile character code.
	 * @param {number} x - The unrotated left edge in pixels.
	 * @param {number} y - The unrotated top edge in pixels.
	 * @param {number} degrees - Clockwise rotation in degrees.
	 * @returns {void}
	 */
	b8.TextRenderer.sprRotated = function( ch, x, y, degrees ) {

		const font = b8.TextRenderer.curTiles_;
		const width = font.getCharWidth();
		const height = font.getCharHeight();
		const ctx = b8.Core.offCtx;

		// Preserve the normal sprite path for full turns and avoid extra transforms.
		if ( degrees % 360 === 0 ) {
			b8.TextRenderer.spr( ch, x, y );
			return;
		}

		ctx.save();
		try {
			ctx.imageSmoothingEnabled = false;
			ctx.translate( Math.round( x ) + width / 2, Math.round( y ) + height / 2 );
			ctx.rotate( ( degrees % 360 ) * Math.PI / 180 );

			// Move the tile back around the pivot; putxy_ rounds its coordinates,
			// so use a translation to preserve half-pixel centres for odd tile sizes.
			ctx.translate( -width / 2, -height / 2 );
			b8.TextRenderer.spr( ch, 0, 0 );
		} finally {
			// Restore even if drawing fails, so later sprites are never rotated.
			ctx.restore();
		}

	};


	/**
	 * Draws text at the given pixel coordinates, with no cursor movement.
	 *
	 * @param {number} x - The x-coordinate.
	 * @param {number} y - The y-coordinate.
	 * @param {string} text - The text to draw.
	 * @param {string} [fontName] - The name of the font to use.
	 * @returns {void}
	 */
	b8.TextRenderer.drawText = function( x, y, text, fontName ) {

		b8.Utilities.checkNumber( "x", x );
		b8.Utilities.checkNumber( "y", y );
		b8.Utilities.checkString( "text", text );

		if ( fontName ) {
			b8.Utilities.checkString( "fontName", fontName );
		}

		const x0 = x;
		const font = fontName ? ( b8.TextRenderer.fonts_[ fontName ] || b8.TextRenderer.curFont_ ) : b8.TextRenderer.curFont_;

		if ( !font ) {
			b8.Utilities.warn( `Requested font '${fontName}' not found: not drawing text.` );
			return;
		}

		for ( let i = 0; i < text.length; i++ ) {
			const ch = text.charCodeAt( i );

			if ( ch === 10 ) {

				x = x0;
				y += font.getCharHeight();

			} else {

				// Font images follow CHRS order, not Unicode character codes.
				// Match print(): skip unsupported characters without advancing.
				const chIndex = charMap.indexOf( ch );
				if ( chIndex < 0 ) {
					continue;
				}

				putxy_(
					chIndex,
					x, y,
					b8.Core.drawState.fgColor,
					b8.Core.drawState.bgColor,
					font
				);

				x += font.getCharWidth();

			}

		}

	};


	/**
	 * Measures the dimensions of the text.
	 *
	 * @param {string} text - The text to measure.
	 * @param {b8.TextRendererFont} [font=null] - The font to use for measurement.
	 * @returns {{cols: number, rows: number}} The dimensions of the text.
	 */
	b8.TextRenderer.measure = function( text, font = null ) {

		b8.Utilities.checkString( "text", text );

		font = font || b8.TextRenderer.curFont_;

		if ( "" === text ) {
			return { cols: 0, rows: 0 }; // Special case
		}

		let rows = 1;
		let thisLineWidth = 0;
		let cols = 0;

		for ( let i = 0; i < text.length; i++ ) {
			i = processEscapeSeq_( text, i, true );
			const ch = text.charCodeAt( i );

			if ( ch === 10 ) {
				rows++;
				thisLineWidth = 0;
			} else {
				++thisLineWidth;
				cols = Math.max( cols, thisLineWidth );
			}
		}

		// Adjust the size of the cols and rows based on the size of the font.
		cols = cols * font.getCharColCount();
		rows = rows * font.getCharRowCount();

		return { cols, rows };

	};


	/**
	 * Prints a rectangle of a specified character.
	 *
	 * @param {number} width - The width of the rectangle.
	 * @param {number} height - The height of the rectangle.
	 * @param {number} ch - The character to fill the rectangle with.
	 * @returns {void}
	 */
	b8.TextRenderer.printRect = function( width, height, ch ) {

		b8.Utilities.checkNumber( "width", width );
		b8.Utilities.checkNumber( "height", height );
		b8.Utilities.checkNumber( "ch", ch );

		const startCol = b8.Core.drawState.cursorCol;
		const startRow = b8.Core.drawState.cursorRow;

		for ( let i = 0; i < height; i++ ) {
			b8.Core.drawState.cursorCol = startCol;
			b8.Core.drawState.cursorRow = startRow + i;
			b8.TextRenderer.printChar( ch, width );
		}

		b8.Core.drawState.cursorCol = startCol;
		b8.Core.drawState.cursorRow = startRow;

	};


	/**
	 * Prints a box with borders.
	 *
	 * @param {number} width - The width of the box.
	 * @param {number} height - The height of the box.
	 * @param {boolean} [fill=true] - Whether to fill the box.
	 * @param {number|Object} [borderChar=b8.CONFIG.BORDER_CHAR] - Top-left index of a 3x3 border set, or a drawBox border object.
	 * @returns {void}
	 */
	b8.TextRenderer.printBox = function( width, height, fill = true, borderChar = b8.CONFIG.BORDER_CHAR ) {

		b8.Utilities.checkNumber( "width", width );
		b8.Utilities.checkNumber( "height", height );
		b8.Utilities.checkBoolean( "fill", fill );
		// Custom objects already describe the individual corners and edges.
		const borders = resolveBorders_( borderChar );

		b8.TextRenderer.drawBox( width, height, fill, borders );

	};


	/**
	 * Draws a box with borders.
	 *
	 * @param {number} width - The width of the box.
	 * @param {number} height - The height of the box.
	 * @param {boolean} [fill=true] - Whether to fill the box.
	 * @param {Object} [borders={}] - The borders to use.
	 * @param {number} [borders.NW] - The top-left corner character.
	 * @param {number} [borders.NE] - The top-right corner character.
	 * @param {number} [borders.SW] - The bottom-left corner character.
	 * @param {number} [borders.SE] - The bottom-right corner character.
	 * @param {number} [borders.V] - The vertical border character.
	 * @param {number} [borders.H] - The horizontal border character.
	 * @param {number|null} [borders.N] - Top edge character; null or omitted falls back to H.
	 * @param {number|null} [borders.S] - Bottom edge character; null or omitted falls back to H.
	 * @param {number|null} [borders.E] - Right edge character; null or omitted falls back to V.
	 * @param {number|null} [borders.W] - Left edge character; null or omitted falls back to V.
	 * @param {number} [fillChar=0] - Character used inside a filled box.
	 * @param {Object} [options={}] - Independent colour inversion settings.
	 * @param {boolean} [options.invertBorder=false] - Swap border foreground and background.
	 * @param {boolean} [options.invertFill=false] - Swap fill foreground and background.
	 * @returns {void}
	 */
	b8.TextRenderer.drawBox = function(
		width,
		height,
		fill = true,
		borders = {},
		fillChar = 0,
		options = {}
	) {

		const startCol = b8.Core.drawState.cursorCol;
		const startRow = b8.Core.drawState.cursorRow;

		const oldFg = b8.Core.drawState.fgColor;
		const oldBg = b8.Core.drawState.bgColor;

		const borderFg = options.invertBorder ? oldBg : oldFg;
		const borderBg = options.invertBorder ? oldFg : oldBg;
		const fillFg = options.invertFill ? oldBg : oldFg;
		const fillBg = options.invertFill ? oldFg : oldBg;

		// Resolve each edge once. Zero is a valid character, so only null or
		// undefined should fall back to the shared horizontal/vertical tiles.
		const north = borders.N ?? borders.H;
		const south = borders.S ?? borders.H;
		const east = borders.E ?? borders.V;
		const west = borders.W ?? borders.V;

		for ( let i = 0; i < height; i++ ) {
			b8.Core.drawState.cursorCol = startCol;
			b8.Core.drawState.cursorRow = startRow + i;

			if ( i === 0 ) {
				b8.color( borderFg, borderBg );
				b8.TextRenderer.printChar( borders.NW );
				b8.TextRenderer.printChar( north, width - 2 );
				b8.TextRenderer.printChar( borders.NE );
			} else if ( i === height - 1 ) {
				b8.color( borderFg, borderBg );
				b8.TextRenderer.printChar( borders.SW );
				b8.TextRenderer.printChar( south, width - 2 );
				b8.TextRenderer.printChar( borders.SE );
			} else {
				b8.color( borderFg, borderBg );
				b8.TextRenderer.printChar( west );

				if ( fill && width > 2 ) {
					b8.color( fillFg, fillBg );
					b8.TextRenderer.printChar( fillChar, width - 2 );
				} else {
					b8.Core.drawState.cursorCol += width - 2;
				}

				b8.color( borderFg, borderBg );
				b8.TextRenderer.printChar( east );
			}
		}

		b8.color( oldFg, oldBg );
		b8.Core.drawState.cursorCol = startCol;
		b8.Core.drawState.cursorRow = startRow;

	}


	/**
	 * Draws a box using a named style preset or explicit border definition.
	 *
	 * @param {number} width The width of the box.
	 * @param {number} height The height of the box.
	 * @param {Object} [options={}] Rendering options.
	 * @param {string} [options.style="plain"] Named style preset.
	 * @param {boolean} [options.fill] Whether to fill the box interior.
	 * @param {number|Object|false} [options.borders] Border set index, explicit border tiles, or false to omit borders.
	 * @returns {void}
	 */
	b8.TextRenderer.printStyledBox = function( width, height, options = {} ) {

		const style = resolveBoxStyle_( options.style || "plain" );

		const fill = options.fill ?? style.fill;
		const fillChar = options.fillChar ?? style.fillChar;
		const borders = options.borders ?? style.borders;

		const invertBorder = options.invertBorder ?? style.invertBorder;
		const invertFill = options.invertFill ?? style.invertFill;

		// Zero is a valid 3x3 border seed; only false or missing means no border.
		if ( borders === false || borders == null ) {
			b8.TextRenderer.printRect( width, height, fillChar );
			return;
		}

		b8.TextRenderer.drawBox(
			width,
			height,
			fill,
			resolveBorders_( borders ),
			fillChar,
			{
				invertBorder,
				invertFill,
			}
		);

	};


	/**
	 * Wraps text to a given width.
	 *
	 * @param {string} text - The text to wrap.
	 * @param {number} maxWidth - The width to wrap the text to.
	 * @param {b8.TextRendererFont|null} [font=null] - Font instance; null uses the current font.
	 * @returns {string} The wrapped text.
	 */
	b8.TextRenderer.wrapText = function( text, maxWidth, font = null ) {

		font = font || b8.TextRenderer.curFont_;

		// If 0 or less then don't wrap.
		if ( maxWidth <= 0 ) return text;

		// Split the text into lines.
		const lines = text.split( "\n" );

		// New list of lines.
		const wrappedLines = [];

		for ( const line of lines ) {

			const words = line.split( " " );
			let wrappedLine = "";

			for ( const word of words ) {

				const lineWidth = b8.TextRenderer.measure( ( wrappedLine + word ).trim() ).cols;

				// Is the line with the new word longer than the line width?
				if ( lineWidth > maxWidth ) {
					wrappedLines.push( wrappedLine.trim() );
					wrappedLine = "";
				}

				// Add a space between words.
				wrappedLine += word + " ";

			}

			wrappedLines.push( wrappedLine.trim() );

		}

		return wrappedLines.join( "\n" );

	};


	/**
	 * Puts a character at the specified row and column.
	 *
	 * @param {number} ch - The character to put.
	 * @param {number} col - The column.
	 * @param {number} row - The row.
	 * @param {number} fgColor - The foreground color.
	 * @param {number} bgColor - The background color.
	 * @returns {void}
	 */
	const put_ = function( ch, col, row, fgColor, bgColor, font = null, direction = 0 ) {

		// Calculate x and y row and column to place character.
		const x = Math.round( col * b8.CONFIG.CHR_WIDTH );
		const y = Math.round( row * b8.CONFIG.CHR_HEIGHT );

		putxy_( ch, x, y, fgColor, bgColor, font, direction );

	}


	/**
	 * Puts a character at the specified x and y coordinates.
	 *
	 * @param {number} ch - The character to put.
	 * @param {number} x - The x-coordinate.
	 * @param {number} y - The y-coordinate.
	 * @param {number} fgColor - The foreground color.
	 * @param {number} bgColor - The background color.
	 * @param {b8.TextRendererFont} [font=null] - The font to use.
	 * @returns {void}
	 */
	const putxy_ = function( ch, x, y, fgColor, bgColor, font = null, direction = 0 ) {

		font = font || b8.TextRenderer.curTiles_;

		const colCount = font.getColCount();
		const chrW = font.getCharWidth();
		const chrH = font.getCharHeight();
		const fontRow = Math.floor( ch / colCount );
		const fontCol = ch % colCount;

		// Round so assets are always drawn on whole pixels.
		x = Math.round( x );
		y = Math.round( y );

		// Draw the background.
		// If bgColor is -1 then don't draw the background.
		// Or make the background transparent.
		if ( !font.multicolor_ && bgColor >= 0 ) {
			b8.Core.offCtx.fillStyle = b8.Core.getColorHex( bgColor );
			b8.Core.offCtx.fillRect( x, y, chrW, chrH );
		}

		// Foreground and background are the same so don't draw anything else.
		if ( !font.multicolor_ && b8.CONFIG.SCREEN_COLORS === 1 && bgColor === fgColor ) {
			return;
		}

		if ( direction > 0 ) b8.Core.offCtx.save();
		try {
			// Flip tiles using a temporary canvas transform.
			if ( direction > 0 ) {

				// Determine whether to flip horizontally or vertically
				const flipH = ( direction & 1 ) !== 0; // Check if bit 1 is set (horizontal flip)
				const flipV = ( direction & 2 ) !== 0; // Check if bit 2 is set (vertical flip)

				// Adjust the origin based on flip direction
				const translateX = flipH ? chrW : 0;
				const translateY = flipV ? chrH : 0;
				b8.Core.offCtx.translate( x + translateX, y + translateY );

				// Apply scaling to flip the image
				const scaleX = flipH ? -1 : 1;
				const scaleY = flipV ? -1 : 1;
				b8.Core.offCtx.scale( scaleX, scaleY );

				// Reset x and y to 0 because the translate operation adjusts the positioning
				x = 0;
				y = 0;

			}

			// Multicolour fonts have one image and ignore the drawing colours.
			const color = font.multicolor_ ? 0 : b8.Utilities.clamp( fgColor, 0, b8.CONFIG.COLORS.length - 1 );
			const img = font.getImageForColor( color );

			b8.Core.offCtx.drawImage(
				img,
				fontCol * chrW,
				fontRow * chrH,
				chrW, chrH,
				x, y,
				chrW, chrH
			);
		} finally {
			// Balance the sprite save even if image lookup or drawing fails; an
			// enclosing viewport must restore its own state, not this sprite's.
			if ( direction > 0 ) b8.Core.offCtx.restore();
		}

		b8.Renderer.markDirty();

	}


	/**
	 * Tries to run an escape sequence that starts at text[pos].
	 * Returns the position after the escape sequence ends.
	 * If pretend is true, then this will only parse but not run it.
	 *
	 * @param {string} text - The text containing the escape sequence.
	 * @param {number} startPos - The start position of the escape sequence.
	 * @param {boolean} [pretend=false] - Whether to only parse but not run the sequence.
	 * @returns {number} The position after the escape sequence ends.
	 */
	const processEscapeSeq_ = function( text, startPos, pretend = false ) {

		// Shorthand.
		const startSeq = b8.CONFIG.PRINT_ESCAPE_START;
		const endSeq = b8.CONFIG.PRINT_ESCAPE_END;

		// If no escape sequences are configured in b8.CONFIG, stop.
		if ( !startSeq || !endSeq ) {
			return startPos;
		}

		// Check that the start sequence is there.
		if ( text.substring( startPos, startPos + startSeq.length ) != startSeq ) {
			return startPos;
		}

		// Where does it end?
		const endPos = text.indexOf( endSeq, startPos + startSeq.length );

		if ( !pretend ) {
			// Get the contents of the sequence.
			const command = text.substring( startPos + startSeq.length, endPos );
			runEscapeCommand_( command );
		}

		return endPos + endSeq.length;

	}


	/**
	 * Runs an escape command.
	 *
	 * @param {string} command - The command to run.
	 * @returns {void}
	 */
	const runEscapeCommand_ = function( command ) {

		// If it contains commas, it's a compound command.
		if ( command.indexOf( ',' ) > 0 ) {
			const parts = command.split( ',' );
			for ( const part of parts ) runEscapeCommand_( part );
			return;
		}

		command = command.trim();

		if ( command === "" ) {
			return;
		}

		// The first character is the command's verb. The rest is the argument.
		const verb = command[ 0 ].toLowerCase();
		const arg = command.substring( 1 );

		// If the argument is not a number then the result will be NaN and
		// the default will be used.
		const argNum = 1 * arg;

		switch ( verb ) {
			// Set foreground color.
			case "f":
			case "c":
				b8.Core.drawState.fgColor = arg !== "" ? argNum : b8.TextRenderer.origFgColor_;
				break;

			// Set background color.
			case "b":
				b8.Core.drawState.bgColor = arg !== "" ? argNum : b8.TextRenderer.origBgColor_;
				break;

			// Change font.
			case "t":
				b8.TextRenderer.printFont_ = b8.TextRenderer.getFontByName( arg );
				break;

			// Reset state.
			case "z":
				b8.Core.drawState.fgColor = b8.TextRenderer.origFgColor_;
				b8.Core.drawState.bgColor = b8.TextRenderer.origBgColor_;
				// Use original font if available, otherwise default.
				b8.TextRenderer.printFont_ = b8.TextRenderer.origFont_ || b8.TextRenderer.fonts_[ "default" ];
				break;

			default:
				b8.Utilities.warn( "Unknown b8 print escape command: " + command );
		}

	}


	/**
	 * Regenerates the colors for all fonts.
	 *
	 * @returns {void}
	 */
	b8.TextRenderer.regenColors = function() {

		// Tell all the fonts to regenerate their glyph images.
		Object.values( b8.TextRenderer.fonts_ ).forEach( f => f.regenColors() );

	};


	/**
	 * Resolve a border index or custom object through the same validation path.
	 * Objects retain N/S/E/W overrides and H/V fallbacks handled by drawBox.
	 *
	 * @param {number|Object} border Border set index or explicit character definition.
	 * @returns {Object} Border characters for drawBox.
	 */
	function resolveBorders_( border ) {
		if ( typeof border === 'number' ) {
			b8.Utilities.checkInt( 'border', border );
			return fromBorderChar_( border );
		}
		b8.Utilities.checkObject( 'border', border );
		b8.Utilities.assert( !Array.isArray( border ), 'Border definitions must be objects, not arrays.' );
		return border;
	}


	/**
	 * Builds a border definition from the top-left tile of a 3x3 box set.
	 *
	 * Layout:
	 * NW H NE
	 * V  . .
	 * SW . SE
	 *
	 * @param {number} borderChar The top-left tile index.
	 * @returns {{NW:number,NE:number,SW:number,SE:number,V:number,H:number}}
	 */
	function fromBorderChar_( borderChar ) {

		const colCount = b8.TextRenderer.curTiles_.getColCount();

		return {
			NW: borderChar,
			NE: borderChar + 2,
			SW: borderChar + colCount + colCount,
			SE: borderChar + colCount + colCount + 2,
			V: borderChar + colCount,
			H: borderChar + 1,
		};

	}


	/**
	 * Resolves a box style into concrete border tiles.
	 *
	 * Styles may define either:
	 * - explicit borders
	 * - a borderChar seed for a 3x3 tile set
	 * - no borders at all
	 *
	 * @param {string} styleName The style name.
	 * @returns {{fill:boolean,borders:?Object,fillChar:number}}
	 */
	function resolveBoxStyle_( styleName ) {

		const style = BOX_STYLES_[ styleName ] || BOX_STYLES_.plain;

		return {
			fill: style.fill ?? true,
			fillChar: style.fillChar ?? 0,
			invertBorder: !!style.invertBorder,
			invertFill: !!style.invertFill,
			borders: style.borders ?? (
				style.borderChar != null
					? resolveBorders_( style.borderChar )
					: null
			),
		};

	}

} )( b8 );
