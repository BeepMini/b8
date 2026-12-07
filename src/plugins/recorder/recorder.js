/**
 * @file Record native-resolution game GIFs with gifenc. Loading this plugin
 * enables the 9 key and creates a worker that encodes frames during recording.
 */
( function( b8 ) {

	/**
	 * Target recording rate in frames per second. Change this to tune capture speed.
	 * Actual capture can be slower if the worker is busy or the tab is throttled.
	 *
	 * @type {number}
	 */
	const RECORDING_FPS = 15;

	// Convert the frame rate to milliseconds for capture timers and GIF durations.
	const frameInterval = 1000 / RECORDING_FPS;

	// Active encoder worker and the temporary Blob URL containing its source.
	let worker = null;
	let workerUrl = null;

	// Only capture when the worker has acknowledged its previous task.
	let ready = false;

	// Monotonic timestamp in milliseconds of the last submitted frame; null before capture.
	let lastCaptureTime = null;

	// Native canvas dimensions, fixed for the duration of one recording.
	let width = 0;
	let height = 0;

	// Capture interval ID; null while loading the library or after capture stops.
	let timer = null;

	// Prevent new recordings while the worker flushes and returns the finished GIF.
	let encoding = false;

	// The worker imports this CommonJS bundle independently of scripts on the page.
	let libraryUrl = 'https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.js';


	/**
	 * Worker entry point, serialized into a Blob so no separate worker file is needed.
	 * Keep all dependencies inside this function: workers cannot access page globals.
	 *
	 * @returns {void}
	 */
	function recorderWorker() {

		// Only compressed GIF output grows with recording length.
		let gif = null;

		// Library exports loaded into this worker's own global scope.
		let api = null;

		// Keep one indexed frame until its duration is known from the next message.
		let pending = null;

		// Track ideal and written milliseconds separately to avoid GIF rounding drift.
		let totalDuration = 0;
		let writtenDuration = 0;


		/**
		 * Encode the previous indexed frame before retaining another.
		 *
		 * @param {number} delay - Frame duration in milliseconds.
		 * @returns {void}
		 */
		function writePending( delay ) {

			if ( pending ) {

				// GIF stores hundredths of a second. Round cumulative duration so
				// 15 fps alternates 60/70 ms delays instead of drifting to 14.3 fps.
				totalDuration += delay;
				const roundedDuration = Math.round( totalDuration / 10 ) * 10;
				const frameDelay = roundedDuration - writtenDuration;
				writtenDuration = roundedDuration;

				gif.writeFrame(
					pending.index,
					pending.width,
					pending.height,
					{
						palette: pending.palette,
						delay: frameDelay,
						repeat: 0
					}
				);

			}

		}


		/**
		 * Handle ordered initialization, frame and finish messages from the page.
		 * Frame messages contain transferred RGBA buffers, native dimensions, and
		 * the previous frame's duration in milliseconds. Finish supplies the last
		 * duration. Replies acknowledge readiness, return GIF bytes, or report errors.
		 *
		 * @param {MessageEvent} event - Message containing recording data or control.
		 * @returns {void}
		 */
		self.onmessage = function( event ) {

			const message = event.data;

			try {

				if ( message.type === 'init' ) {

					// The pinned dist/gifenc.js is CommonJS. Supply its exports object
					// locally in the worker rather than requiring a page-side bundler.
					self.module = { exports: {} };
					self.exports = self.module.exports;

					importScripts( message.libraryUrl );

					api = self.module.exports;
					gif = api.GIFEncoder();

					self.postMessage( { type: 'ready' } );

				} else if ( message.type === 'frame' ) {

					writePending( message.delay );

					// Quantize each frame independently so new scenes and CRT shading
					// can introduce colours absent from the first frame's palette.
					const rgba = new Uint8Array( message.buffer );
					const palette = api.quantize( rgba, 256 );

					pending = {
						index: api.applyPalette( rgba, palette ),
						palette,
						width: message.width,
						height: message.height
					};

					// The raw RGBA data is not retained after this handler returns.
					self.postMessage( { type: 'ready' } );

				} else if ( message.type === 'finish' ) {

					writePending( message.delay );
					pending = null;

					gif.finish();

					// Transfer the completed output instead of copying its buffer.
					const bytes = gif.bytesView();
					self.postMessage( { type: 'finished', bytes }, [ bytes.buffer ] );
					self.close();

				}

			} catch ( error ) {

				self.postMessage( { type: 'error', message: error.message } );
				self.close();

			}

		};

	}


	/**
	 * Release worker resources after completion or failure.
	 * Terminates pending encoding and returns the recorder to its idle state.
	 *
	 * @returns {void}
	 */
	function cleanup() {

		clearInterval( timer );
		timer = null;

		if ( worker ) {

			worker.terminate();

		}

		if ( workerUrl ) {

			URL.revokeObjectURL( workerUrl );

		}

		worker = null;
		workerUrl = null;
		ready = false;
		encoding = false;
		lastCaptureTime = null;

	}


	/**
	 * Release recording state and report capture or encoding failures.
	 *
	 * @param {Error} error - Failure to report in the browser console.
	 * @returns {void}
	 */
	function fail( error ) {

		cleanup();
		console.error( '[b8.Recorder]', error );

	}


	/**
	 * Snapshot native canvas pixels and transfer ownership to the encoder worker.
	 * Skips capture while busy. Monotonic timestamps preserve elapsed time even
	 * when capture timers are delayed or skipped entirely by the browser.
	 *
	 * @returns {void}
	 */
	function capture() {

		try {

			// Never queue raw frames while the worker is busy. The next successful
			// capture measures the entire gap, extending the preceding frame.
			if ( !ready ) {

				return;

			}

			let context = b8.Core.offCtx;

			if ( b8.CONFIG.CRT_ENABLE && b8.Core.realCtx ) {

				// Both canvases have native-size backing pixels; CSS stretches the
				// display. Read the rendered effects directly without resampling or
				// rerendering, which would also advance screenshake.
				context = b8.Core.realCtx;

			}

			const captureTime = performance.now();
			const delay = lastCaptureTime === null ? 0 : captureTime - lastCaptureTime;
			const pixels = context.getImageData( 0, 0, width, height );
			ready = false;

			// Transferring detaches this buffer on the page; do not reuse pixels.data.
			worker.postMessage(
				{
					type: 'frame',
					buffer: pixels.data.buffer,
					width,
					height,
					delay
				},
				[ pixels.data.buffer ]
			);

			lastCaptureTime = captureTime;

		} catch ( error ) {

			fail( error );

		}

	}


	/**
	 * Download the completed animation and release its temporary object URL.
	 *
	 * @param {Blob} blob - Encoded GIF returned by the worker.
	 * @returns {void}
	 */
	function save( blob ) {

		cleanup();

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


	// Public controls. Loading the plugin also installs the keyboard shortcut below.
	b8.Recorder = {


		/**
		 * Configure the gifenc CommonJS bundle loaded inside the worker.
		 * Relative URLs resolve against the page; changes affect the next recording.
		 *
		 * @param {string} url - Library URL; defaults to gifenc 1.0.3 on jsDelivr.
		 * @returns {void}
		 */
		setLibraryUrl( url ) {

			libraryUrl = new URL( url, document.baseURI ).href;

		},


		/**
		 * Start the worker, then capture at RECORDING_FPS once its library is ready.
		 * Returns before loading completes. Asynchronous errors are logged and reset
		 * the recorder so another attempt can be made. No frames queue while busy.
		 *
		 * @returns {boolean} Whether recording started; false while busy or unready.
		 */
		start() {

			if ( worker || !b8.Core.offCanvas ) {

				return false;

			}

			try {

				width = b8.Core.offCanvas.width;
				height = b8.Core.offCanvas.height;
				lastCaptureTime = null;

				// Serialize the self-contained worker to keep deployment to one file.
				workerUrl = URL.createObjectURL( new Blob(
					[ `(${recorderWorker.toString()})();` ], { type: 'text/javascript' }
				) );
				worker = new Worker( workerUrl );

				// Both browser-level failures and worker-reported errors release resources.
				worker.onerror = event => fail( new Error( event.message || 'Recorder worker failed.' ) );
				worker.onmessageerror = () => fail( new Error( 'Unreadable recorder worker message.' ) );

				/**
				 * Handle worker readiness, completed GIF bytes, and encoding errors.
				 *
				 * @param {MessageEvent} event - Encoder worker reply.
				 * @returns {void}
				 */
				worker.onmessage = function( event ) {

					const message = event.data;

					if ( message.type === 'error' ) {

						fail( new Error( message.message ) );

					} else if ( message.type === 'finished' ) {

						save( new Blob( [ message.bytes ], { type: 'image/gif' } ) );

					} else if ( message.type === 'ready' && !encoding ) {

						ready = true;

						// The first ready reply starts capture. Later replies only unlock
						// the next timer tick, keeping raw work bounded to one frame.
						if ( !timer ) {

							capture();

							if ( !worker ) {

								return;

							}

							// The timer requests samples; capture timestamps determine playback.
							timer = setInterval( capture, frameInterval );

						}

					}

				};

				worker.postMessage( { type: 'init', libraryUrl } );
				return true;

			} catch ( error ) {

				fail( error );
				return false;

			}

		},


		/**
		 * Stop capturing and finish the already encoded GIF for automatic download.
		 * Cancels without a download if library loading has not completed. Otherwise
		 * waits for in-flight work and measures the final frame through the stop time.
		 *
		 * @returns {boolean} Whether a recording was stopped.
		 */
		stop() {

			if ( !worker || encoding ) {

				return false;

			}

			if ( !timer ) {

				cleanup();
				return true;

			}

			clearInterval( timer );
			timer = null;
			encoding = true;

			try {

				// Include time since the last capture even if no timer fired during it.
				// Keep a minimum GIF tick (10 ms) for an immediately stopped frame.
				const delay = Math.max( 10, performance.now() - lastCaptureTime );

				// Messages are ordered: any in-flight frame finishes before this.
				worker.postMessage( { type: 'finish', delay } );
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

		if ( worker ) {

			b8.Recorder.stop();

		} else {

			b8.Recorder.start();

		}

	}

	document.addEventListener( 'keydown', onKeyDown );

} )( b8 );
