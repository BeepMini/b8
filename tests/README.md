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

## Test environment

`helpers/engine.js` creates an isolated engine for each test. It loads real config,
validation, CBOR serialization, Core async bookkeeping, and the requested modules.
Storage is in memory. Event targets use Node's actual event dispatch. Time and
cursor blink intervals are controlled, avoiding sleeps and live timers.

Browser canvas calls are recorded with their coordinates, image identities, and
colours. Fonts supply metadata rather than loading images. Scene tests observe
frame scheduling instead of starting a browser animation loop. These substitutes
allow deterministic checks of engine behavior without asserting on private state.

Browser QA is still needed for actual font/image loading, rendered pixels and
layout, audio, platform keyboard behavior, touch, and canvas implementation quirks.

## Executable TODO regressions

Tests marked with a `todo` reason describe known defects. Their assertions run and
show the desired behavior and actual failure. Node reports them separately from
ordinary failures and does not fail the command solely because a TODO fails.
An exit code of zero therefore means **no unexpected failures**, not that every
known defect has been fixed. Check the `todo` total as well as `pass` and `fail`.

There are currently no outstanding TODO regressions.

Saved inventory, default-state isolation, object tile defaults, autotile
transformations, particle gravity, regex inventory filtering, and text-entry casing
now have fixes and ordinary regression tests. When fixing a defect, remove its `todo`
option and retain its assertion as a normal test.
