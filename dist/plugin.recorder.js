(function(b82) {
  let encoder = null;
  let timer = null;
  let encoding = false;
  let workerScript = "gif.worker.js";
  function fail(error) {
    clearInterval(timer);
    timer = null;
    const failedEncoder = encoder;
    encoder = null;
    encoding = false;
    if (failedEncoder && failedEncoder.running) {
      failedEncoder.abort();
    }
    console.error("[b8.Recorder]", error);
  }
  function capture() {
    try {
      const { width, height } = encoder.options;
      let context = b82.Core.offCtx;
      if (b82.CONFIG.CRT_ENABLE && b82.Core.realCtx) {
        context = b82.Core.realCtx;
      }
      const pixels = context.getImageData(0, 0, width, height);
      encoder.addFrame(pixels, { delay: 100 });
    } catch (error) {
      fail(error);
    }
  }
  function save(blob) {
    encoder = null;
    encoding = false;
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
     * Configure the same-origin gif.js worker URL before recording.
     *
     * @param {string} url - URL of the separately hosted gif.worker.js file.
     * @returns {void}
     */
    setWorkerScript(url) {
      workerScript = url;
    },
    /**
     * Start capturing at 10 fps, including one immediate frame.
     *
     * @returns {boolean} Whether recording started; false while busy or unready.
     */
    start() {
      if (encoder || encoding || !b82.Core.offCanvas) {
        return false;
      }
      try {
        if (typeof GIF === "undefined") {
          throw new Error("Load gif.js before recording.");
        }
        encoder = new GIF(
          {
            workers: 2,
            quality: 1,
            repeat: 0,
            workerScript,
            width: b82.Core.offCanvas.width,
            height: b82.Core.offCanvas.height
          }
        );
        encoder.on("finished", save);
        encoder.on(
          "abort",
          () => {
            encoder = null;
            encoding = false;
          }
        );
        capture();
        if (!encoder) {
          return false;
        }
        timer = setInterval(capture, 100);
        return true;
      } catch (error) {
        fail(error);
        return false;
      }
    },
    /**
     * Stop capturing and encode the collected frames for automatic download.
     *
     * @returns {boolean} Whether a recording was stopped.
     */
    stop() {
      if (!encoder || encoding) {
        return false;
      }
      clearInterval(timer);
      timer = null;
      encoding = true;
      try {
        encoder.render();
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
    if (encoder) {
      b82.Recorder.stop();
    } else {
      b82.Recorder.start();
    }
  }
  document.addEventListener("keydown", onKeyDown);
})(b8);
//# sourceMappingURL=plugin.recorder.js.map
