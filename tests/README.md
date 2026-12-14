# Testing BeepMini

These tests use Node's built-in `node:test` runner and `node:assert/strict`.
They load unbuilt source files, so rebuilding the distribution is unnecessary.

```bash
npm install
npm test
npm run test:canvas
npm run test:coverage
npm run check
node --test tests/input.test.js
node --test --watch tests/*.test.js
```

## Coverage by responsibility

| Test file | Behaviors checked |
| --- | --- |
| `state-inventory.test.js` | Actual CBOR save/load round trips, separate game and checkpoint slots, timestamps, missing/corrupt saves, reactive restored values, inventory bounds, flags, filtering, and reset. |
| `tilemap.test.js` | All sixteen adjacency masks, map edge modes, legacy/default tile data, invalid edits, serialized autotile metadata, transformations, and pixel map drawing. |
| `ecs.test.js` | Unique IDs, reference semantics, queries, component replacement/removal, spatial indexing, ordered/filtered systems, reset, and argument validation. |
| `scenes.test.js` | Switching, initialization redirects, reset during initialization, input cleanup, pause/resume, and empty scenes. |
| `async-scenes.test.js` | Async pause ownership, prior pauses, success/failure cleanup, nested calls, and scene changes during pending operations. |
| `hooks.test.js` | Prototype-related hook names, priority order, removal, and reset. |
| `screenshake.test.js` | Continuous on/off shaking, timed decay, switching modes, reset, offset limits, and validation through the actual renderer. |
| `input.test.js` | Keyboard aliases, event binding, held/pressed/released states, modal queues, nested contexts, async reads, pointer scaling/taps, and desktop text editing. |
| `drawing.test.js` | Repeated characters, rectangle fills, text newlines/escapes, font selection, transparency, pixel coordinates, rotation errors, shape geometry, cursor blink timers, and particles. |
| `core-regressions.test.js` | Ordered decoration rules, autotile edits, colour precedence, bounded update work, backward-compatible prefixes, and earlier state/ECS regressions. |
| `text-box-borders.test.js` | Directional borders, horizontal/vertical fallbacks, custom box definitions, styled boxes, and menu integration. |
| `viewport.test.js` | Clipping and offset setup, nested/error restoration, scoped clearing, supported render paths, validation, and synchronous-only callbacks. |
| `recorder.test.js` | Recorder timing, frame sources, completion/download handling, keyboard toggles, and capture failure recovery. |
| `core-lifecycle.test.js` | Real frame-loop accumulation, capped updates, input/particle updates, stop/restart, scene switches during updates, and async bookkeeping. |
| `canvas-pixels.test.js` | Native canvas checks for all five drawing paths, nested clipping, HUD-safe clearing, error restoration, caller paths, and sprite transparency. |
| `canvas-assets.test.js` | Real PNG decoding, font loading and bundled font assets, palette regeneration, alpha/shading, colour-key transparency, dithering controls, image cropping, screen snapshots, and screenshot scaling. |
| `collision.test.js` | Directional mask composition, tilemap blocking flags during conversion and edits, and autotile connectivity independent of blocking. |
| `animation.test.js` | Exact frame boundaries, fractional speed and long elapsed times, looping/completion, held final frames with completed playback, atomic actor registration, sparse/invalid frames, unusual names, mirroring, explicit starts, tile offsets, delayed effects, outline placement, and error cleanup. |
| `pathfinding.test.js` | A* routes compared with breadth-first distances across 512 maps and larger mazes, reverse routes, changing obstacles, occupied endpoints, thin maps, unreachable goals, boundary handling, argument validation, movement counts, pauses, facing, and syntax consistency. |
| `module-registration.test.js` | Every core module registers alongside the others without scheduling frames or timers. |
| `math-random.test.js` | Distances, easing identities, seeded replay, interval boundaries, weighting, non-mutating shuffles, and continuous coordinate noise. |
| `music-visibility.test.js` | Seeded generation across every style and several lengths, track notation, defaults, playback controls, and deduplicated sleep/wake events using real event dispatch. |
| `passcodes.test.js` | Deterministic codes, secret-key isolation, lookup boundaries, lowercase lookup, validation, and avoiding global-variable leaks. |
| `utilities.test.js` | Argument validation, enumerated interval intersections, rectangle intersection details, serialization, formatting, event routing, and HTTP/network failures. |
| `cart.test.js` | In-memory cartridge round trips, Unicode, filenames, byte preservation, trailer/version/length/checksum corruption, URL transport, and argument validation. |
| `ui-regions.test.js` | Real pointer-input hit detection, half-open boundaries, disabled/empty regions, and single-use taps across frame boundaries; no widget rendering. |
| `public-contracts.test.js` | Font getter results, music playback, keyboard state, mixed-type arguments, and atomic colour/cursor/frame validation. |
| `async-api.test.js` | Async argument matrices, font identities, input/image delegation, controlled waits, dialog options, and sound success/error/exception cleanup. |
| `menu-input.test.js` | Real modal keyboard queues, navigation wrapping, confirmation aliases, invalid/sparse choices, selection bounds/defaults, and typewriter speed. |
| `text-processing.test.js` | Word wrapping, explicit font dimensions, adjacent/trailing/unfinished formatting codes, and 250 generated strings checked against an independent measurement model. |
| `state-validation.test.js` | Malformed but decodable save envelopes, mixed nested data, zero/missing timestamps, and preservation of live state when validation fails. |
| `platform-services.test.js` | Device/touch capability combinations, screenshot shortcut registration/reset, and speech defaults/validation without native browser services. |

