/**
 * @file Record native-resolution game GIFs with gif.js. Loading this plugin
 * enables the 9 key; load gif.js separately and host its worker on your origin.
 */
( function( b8 ) {

	let encoder = null;
	let timer = null;
	let encoding = false;
	let workerScript = 'gif.worker.js';


	/**
	 * Release recording state and report capture or encoding failures.
	 *
	 * @param {Error} error - Failure to report in the browser console.
	 * @returns {void}
	 */
	function fail( error ) {

		clearInterval( timer );
		timer = null;

		const failedEncoder = encoder;
		encoder = null;
		encoding = false;
		if ( failedEncoder && failedEncoder.running ) {

			failedEncoder.abort();

		}

		console.error( '[b8.Recorder]', error );

	}


	/**
	 * Copy a frame immediately so later game drawing cannot change saved pixels.
	 *
	 * @returns {void}
	 */
	function capture() {

		try {

			// ImageData also works with the engine's OffscreenCanvas, which gif.js
			// does not recognize as an HTML canvas or a regular 2D context.
			const { width, height } = encoder.options;
			let context = b8.Core.offCtx;

			if ( b8.CONFIG.CRT_ENABLE && b8.Core.realCtx ) {

				// Both canvases have native-size backing pixels; CSS stretches the
				// display. Read the rendered effects directly without resampling or
				// rerendering, which would also advance screenshake.
				context = b8.Core.realCtx;

			}

			const pixels = context.getImageData( 0, 0, width, height );
			encoder.addFrame( pixels, { delay: 100 } );

		} catch ( error ) {

			fail( error );

		}

	}


	/**
	 * Download the completed animation and release its temporary object URL.
	 *
	 * @param {Blob} blob - Encoded GIF returned by gif.js.
	 * @returns {void}
	 */
	function save( blob ) {

		encoder = null;
		encoding = false;

		const url = URL.createObjectURL( blob );
		const link = document.createElement( 'a' );
		link.href = url;

		// Keep the game name filename-safe, including names that sanitize to empty.
		const name = b8.Utilities.makeUrlPretty( b8.CONFIG.NAME || 'beepmini' ) || 'beepmini';
		link.download = `${name}-${Date.now()}.gif`;
		document.body.appendChild( link );
		link.click();
		link.remove();

		// Give the browser time to begin the download before releasing the URL.
		setTimeout( () => URL.revokeObjectURL( url ), 60000 );

	}

	b8.Recorder = {


		/**
		 * Configure the same-origin gif.js worker URL before recording.
		 *
		 * @param {string} url - URL of the separately hosted gif.worker.js file.
		 * @returns {void}
		 */
		setWorkerScript( url ) {

			workerScript = url;

		},


		/**
		 * Start capturing at 10 fps, including one immediate frame.
		 *
		 * @returns {boolean} Whether recording started; false while busy or unready.
		 */
		start() {

			if ( encoder || encoding || !b8.Core.offCanvas ) {

				return false;

			}

			try {

				if ( typeof GIF === 'undefined' ) {

					throw new Error( 'Load gif.js before recording.' );

				}

				encoder = new GIF(
					{
						workers: 2,
						quality: 1,
						repeat: 0,
						workerScript,
						width: b8.Core.offCanvas.width,
						height: b8.Core.offCanvas.height
					}
				);

				encoder.on( 'finished', save );

				encoder.on(
					'abort',
					() => {

						encoder = null;
						encoding = false;
					}
				);

				capture();

				if ( !encoder ) {

					return false;

				}

				timer = setInterval( capture, 100 );
				return true;

			} catch ( error ) {

				fail( error );
				return false;

			}

		},


		/**
		 * Stop capturing and encode the collected frames for automatic download.
		 *
		 * @returns {boolean} Whether a recording was stopped.
		 */
		stop() {

			if ( !encoder || encoding ) {

				return false;

			}

			clearInterval( timer );
			timer = null;
			encoding = true;

			try {

				encoder.render();
				return true;

			} catch ( error ) {

				fail( error );
				return false;

			}

		}

	};


	/**
	 * Toggle recording on a fresh 9 press without interrupting text entry.
	 *
	 * @param {KeyboardEvent} event - Browser keyboard event.
	 * @returns {void}
	 */
	function onKeyDown( event ) {

		if ( event.key !== '9' || event.repeat || event.ctrlKey || event.metaKey || event.altKey ) {

			return;

		}

		const target = event.target;
		if ( target && ( target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test( target.tagName ) ) ) {

			return;

		}

		if ( encoding ) {

			return;

		}

		if ( encoder ) {

			b8.Recorder.stop();

		} else {

			b8.Recorder.start();

		}

	}

	document.addEventListener( 'keydown', onKeyDown );

} )( b8 );
