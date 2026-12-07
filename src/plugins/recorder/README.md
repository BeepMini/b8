# GIF recorder

Press **9** to start recording, then **9** again to stop and download a looping
GIF. The recorder targets 15 fps at native game resolution. Downloads use
`<game-name>-<timestamp>.gif`, with `b8.CONFIG.NAME` sanitized by
`b8.Utilities.makeUrlPretty`. Missing or empty sanitized names use `beepmini`.

When `b8.CONFIG.CRT_ENABLE` is enabled, the recorder reads the displayed canvas's
native-size pixels directly, including scanlines, vignette, cursor, and
screenshake. No resizing or smoothing is applied. CSS effects (such as the canvas
blur filter) are not captured. With CRT disabled, frames come from the native
game canvas.

## Loading

Load the engine and recorder plugin:

```html
<!-- Load the engine before its recorder plugin. -->
<script src="/dist/b8.js"></script>
<script src="/src/plugins/recorder/recorder.js"></script>
```

The recorder creates its own Blob worker and automatically loads this pinned
library inside it:

[gifenc 1.0.3 on jsDelivr](https://cdn.jsdelivr.net/npm/gifenc@1.0.3/dist/gifenc.js)

There is no separate worker file to deploy and no page-side gifenc include is
needed. The pinned `dist/gifenc.js` is CommonJS; the worker supplies its exports
wrapper. Including that bundle directly in an ordinary script tag or a template's
remote include would require a CommonJS wrapper on the page too, and would not
make it accessible to the worker.

To host the same CommonJS bundle yourself, configure its URL before starting:

```js
// Optional: load a locally hosted copy instead of jsDelivr.
b8.Recorder.setLibraryUrl( '/vendor/gifenc.js' );
```

The previous gif.js `setWorkerScript()` setting is replaced by `setLibraryUrl()`.
Sites with a Content Security Policy must permit Blob workers and loading the
chosen library URL inside the worker. CDN loading requires network access on
startup. Starting then stopping before the library is ready cancels recording
without downloading an empty file.

The existing build process produces `dist/plugin.recorder.js` and its minified
version when you next build. Either can replace the source script above.

## Encoding and memory

One worker quantizes and compresses frames while the game runs. Raw pixel buffers
are transferred to it rather than copied. It retains just one indexed frame to
allow its duration to be extended, plus the growing compressed GIF. This avoids
storing the full recording as raw images, but compressed output still uses more
memory as recordings get longer. Each frame gets its own palette so later scenes
and CRT gradients are not restricted to the first frame's colours.

Only one raw frame may be in flight. If encoding is slower than capture, capture
ticks are skipped and the preceding frame is displayed longer. The queue stays
bounded at the expense of a lower effective frame rate under load. Stopping waits
for the in-flight frame, writes the final frame and GIF trailer, then downloads.
Frame durations use `performance.now()` timestamps between successful captures
and through the stop time, so delayed or throttled timers preserve playback
duration. GIF durations are rounded cumulatively to 10 ms; an immediately stopped
final frame has a minimum duration of 10 ms.

`b8.Recorder.start()` and `b8.Recorder.stop()` return whether the action was
accepted. Startup is asynchronous; errors are reported to the browser console and
release the worker so you can retry. Held keys, text fields, and presses while
finishing a download are ignored. Keep the game tab visible: background tabs
throttle capture timers.
