# Testing BeepMini

These tests use Node's built-in `node:test` runner and `node:assert/strict`.
They load unbuilt source files, so rebuilding the distribution is unnecessary.

```bash
npm test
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
| `input.test.js` | Keyboard aliases, event binding, held/pressed/released states, modal queues, nested contexts, async reads, pointer scaling/taps, and desktop text editing. |
| `drawing.test.js` | Repeated characters, rectangle fills, text newlines/escapes, font selection, transparency, pixel coordinates, rotation errors, shape geometry, cursor blink timers, and particles. |
| `core-regressions.test.js` | Ordered decoration rules, autotile edits, colour precedence, bounded update work, backward-compatible prefixes, and earlier state/ECS regressions. |
| `text-box-borders.test.js` | Directional borders, horizontal/vertical fallbacks, custom box definitions, styled boxes, and menu integration. |
| `viewport.test.js` | Clipping and offset setup, nested/error restoration, scoped clearing, supported render paths, validation, and synchronous-only callbacks. |
| `recorder.test.js` | Recorder timing, frame sources, completion/download handling, keyboard toggles, and capture failure recovery. |
| `core-lifecycle.test.js` | Real frame-loop accumulation, capped updates, input/particle updates, stop/restart, scene switches during updates, and async bookkeeping. |
| `canvas-pixels.test.js` | Optional native canvas checks for all five drawing paths, nested clipping, HUD-safe clearing, error restoration, caller paths, and sprite transparency. |
| `collision.test.js` | Directional mask composition, tilemap blocking flags during conversion and edits, and autotile connectivity independent of blocking. |
| `animation.test.js` | Exact frame boundaries, fractional speed and long elapsed times, looping/completion, atomic actor registration, sparse/invalid frames, unusual names, mirroring, explicit starts, tile offsets, delayed effects, outline placement, and error cleanup. |
| `pathfinding.test.js` | A* routes compared with breadth-first distances across 512 maps and larger mazes, reverse routes, changing obstacles, occupied endpoints, thin maps, unreachable goals, boundary handling, argument validation, movement counts, pauses, facing, and syntax consistency. |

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

## Optional native canvas tests

Pixel tests use `@napi-rs/canvas` when installed. Without it, those five tests are
explicitly skipped so the ordinary suite stays dependency-free. An existing copy
can also be selected without installing a project dependency:

```bash
BEEP8_CANVAS_MODULE=/absolute/path/to/@napi-rs/canvas npm test
```

An invalid explicit module path fails the run instead of skipping. These tests
use generated glyph images and compare every canvas pixel, without requiring a
browser or changing engine rendering. They complement browser QA.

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
