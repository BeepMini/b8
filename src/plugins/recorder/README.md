# GIF recorder

Press **9** to start recording, then **9** again to stop and download a looping
GIF. Frames are captured every 100 ms (10 fps) at the native game resolution.
Downloads use `<game-name>-<timestamp>.gif`, with `b8.CONFIG.NAME` sanitized by
`b8.Utilities.makeUrlPretty`. Missing or empty sanitized names use `beepmini`.
When `b8.CONFIG.CRT_ENABLE` is enabled, the recorder reads the displayed canvas's
native-size pixels directly, including its scanlines, vignette, cursor, and
screenshake. No resizing or smoothing is applied. CSS effects on the canvas element
(such as its blur filter) are not part of its pixels and are not captured.
With CRT disabled, frames come directly from the native game canvas.

Short recordings are recommended: gif.js keeps raw frames in memory until
`render()` starts encoding after you stop. Its standard API does not stream frames
to workers during recording. Raw pixel storage is approximately
`width × height × 4 × 10` bytes per second, plus encoding overhead. Live encoding
would require a custom worker pipeline that retains compressed GIF chunks instead.

Download `gif.js` and `gif.worker.js` from [gif.js](https://github.com/jnordberg/gif.js).
Serve both from your own site; the worker must be on the same origin as the game.
The worker URL defaults to `gif.worker.js`, relative to the page.

Load the scripts after the engine, before or after initializing your game:

```html
<!-- Load the engine before its recorder plugin. -->
<script src="/dist/b8.js"></script>
<script src="/vendor/gif.js"></script>
<script src="/src/plugins/recorder/recorder.js"></script>
<script>
// Point gif.js at the worker hosted by your site.
b8.Recorder.setWorkerScript( '/vendor/gif.worker.js' );
</script>
```

The existing build process will produce `dist/plugin.recorder.js` and its
minified version when you next build. Either can replace the source script above.

`b8.Recorder.start()` and `b8.Recorder.stop()` also work from game code and return
whether the requested action happened. The keyboard shortcut works automatically;
held keys, text fields, and presses during encoding are ignored. Recording can
start again once encoding completes. Keep the game tab visible while recording:
browsers throttle capture timers in background tabs.
