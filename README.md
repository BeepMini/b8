# BeepMini Retro Game Engine

[BeepMini](https://beepmini.com/) is a tiny JavaScript game engine for creating retro-style games in the browser.
It's inspired by 8-bit computers of the 1980s, but built with modern web tech.

BeepMini is not an emulator or a locked-down fantasy console. It's a lightweight JavaScript library that gives you the tools of a retro engine while keeping the freedom of the open web.

✅ Open source
✅ Runs in any browser
✅ Simple API
✅ No external plugins or assets required

---

## Features

* **Built-in music** - generate chiptune tracks directly in the browser.
* **Sound effects** - 100+ zzfx sounds included, plus the ability to design your own.
* **Tilemaps** - define maps in JSON or ASCII formats, or use the [map editor](https://beepmini.com/tools/beepmini-map-editor/).
* **Fonts & graphics** - retro textmode fonts and tiles included, or create your own with the [textmode art editor](https://beepmini.com/tools/beepmini-textmode-editor/).
* **Input handling** - unified keyboard + touch controls.
* **Utilities** - inventory, menus, passcodes, ECS, particles, and more.

See the [full feature list](https://beepmini.com/) and try the [examples](https://beepmini.com/examples/).

---

## Getting Started

Download the files in `dist` and `assets` - these are all you need to run BeepMini.

```html
<script src="dist/b8.js"></script>
<script>
	b8.init();
	// your game code here
</script>
```

To develop BeepMini locally:

```bash
npm install
npm run dev   # builds dist/b8.js and watches for changes
npm run build # builds everything for release
```

## Drawing viewports

Use `locate()` to position a viewport and tile counts to size it, like `printBox()`.
The engine converts its clip rectangle to logical canvas pixels. Optional drawing
offsets are independent of the clip and use logical pixels:

```javascript
// Reserve the first two tile rows for the HUD.
const hudHeight = 2 * b8.CONFIG.CHR_HEIGHT;
b8.locate( 0, 2 );
b8.withViewport( b8.CONFIG.SCREEN_COLS, b8.CONFIG.SCREEN_ROWS - 2, () => {
	// The clip is already fixed below the HUD. Start world text at its local origin.
	b8.locate( 0, 0 );
	drawWorld();
}, { offsetY: hudHeight } );

b8.locate( 0, 0 );
drawHud();
```

`withViewport(widthCols, heightRows, draw, options)` scopes sprites, tilemaps,
text, shapes, particles, and other normal canvas drawing. Offsets default to zero;
they are added to the parent's transform after fixing the clip. Child clips are
relative to the incoming drawing coordinates and intersect their parent's clip.
The cursor, colours, selected fonts, and canvas state are restored on return or
error. Drawing already performed remains visible. Zero-sized viewports skip the
callback. Dimensions must be nonnegative; coordinates and offsets must be finite.

Callbacks must be synchronous. Async functions and promise results are rejected;
do not schedule drawing for later inside a viewport. `cls()` fills only the active
intersected clip, even with drawing offsets, and resets the cursor within the
scope. `restoreScreen()` is rejected because its pixel replacement bypasses canvas
clipping. Use it outside viewports. `saveScreen()` still captures the whole screen.

Viewports change drawing only. Screen configuration, camera tracking, simulation,
collision boundaries, and pointer/input coordinates retain their usual behavior.
See [the viewport example](examples/viewport.html) for a world clipped below a HUD.

## Tilemap decoration rules

Apply rules once to the symbol grid before creating the tilemap:

```javascript
// Add a cliff face south of H, but only where the map contains a space.
const rules = [ {
	match: [ [ 'H' ], [ ' ' ] ],
	replace: [ [ null ], [ 'F' ] ]
} ];

const decorated = b8.Tilemap.convertFromText( mapText, rules );
const map = b8.Tilemap.createFromArray( decorated, tiles );
```

Each rule has equally sized rectangular arrays. Strings match or write literal map
symbols, including spaces. In `match`, `null` accepts any existing cell; in
`replace`, it leaves that cell unchanged. Patterns stay within the map boundaries.

Matches for one rule are calculated together, then applied before the next rule.
Later rules can therefore use earlier results. Different replacements targeting
the same cell within one rule cause an error; identical replacements are allowed.
The original grid is preserved. For maps already represented as arrays, use
`b8.Tilemap.applyRules(grid, rules)`. Omitting the rules from `convertFromText()`
converts the text without applying decoration.

Define replacement symbols in `tiles`, just like the original map symbols. Their
`auto:` artwork is resolved by `createFromArray` after all rules finish. Rendering
and `setTile` do not automatically rerun decoration rules.

See [the cliff and shadow example](examples/tilemap-rules.html) for ordered rules,
protected trees, and previews of each generation stage.

## Why is the code prefixed with b8?

To avoid polluting the global namespace, all BeepMini code lives inside a single global object called `b8`. For example, instead of calling `init()`, you call `b8.init()`. This prevents BeepMini's functions and variables from clashing with other libraries or your own code.

The name `b8` was chosen because *BeepMini* starts with "B" and has 8 letters. It's also short and easy to remember.

Originally, the project was called *Beep8*, but another project later used that name. Rather than cause confusion (and since I already owned several domains), I renamed it *BeepMini*. The `b8` prefix remains as a nod to the original name.

---

## Documentation

Full documentation, examples, and tools are available at:
👉 [Comprehensive Docs](https://beepmini.com/docs/)
👉 [Code Examples](https://beepmini.com/examples/)
👉 [Textmode Art Editor](https://beepmini.com/tools/beepmini-textmode-editor/)
👉 [Map Maker](https://beepmini.com/tools/beepmini-map-editor/)
👉 [Example Games](https://beepmini.com/games/)

---

## Development

I build BeepMini using plain old JavaScript with minimal dependencies. I write short notes about development in the [BeepMini Notes collection](https://beepmini.com/notes/).

---

## Contributing

Contributions are welcome! Please see [CONTRIBUTING.md](CONTRIBUTING.md) for guidelines.

---

## Inspired by QX82

BeepMini is a fork of the [QX82](https://github.com/btco/qx82) engine by btco.
For more background, check out the [QX82 site](https://btco.github.io/qx82).

---

## License

BeepMini is free and open source, released under the [MIT License](LICENSE).