The input tests also exercise mobile prompts, cancellation, failures, and wrapped
desktop editing. Tilemap tests compare 720 successive edits against complete map
regeneration, including thin maps and all edge modes. ECS tests compare 160 mixed
entity/component edits against an independent query and spatial-index model.

## Test environment

`helpers/engine.js` creates an isolated engine for each test. It loads real config,
validation, CBOR serialization, Core async bookkeeping, and the requested modules.
Storage is in memory. Event targets use Node's actual event dispatch. Time and
cursor blink intervals are controlled, avoiding sleeps and live timers.

Browser canvas calls are recorded with their coordinates, image identities, and
colours. Fonts supply metadata rather than loading images. Scene tests observe
frame scheduling; Core lifecycle tests run the actual loop with a controlled clock
and animation-frame queue. These substitutes
allow deterministic checks of engine behavior without asserting on private state.

Browser QA is still needed for actual font/image loading, browser rendering and
layout, audio, platform keyboard behavior, touch, and canvas implementation quirks.

## Native Node coverage

`npm run test:coverage` uses Node's built-in V8 coverage support and the same
`node:test` suite. It installs no additional packages and writes no build files.
The command fails if either overall line coverage or function coverage falls below
50%, as well as when a test fails. It has been verified with Node v23.5.0.

Coverage includes config, public APIs, all internal core modules, and the recorder
plugin. Bundled third-party libraries and the separate mapper plugin are excluded.
The all-core registration test discovers internal source files automatically, so
modules without focused tests still appear in the report. Registration checks
module compatibility; it does not initialize a browser game or prove that each
registered function works.

VM scripts use absolute source filenames so Node attributes execution to the
original files, including the specialized regression, viewport, box and recorder
harnesses. The recorder's dynamically generated worker runs in another VM script;
its embedded source ranges are not mapped back to the recorder file. Those ranges
can remain uncovered even though the worker tests execute them.

Read line, branch and function percentages together: V8 line coverage also counts
module setup, comments and static data. The percentage is not a count of verified
behaviors. Native canvas tests use the declared development dependency; the logic
tests can also be run individually without it. No tests need a browser, audio
hardware or network connection once dependencies are installed.

The input matrices include null/undefined, booleans, numeric strings, arrays,
objects, non-finite numbers, BigInt and Symbol values where applicable. Optional
undefined arguments retain their defaults; rejected calls are checked for unwanted
state changes. Text parser probes use VM time limits so a parser freeze fails the
test without freezing the runner.

Menu choices must be a non-empty array of strings with an in-range integer initial
selection. State roots and saved data must be objects rather than arrays or
primitives; nested arrays and mixed primitive values remain supported. Invalid save
envelopes are rejected before replacing live state or its timestamp.

## Native canvas tests

`@napi-rs/canvas` is a development dependency installed by `npm install`. It is used
only in tests and is not included in the browser library or production dependencies.
Canvas tests are now required rather than silently skipped if the package is missing.
Run them alone with `npm run test:canvas`, or as part of `npm test` and
`npm run test:coverage`.

An existing compatible native canvas module can also be selected explicitly:

```bash
BEEP8_CANVAS_MODULE=/absolute/path/to/@napi-rs/canvas npm test
```

An invalid module path fails the run. Tests use generated lossless PNG fixtures,
the bundled font sheets and actual pixel buffers, without requiring a browser or
modifying image assets. They complement browser QA; native Skia rendering does not
prove identical behavior in every browser.

## Executable TODO regressions

Tests marked with a `todo` reason describe known defects. Their assertions run and
show the desired behavior and actual failure. Node reports them separately from
ordinary failures and does not fail the command solely because a TODO fails.
An exit code of zero therefore means **no unexpected failures**, not that every
known defect has been fixed. Check the `todo` total as well as `pass` and `fail`.

There are currently no outstanding TODO regressions. Path pauses retain the
latest direction, zero-count commands leave it unchanged, and initial directions
must contain exactly one cardinal letter. Syntax validation matches complete
commands using the same case and whitespace normalization as parsing. A* returns
`null` for endpoints outside the grid, including identical invalid endpoints.
VFX mirroring and outline colour cleanup also have ordinary regression tests.

Desktop text entry restores
the previous cursor visibility on completion or failure. Canceling a mobile prompt
returns an empty string and releases the input capture context.

Stopping or replacing a frame loop during update or render now ends the old frame
after its callback returns. Remaining simulation steps, presentation, and scheduling
are skipped. Ordinary regression tests check that a replacement scene retains one
scheduled frame and begins updating on its own frame.

Saved inventory, default-state isolation, object tile defaults, autotile
transformations, particle gravity, regex inventory filtering, and text-entry casing
now have fixes and ordinary regression tests. When fixing a defect, remove its `todo`
option and retain its assertion as a normal test.
