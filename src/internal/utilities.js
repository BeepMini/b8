/**
 * @file Validate arguments and provide shared data, colour, event, and encoding helpers.
 */
( function( b8 ) {

	b8.Utilities = {};


	/**
	 * Shows a fatal error and throws an exception.
	 *
	 * @param {string} errorMessage - The error message to show.
	 * @throws {Error} The error message.
	 * @returns {void}
	 */
	b8.Utilities.fatal = function( errorMessage ) {

		const error = ( errorMessage instanceof Error ) ? errorMessage : new Error( String( errorMessage ) );

		b8.Utilities.error( "Fatal error: " + error.message );

		try {
			b8.Core.handleCrash( error );
		} catch ( e ) {
			b8.Utilities.error( "Error in b8.Core.handleCrash: " + e + " while handling error " + error.message );
		}

		throw new Error( error );

	};


	/**
	 * Asserts that the given condition is true, else shows a fatal error.
	 *
	 * @param {boolean} cond - The condition that you fervently hope will be true.
	 * @param {string} msg - The error message to show if the condition is false.
	 * @returns {boolean} The 'cond' parameter.
	 */
	b8.Utilities.assert = function( cond, msg ) {

		if ( !cond ) {
			b8.Utilities.fatal( msg || "Assertion Failed" );
		}

		return cond;

	};


	/**
	 * Same as b8.Utilities.assert() but only asserts if b8.CONFIG.DEBUG is true.
	 *
	 * @param {boolean} cond - The condition that you fervently hope will be true.
	 * @param {string} msg - The error message to show if the condition is false.
	 * @returns {boolean} The 'cond' parameter.
	 */
	b8.Utilities.assertDebug = function( cond, msg ) {

		if ( !cond ) {

			if ( b8.CONFIG.DEBUG ) {
				warn( "DEBUG ASSERT failed: " + msg );
			} else {
				b8.Utilities.fatal( msg );
			}

		}

		return cond;

	};


	/**
	 * Asserts that two values are equal.
	 *
	 * @param {any} expected - What you expect the value to be.
	 * @param {any} actual - What the value actually is.
	 * @param {string} what - A description of what the value is.
	 * @returns {any} The 'actual' parameter.
	 */
	b8.Utilities.assertEquals = function( expected, actual, what ) {

		if ( expected !== actual ) {
			b8.Utilities.fatal( `${what}: expected ${expected} but got ${actual}` );
		}

		return actual;

	};


	/**
	 * Checks the type of a variable and throws an exception if it's incorrect.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @param {string} varType - The expected type of the variable.
	 * @returns {any} The 'varValue' parameter.
	 */
	b8.Utilities.checkType = function( varName, varValue, varType ) {

		b8.Utilities.assert( varName, "checkType: varName must be provided." );
		b8.Utilities.assert( varType, "checkType: varType must be provided." );
		b8.Utilities.assert(
			typeof ( varValue ) === varType,
			`${varName} should be of type ${varType} but was ${typeof ( varValue )}: ${varValue}`
		);

		return varValue;

	};


	/**
	 * Checks that a variable is a number.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @param {number} [optMin=undefined] - The minimum acceptable value for the variable.
	 * @param {number} [optMax=undefined] - The maximum acceptable value for the variable.
	 * @returns {number} The 'varValue' parameter.
	 */
	b8.Utilities.checkNumber = function( varName, varValue, optMin = undefined, optMax = undefined ) {

		b8.Utilities.checkType( varName, varValue, "number" );

		if ( isNaN( varValue ) ) {
			b8.Utilities.fatal( `${varName} should be a number but is NaN` );
		}

		if ( !isFinite( varValue ) ) {
			b8.Utilities.fatal( `${varName} should be a number but is infinite: ${varValue}` );
		}

		if ( optMin !== undefined ) {
			b8.Utilities.assert( varValue >= optMin, `${varName} should be >= ${optMin} but is ${varValue}` );
		}

		if ( optMax !== undefined ) {
			b8.Utilities.assert( varValue <= optMax, `${varName} should be <= ${optMax} but is ${varValue}` );
		}

		return varValue;

	};


	/**
	 * Checks that a variable is an integer.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @param {number} [optMin=undefined] - The minimum acceptable value.
	 * @param {number} [optMax=undefined] - The maximum acceptable value.
	 * @returns {number} The varValue parameter.
	 */
	b8.Utilities.checkInt = function( varName, varValue, optMin, optMax ) {

		b8.Utilities.checkNumber( varName, varValue, optMin, optMax );

		if ( !Number.isInteger( varValue ) ) {
			b8.Utilities.fatal( `${varName} should be an integer but is ${varValue}` );
		}

		return varValue;

	};


	/**
	 * Checks that a variable is a string.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @returns {string} The 'varValue' parameter.
	 */
	b8.Utilities.checkString = function( varName, varValue ) {

		return b8.Utilities.checkType( varName, varValue, "string" );

	};


	/**
	 * Checks that a variable is a boolean.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @returns {boolean} The 'varValue' parameter.
	 */
	b8.Utilities.checkBoolean = function( varName, varValue ) {

		return b8.Utilities.checkType( varName, varValue, "boolean" );

	};


	/**
	 * Checks that a variable is a function.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @returns {Function} The 'varValue' parameter.
	 */
	b8.Utilities.checkFunction = function( varName, varValue ) {

		if ( varValue === null ) {
			b8.Utilities.fatal( `${varName} should be a function, but was null` );
		}

		return b8.Utilities.checkType( varName, varValue, "function" );

	};


	/**
	 * Checks that a variable is an object.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @returns {Object} The 'varValue' parameter.
	 */
	b8.Utilities.checkObject = function( varName, varValue ) {

		if ( varValue === null ) {
			b8.Utilities.fatal( `${varName} should be an object, but was null` );
		}

		return b8.Utilities.checkType( varName, varValue, "object" );

	};


	/**
	 * Checks that a variable is an instance of a given class.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @param {Function} expectedClass - The expected class.
	 * @returns {any} The 'varValue' parameter.
	 */
	b8.Utilities.checkInstanceOf = function( varName, varValue, expectedClass ) {

		b8.Utilities.assert(
			varValue instanceof expectedClass,
			`${varName} should be an instance of ${expectedClass.name} but was not, it's: ${varValue}`
		);

		return varValue;

	};


	/**
	 * Checks that a variable is set (not undefined or null).
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @returns {any} The 'varValue' parameter.
	 */
	b8.Utilities.checkIsSet = function( varName, varValue ) {

		b8.Utilities.assert(
			varValue !== undefined && varValue !== null,
			`${varName} should be set but was: ${varValue}`
		);

		return varValue;

	};


	/**
	 * Checks that a variable is an array.
	 *
	 * @param {string} varName - The name of the variable.
	 * @param {any} varValue - The value of the variable.
	 * @returns {Array} The 'varValue' parameter.
	 */
	b8.Utilities.checkArray = function( varName, varValue ) {

		// Build the error message only on failure: stringifying a valid tilemap
		// here would otherwise visit every cell on each local setTile edit.
		if ( !Array.isArray( varValue ) ) {
			b8.Utilities.fatal( `${varName} should be an array, but was: ${varValue}` );
		}

		return varValue;

	};

	/**
	 * Prints a log to the console if b8.CONFIG.DEBUG is true.
	 *
	 * @param {string} msg - The message to print.
	 * @returns {void}
	 */
	b8.Utilities.log = function( msg ) {

		if ( b8.CONFIG.DEBUG ) {
			console.log( msg );
		}

	};


	/**
	 * Prints a warning to the console.
	 *
	 * @param {string} msg - The message to print.
	 * @returns {void}
	 */
	b8.Utilities.warn = function( msg ) {

		console.warn( msg );

	};


	/**
	 * Prints an error to the console.
	 *
	 * @param {string} msg - The message to print.
	 * @returns {void}
	 */
	b8.Utilities.error = function( msg ) {

		console.error( msg );

	};


	/**
	 * Makes a color transparent in an image.
	 *
	 * This function is asynchronous because it uses an HTMLImageElement.
	 *
	 * Uses a range because I found that occassionally the RGB values of a saved
	 * png are not exactly as they were set in the image. Possibly due to
	 * compression.
	 *
	 * @param {HTMLImageElement} img - The image to process.
	 * @param {array} [color=[ 255, 0, 255 ]] - The color to make transparent. By default this is pure magenta [255,0,255].
	 * @param {number} [range=5] - The range of RGB values to consider as the target color.
	 * @returns {Promise<HTMLCanvasElement>} The processed image.
	 */
	b8.Utilities.makeColorTransparent = async function( img, color = [ 255, 0, 255 ], range = 5 ) {

		// Create a canvas the same size as the image and draw the image on it.
		const canvas = document.createElement( "canvas" );
		const ctx = canvas.getContext( "2d" );

		canvas.width = img.width;
		canvas.height = img.height;

		ctx.drawImage( img, 0, 0 );

		// Get the image data.
		const imageData = ctx.getImageData( 0, 0, canvas.width, canvas.height );
		const data = imageData.data;

		// Loop through the image data and set the alpha channel to 0 for the specified color.
		for ( let i = 0; i < data.length; i += 4 ) {

			const r = data[ i ];
			const g = data[ i + 1 ];
			const b = data[ i + 2 ];

			// Check if the pixel's RGB values are within the range of the target color
			if (
				Math.abs( r - color[ 0 ] ) <= range &&
				Math.abs( g - color[ 1 ] ) <= range &&
				Math.abs( b - color[ 2 ] ) <= range
			) {
				data[ i + 3 ] = 0; // Set alpha to 0 (fully transparent)
			}

		}

		// Put the modified image data back on the canvas.
		ctx.putImageData( imageData, 0, 0 );

		return canvas;

	};


	/**
	 * Loads a file asynchronously.
	 *
	 * @param {string} url - The URL of the file.
	 * @returns {Promise<string>} A promise that resolves to the file content.
	 */
	b8.Utilities.loadFileAsync = function( url ) {

		return new Promise(
			( resolve, reject ) => {

				const xhr = new XMLHttpRequest();

				xhr.addEventListener(
					"load",
					() => {
						if ( xhr.status < 200 || xhr.status > 299 ) {
							reject( "HTTP request finished with status " + xhr.status );
						} else {
							resolve( xhr.responseText );
						}
					}
				);

				xhr.addEventListener( "error", e => reject( e ) );
				xhr.open( "GET", url );
				xhr.send();

			}

		);

	};


	/**
	 * Clamps a number, ensuring it's between a minimum and a maximum.
	 *
	 * @param {number} x - The number to clamp.
	 * @param {number} lo - The minimum value.
	 * @param {number} hi - The maximum value.
	 * @returns {number} The clamped number.
	 */
	b8.Utilities.clamp = function( x, lo, hi ) {

		return Math.min( Math.max( x, lo ), hi );

	};


	/**
	 * Clamps a number between 0 and 1.
	 *
	 * @param {number} x - The number to clamp.
	 * @returns {number} The clamped number.
	 */
	b8.Utilities.clamp01 = function( x ) {

		return b8.Utilities.clamp( x, 0, 1 );

	};


	/**
	 * Converts a hex color string to an RGB object.
	 *
	 * @param {string} hex - The hex color string (e.g., "#ff0000").
	 * @returns {Object} An object with r, g, b properties.
	 */
	b8.Utilities.hexToRgb = function( hex ) {

		// Remove the "#" if present
		hex = hex.replace( "#", "" );

		// Parse the RGB values
		const bigint = parseInt( hex, 16 );

		return {
			r: ( bigint >> 16 ) & 255, // Extract red
			g: ( bigint >> 8 ) & 255,  // Extract green
			b: bigint & 255          // Extract blue
		};

	};


	/**
	 * Calculates the intersection between two integer number intervals.
	 *
	 * Given 2 ranges it will see if these ranges overlap and if they do it will
	 * optionally return the intersection range.
	 *
	 * For example if the first interval is [1, 5] and the second interval is [3, 7]
	 * the intersection is [3, 5].
	 *
	 * @param {number} as - The start of the first interval.
	 * @param {number} ae - The end of the first interval.
	 * @param {number} bs - The start of the second interval.
	 * @param {number} be - The end of the second interval.
	 * @param {Object} [result=null] - If provided, used to return the intersection.
	 * @returns {boolean} True if there is an intersection, false otherwise.
	 */
	b8.Utilities.intersectIntervals = function( as, ae, bs, be, result = null ) {

		b8.Utilities.checkNumber( "as", as );
		b8.Utilities.checkNumber( "ae", ae );
		b8.Utilities.checkNumber( "bs", bs );
		b8.Utilities.checkNumber( "be", be );

		if ( result ) {
			b8.Utilities.checkObject( "result", result );
		}

		const start = Math.max( as, bs );
		const end = Math.min( ae, be );

		if ( end >= start ) {
			if ( result ) {
				result.start = start;
				result.end = end;
			}
			return true;
		}

		return false;

	};


	/**
	 * Calculates the intersection of two rectangles.
	 *
	 * @param {Object} r1 - The first rectangle.
	 * @param {Object} r2 - The second rectangle.
	 * @param {number} [dx1=0] - The delta X to add to the first rectangle.
	 * @param {number} [dy1=0] - The delta Y to add to the first rectangle.
	 * @param {number} [dx2=0] - The delta X to add to the second rectangle.
	 * @param {number} [dy2=0] - The delta Y to add to the second rectangle.
	 * @param {Object} [result=null] - If provided, used to return the intersection.
	 * @returns {boolean} True if there is a non-empty intersection, false otherwise.
	 */
	b8.Utilities.intersectRects = function( r1, r2, dx1 = 0, dy1 = 0, dx2 = 0, dy2 = 0, result = null ) {

		b8.Utilities.checkObject( "r1", r1 );
		b8.Utilities.checkObject( "r2", r2 );
		b8.Utilities.checkNumber( "r1.x", r1.x );
		b8.Utilities.checkNumber( "r1.y", r1.y );
		b8.Utilities.checkNumber( "r1.w", r1.w );
		b8.Utilities.checkNumber( "r1.h", r1.h );
		b8.Utilities.checkNumber( "r2.x", r2.x );
		b8.Utilities.checkNumber( "r2.y", r2.y );
		b8.Utilities.checkNumber( "r2.w", r2.w );
		b8.Utilities.checkNumber( "r2.h", r2.h );
		b8.Utilities.checkNumber( "dx1", dx1 );
		b8.Utilities.checkNumber( "dx2", dx2 );
		b8.Utilities.checkNumber( "dy1", dy1 );
		b8.Utilities.checkNumber( "dy2", dy2 );

		if ( result ) {
			checkObject( "result", result );
		}

		const xint = intersectRects_xint;
		const yint = intersectRects_yint;

		if (
			!b8.Utilities.intersectIntervals(
				r1.x + dx1,
				r1.x + dx1 + r1.w - 1,
				r2.x + dx2,
				r2.x + dx2 + r2.w - 1, xint
			)
		) {
			return false;
		}

		if (
			!b8.Utilities.intersectIntervals(
				r1.y + dy1,
				r1.y + dy1 + r1.h - 1,
				r2.y + dy2,
				r2.y + dy2 + r2.h - 1, yint
			)
		) {
			return false;
		}

		if ( result ) {
			result.x = xint.start;
			result.w = xint.end - xint.start + 1;
			result.y = yint.start;
			result.h = yint.end - yint.start + 1;
		}

		return true;

	};

	const intersectRects_xint = {};
	const intersectRects_yint = {};


	/**
	 * Converts a string to a pretty URL-friendly format.
	 *
	 * @param {string} uglyStr - The string to convert.
	 * @returns {string} The pretty string.
	 */
	b8.Utilities.makeUrlPretty = function( uglyStr ) {

		b8.Utilities.checkString( "uglyStr", uglyStr );

		let str = uglyStr;

		// Convert to lowercase
		str = str.toLowerCase();

		// Replace spaces and slashes with hyphens
		str = str.replace( /[\s/]+/g, '-' );

		// Remove all non-url-safe characters except hyphens
		str = str.replace( /[^a-z0-9\-]+/g, '' );

		// Remove multiple consecutive hyphens
		str = str.replace( /-+/g, '-' );

		// Trim hyphens from start and end
		str = str.replace( /^-+|-+$/g, '' );

		return str;

	};


	/**
	 * Performs a deep merge of objects and returns new object. Does not modify
	 * objects (immutable) and merges arrays via concatenation.
	 *
	 * @param {...object} objects - Objects to merge
	 * @returns {Object} New object with merged key/values
	 */
	b8.Utilities.deepMerge = function( ...objects ) {

		const isObject = obj => obj && typeof obj === 'object';

		return objects.reduce(
			( prev, obj ) => {
				Object.keys( obj ).forEach(
					( key ) => {

						const existingValue = prev[ key ];
						const newValue = obj[ key ];

						if ( Array.isArray( existingValue ) && Array.isArray( newValue ) ) {
							prev[ key ] = existingValue.concat( ...newValue );
						}
						else if ( isObject( existingValue ) && isObject( newValue ) ) {
							prev[ key ] = b8.Utilities.deepMerge( existingValue, newValue );
						}
						else {
							prev[ key ] = newValue;
						}
					}
				);

				return prev;
			},
			{}
		);

	};


	/**
	 * Deep merge objects into an independent new object. Does not modify inputs.
	 * Arrays merge by index: incoming items replace matching indices while trailing
	 * defaults remain. Nested values are copied, so live state cannot mutate defaults.
	 *
	 * @param {...object} objects - Objects to merge
	 * @returns {Object} New object with merged key/values
	 */
	b8.Utilities.deepMergeByIndex = function( ...objects ) {

		const isObject = obj => obj && typeof obj === 'object';

		return objects.reduce(
			( prev, obj ) => {
				Object.keys( obj ).forEach(
					( key ) => {

						const existingValue = prev[ key ];
						const newValue = obj[ key ];

						if ( Array.isArray( existingValue ) && Array.isArray( newValue ) ) {
							prev[ key ] = mergeArraysByIndex( existingValue, newValue );
						}
						else if ( isObject( existingValue ) && isObject( newValue ) ) {
							prev[ key ] = b8.Utilities.deepMergeByIndex( existingValue, newValue );
						}
						else {
							prev[ key ] = copyMergeValue_( newValue );
						}
					}
				);
				return prev;
			},
			{}
		);
	};


	/**
	 * Pads a number with leading zeros to the specified length.
	 *
	 * Does not support negative numbers.
	 *
	 * @param {number} number - The number to pad.
	 * @param {number} length - The desired length of the output string.
	 * @returns {string} - The padded number as a string.
	 */
	b8.Utilities.padWithZeros = function( number, length ) {

		b8.Utilities.checkNumber( "number", number );
		b8.Utilities.checkInt( "length", length );

		if ( number < 0 ) {
			b8.Utilities.fatal( "padWithZeros does not support negative numbers" );
		}

		return number.toString().padStart( length, '0' );

	};


	/**
	 * Generate a new custom event.
	 *
	 * @param {string} eventName - The name of the event.
	 * @param {Object} [detail={}] - The event detail.
	 * @param {EventTarget} [target=document] - The target of the event.
	 * @returns {void}
	 */
	b8.Utilities.event = function( eventName, detail = {}, target = document ) {

		b8.Utilities.checkString( "eventName", eventName );
		b8.Utilities.checkObject( "detail", detail );
		b8.Utilities.checkObject( "target", target );

		// Prefix event name with b8.
		eventName = `b8.${eventName}`;

		// Create a custom event.
		const event = new CustomEvent( eventName, { detail } );

		// Dispatch the event.
		target.dispatchEvent( event );

	};


	/**
	 * Utility function to repeat an array a specified number of times.
	 *
	 * @param {Array} array - The array to repeat.
	 * @param {number} times - The number of times to repeat the array.
	 * @returns {Array} The repeated array.
	 */
	b8.Utilities.repeatArray = function( array, times ) {

		b8.Utilities.checkArray( "array", array );
		b8.Utilities.checkInt( "times", times, 0 );

		return Array( times ).fill().flatMap( () => array );

	};


	/**
	 * Downloads a file using a URL or data URI.
	 *
	 * @param {string} [filename=''] - The filename to save as.
	 * @param {string} [src=''] - The file URL, blob URL, or data URI.
	 * @returns {void}
	 */
	b8.Utilities.downloadFile = function( filename = '', src = '' ) {

		b8.Utilities.checkString( "filename", filename );
		b8.Utilities.checkString( "src", src );

		// Create a link element to use to download the image.
		const element = document.createElement( 'a' );
		element.setAttribute( 'href', src );
		element.setAttribute( 'download', filename );

		// Append the element to the body.
		document.body.appendChild( element );

		// Click the link to download.
		element.click();

		// Tidy up.
		document.body.removeChild( element );

	};


	/**
	 * Encodes data using CBOR and Base64.
	 *
	 * This only works for data types up to around 64k in size due to the use of
	 * btoa().
	 *
	 * @param {any} data - The data to encode.
	 * @returns {string} The encoded data as a Base64 string.
	 */
	b8.Utilities.encodeData = function( data ) {

		const cborString = CBOR.encode( data );
		const encodedString = btoa( String.fromCharCode.apply( null, new Uint8Array( cborString ) ) );
		return encodedString;

	};


	/**
	 * Decodes data from a Base64 string using CBOR.
	 *
	 * @param {string} data - The Base64 encoded data.
	 * @returns {any} The decoded data.
	 */
	b8.Utilities.decodeData = function( data ) {

		// Step 1: Decode the Base64 string back to a binary string
		const binaryString = atob( data );

		// Step 2: Convert the binary string to a Uint8Array
		const byteArray = new Uint8Array( binaryString.length );
		for ( let i = 0; i < binaryString.length; i++ ) {
			byteArray[ i ] = binaryString.charCodeAt( i );
		}

		// Step 3: Convert the Uint8Array to an ArrayBuffer
		const arrayBuffer = byteArray.buffer;

		// Step 4: Use CBOR.decode to convert the byte array back to the original data structure
		return CBOR.decode( arrayBuffer );

	};


	/**
	 * Copy a nested merge value without retaining mutable references to its source.
	 *
	 * @param {*} value A plain object, array, or primitive state value.
	 * @returns {*} An independent value with the same nested contents.
	 */
	function copyMergeValue_( value ) {
		if ( Array.isArray( value ) ) return value.map( copyMergeValue_ );
		if ( value && typeof value === 'object' ) return b8.Utilities.deepMergeByIndex( value );
		return value;
	}


	/**
	 * Copy incoming array values by index, preserving trailing target values.
	 *
	 * @param {Array} target Original default values, never modified.
	 * @param {Array} incoming Values that replace matching indices.
	 * @returns {Array} An independent merged array.
	 */
	function mergeArraysByIndex( target, incoming ) {
		const merged = target.map( copyMergeValue_ );
		for ( let i = 0; i < incoming.length; i++ ) {
			merged[ i ] = copyMergeValue_( incoming[ i ] );
		}
		return merged;

	}


} )( b8 );
