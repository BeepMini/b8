# Library source guide

BeepMini uses plain JavaScript namespaces. Source files extend the shared `b8`
object inside an immediately invoked function, which keeps their local state private.
`build.mjs` concatenates these files in dependency order before processing them with
esbuild. Source files are not independent ES modules.

## Finding the implementation

| Area | Files and responsibilities |
| --- | --- |
| Entry points | `b8.js` defines the shared object and usage notes; `config.js` supplies defaults. |
| Public wrappers | `public.js` validates synchronous calls; `public-async.js` exposes promise-based flows. |
| Engine lifecycle | `internal/core.js`, `scene.js`, `render.js`, `intro.js`, and `pageVisibility.js` manage startup, frames, scenes, presentation, and visibility. |
| Graphics and text | `textrenderer.js`, `textRendererFont.js`, `cursorRenderer.js`, `image.js`, and `textmode.js` handle fonts, layout, palette conversion, and artwork. |
| Maps | `tilemap.js` handles symbol grids, ordered decoration rules, autotiles, editing, serialization, and drawing. |
| Animation and effects | `actors.js`, `animation.js`, `vfx.js`, and `particles.js` handle character sheets and visual effects. |
| Input and UI | `input.js`, `virtualJoystick.js`, `menu.js`, and `ui.js` handle keyboard, pointer, touch, and modal interactions. |
| Game data | `ecs.js`, `state.js`, `inventory.js`, `hooks.js`, and `collision.js` manage entities, persistence, interactions, and flags. |
| Algorithms | `astar.js`, `path.js`, `math.js`, and `random.js` provide navigation and numeric helpers. |
| Audio | `music.js` and `sfx.js` wrap the bundled synthesizers. |
| Sharing | `cart.js`, `passcodes.js`, and encoding helpers in `utilities.js` support saved and portable data. |
| Mapper plugin | `plugins/mapper` adds game scenes, actions, entity types, and ECS systems. |
| Supporting code | `libraries` contains bundled dependencies; `ignore` contains archived experiments. |

Calls on `b8.Tilemap`, `b8.ECS`, and other namespaces are directly accessible even
when they have no wrapper in `public.js`. A function declared inside a module's
closure is private to that module.

## Units and data ownership

- Pixel drawing uses `x` and `y`. Text and map positions use `col` and `row`.
- Frame delta time, waits, and gameplay cooldowns use seconds. `Core.getNow()` and
  animation start timestamps use milliseconds; use the same clock for both ends.
- Text widths and box dimensions use columns and rows unless documented otherwise.
- Palette values are numeric colour IDs. Background `-1` is transparent where supported.
- ECS component objects are stored by reference. Move entities with `setLoc()` so
  spatial queries stay synchronized with their location components.
- State initialization copies nested default values. Engine startup restores saved
  inventory and initializes missing counts/flags afterward; `Inventory.reset()`
  remains an explicit request to clear all inventory progress.
- `Tilemap.applyRules()` returns a new symbol grid. It applies all changes from one
  rule before evaluating the next. `createFromArray()` resolves symbols and autotile
  artwork afterward; drawing does not rerun decoration rules.
- A resolved tile array stores character, foreground, background, collision, game
  data, autotile mask, and autotile definition in slots 0–6. Use the `MAP_*`
  constants rather than adding numeric indices to game code.
- `Tilemap.setTile()` updates the map in place and refreshes affected autotile
  neighbours. `auto:` is preferred; `wall:` remains a compatible definition prefix.
- `Tilemap.shift()` and `resize()` return new maps and refresh autotile connections
  against their resulting layout, retaining randomized artwork when masks match.

## Editing conventions

Use tabs, spaces inside function argument lists, and semicolons after assignments
and statements. Preserve existing public names and argument order during cleanup.
Keep named functions documented with their purpose, parameters, units, defaults,
return value, and important side effects. Use `[name=default]` for optional parameters
and property tags for option objects. Comments should explain decisions and constraints,
especially time units, mutation, draw state, and asynchronous lifecycle behavior.

Add explanatory comments when changing code. Keep the implementation simple and use
plain JavaScript; use Reef when reactive DOM UI is needed. Do not reformat vendor,
archived, built, or minified code as part of library maintenance.

## Verification

Run `npm run check` to parse all owned source files without writing build output.
Run `npm test` for the source-level regression suite. Neither command replaces browser
testing of graphics, audio, input, or layout changes. Run `npm run build` separately
when intentionally updating distribution artifacts.

See [the test guide](../tests/README.md) for module coverage, isolated platform
substitutes, and executable TODO regressions that document existing defects.

## Existing Mapper AI limitations

The documentation cleanup preserves current gameplay behavior. In `mapper.ai.js`,
`hasLineOfSight()` currently returns after checking range, bypassing the obstacle
test below it. The `face()` helper passes its source entity ID to `dirTo()`, which
expects a location object; that helper needs a source `Loc` lookup. These are
documented in place for a separate behavior change with targeted tests.
