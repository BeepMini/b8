(function(b82) {
  const RECORDING_FPS = 15;
  const frameInterval = 1e3 / RECORDING_FPS;
  let worker = null;
  let workerUrl = null;
  let ready = false;
  let lastCaptureTime = null;
  let width = 0;
  let height = 0;
  let timer = null;
  let encoding = false;
  let libraryUrl = "https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.js";
  function recorderWorker() {
    let gif = null;
    let api = null;
    let pending = null;
    let totalDuration = 0;
    let writtenDuration = 0;
    function writePending(delay) {
      if (pending) {
        totalDuration += delay;
        const roundedDuration = Math.round(totalDuration / 10) * 10;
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
    self.onmessage = function(event) {
      const message = event.data;
      try {
        if (message.type === "init") {
          self.module = { exports: {} };
          self.exports = self.module.exports;
          importScripts(message.libraryUrl);
          api = self.module.exports;
          gif = api.GIFEncoder();
          self.postMessage({ type: "ready" });
        } else if (message.type === "frame") {
          writePending(message.delay);
          const rgba = new Uint8Array(message.buffer);
          const palette = api.quantize(rgba, 256);
          pending = {
            index: api.applyPalette(rgba, palette),
            palette,
            width: message.width,
            height: message.height
          };
          self.postMessage({ type: "ready" });
        } else if (message.type === "finish") {
          writePending(message.delay);
          pending = null;
          gif.finish();
          const bytes = gif.bytesView();
          self.postMessage({ type: "finished", bytes }, [bytes.buffer]);
          self.close();
        }
      } catch (error) {
        self.postMessage({ type: "error", message: error.message });
        self.close();
      }
    };
  }
  function cleanup() {
    clearInterval(timer);
    timer = null;
    if (worker) {
      worker.terminate();
    }
    if (workerUrl) {
      URL.revokeObjectURL(workerUrl);
    }
    worker = null;
    workerUrl = null;
    ready = false;
    encoding = false;
    lastCaptureTime = null;
  }
  function fail(error) {
    cleanup();
    console.error("[b8.Recorder]", error);
  }
  function capture() {
    try {
      if (!ready) {
        return;
      }
      let context = b82.Core.offCtx;
      if (b82.CONFIG.CRT_ENABLE && b82.Core.realCtx) {
        context = b82.Core.realCtx;
      }
      const captureTime = performance.now();
      const delay = lastCaptureTime === null ? 0 : captureTime - lastCaptureTime;
      const pixels = context.getImageData(0, 0, width, height);
      ready = false;
      worker.postMessage(
        {
          type: "frame",
          buffer: pixels.data.buffer,
          width,
          height,
          delay
        },
        [pixels.data.buffer]
      );
      lastCaptureTime = captureTime;
    } catch (error) {
      fail(error);
    }
  }
  function save(blob) {
    cleanup();
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    const name = b82.Utilities.makeUrlPretty(b82.CONFIG.NAME || "beepmini") || "beepmini";
    link.download = `${name}-${Date.now()}.gif`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    setTimeout(() => URL.revokeObjectURL(url), 6e4);
  }
  b82.Recorder = {
    /**
     * Configure the gifenc CommonJS bundle loaded inside the worker.
     * Relative URLs resolve against the page; changes affect the next recording.
     *
     * @param {string} url - Library URL; defaults to gifenc 1.0.3 on jsDelivr.
     * @returns {void}
     */
    setLibraryUrl(url) {
      libraryUrl = new URL(url, document.baseURI).href;
    },
    /**
     * Start the worker, then capture at RECORDING_FPS once its library is ready.
     * Returns before loading completes. Asynchronous errors are logged and reset
     * the recorder so another attempt can be made. No frames queue while busy.
     *
     * @returns {boolean} Whether recording started; false while busy or unready.
     */
    start() {
      if (worker || !b82.Core.offCanvas) {
        return false;
      }
      try {
        width = b82.Core.offCanvas.width;
        height = b82.Core.offCanvas.height;
        lastCaptureTime = null;
        workerUrl = URL.createObjectURL(new Blob(
          [`(${recorderWorker.toString()})();`],
          { type: "text/javascript" }
        ));
        worker = new Worker(workerUrl);
        worker.onerror = (event) => fail(new Error(event.message || "Recorder worker failed."));
        worker.onmessageerror = () => fail(new Error("Unreadable recorder worker message."));
        worker.onmessage = function(event) {
          const message = event.data;
          if (message.type === "error") {
            fail(new Error(message.message));
          } else if (message.type === "finished") {
            save(new Blob([message.bytes], { type: "image/gif" }));
          } else if (message.type === "ready" && !encoding) {
            ready = true;
            if (!timer) {
              capture();
              if (!worker) {
                return;
              }
              timer = setInterval(capture, frameInterval);
            }
          }
        };
        worker.postMessage({ type: "init", libraryUrl });
        return true;
      } catch (error) {
        fail(error);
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
      if (!worker || encoding) {
        return false;
      }
      if (!timer) {
        cleanup();
        return true;
      }
      clearInterval(timer);
      timer = null;
      encoding = true;
      try {
        const delay = Math.max(10, performance.now() - lastCaptureTime);
        worker.postMessage({ type: "finish", delay });
        return true;
      } catch (error) {
        fail(error);
        return false;
      }
    }
  };
  function onKeyDown(event) {
    if (event.key !== "9" || event.repeat || event.ctrlKey || event.metaKey || event.altKey) {
      return;
    }
    const target = event.target;
    if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) {
      return;
    }
    if (encoding) {
      return;
    }
    if (worker) {
      b82.Recorder.stop();
    } else {
      b82.Recorder.start();
    }
  }
  document.addEventListener("keydown", onKeyDown);
})(b8);
//# sourceMappingURL=plugin.recorder.js.map
