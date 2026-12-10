---
name: 3d-presentation
description: Build or change an animated 3D presentation in this repo (three.js scenes played stage by stage). Use when asked to create a presentation, add or change a scene or stage, change a caption, fix how a stage looks, or record the presentation.
---

# 3D presentation

A presentation is scenes in `src/scenes/`, played in the order of `src/scenes.js`. The scenes in the repo are a demo that explains the repo; replace them with the user's story.

```
index.html            page shell: caption, numbers, chapter bar, styles
src/world.js          regions: where each scene stands
src/scenes.js         the order of scenes
src/scenes/<id>.js    one scene
src/engine/           runner, helpers, look — rarely needs changes
content/<id>/         captions, numbers and images of one scene
tools/                screenshot, test, record
```

## Setting up

Run `npm install` and `npx playwright install chromium` once; the tools below need them. `node tools/page.mjs` serves the presentation on `http://127.0.0.1:8765/` for the user to watch.

## Before building

Ask until you know: who watches, the three to six ideas they should remember, and what real material exists (screenshots, numbers with sources). One idea is one scene. Then lay out `src/world.js`: one region per scene, in story order, about 22 × 14 units each with a 4-unit gap. A scene builds only inside its own region.

## A scene

```js
import { C, v, box, at } from '../engine/core.js';
import { platform } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.demo;
let P, lamp;

export default {
  id: 'demo',                                   // also the folder name in content/
  build() { P = platform(R, { name: 'Demo' }); lamp = box(1, 1, 1, C.idle, 0, .5, 0, P.g); },
  reset() { lamp.material.color.setHex(C.idle); },
  stages: [{
    focus: v(R.x, 1, R.z),                      // the point the camera looks at
    span: 25,                                   // world units that fit across the screen
    dur: 8,                                     // seconds before the next stage
    run() { at(2, () => lamp.material.color.setHex(C.green)); },
    done() { lamp.material.color.setHex(C.green); },
  }],
};
```

Its captions, one entry per stage, in `content/demo/content.json`:

```json
{ "title": "Demo",
  "stages": [{ "cap": "The lamp turns green", "calls": [{ "big": "2 s", "small": "after the stage starts" }] }] }
```

When the stage changes, every scene's `reset()` runs, then `done()` of every earlier stage, then `run()` of the new one. So any stage opens directly and always looks the same. The rules this depends on:

- `build()` creates everything once. `run()` and `done()` only change what exists.
- `reset()` returns the scene to its state before its first stage.
- `done()` sets the end state of its stage at once, with no `at` or `fly`. Where `run()` ends, `done()` must end too, or jumping to a later stage shows a different world than playing to it.
- Schedule with `at` and `fly` only, never `setTimeout`: they follow the pause and are cancelled on stage change.
- Captions go in the content file, never in code. Labels inside the world stay in code.
- A stage shows only its own scene's labels; add `labels: ['other-id']` to show more.
- To move the camera mid-stage, change `this.focus` and `this.span` inside `at`, and set them again at the top of `run()`.

## The kit

| Helper | From | What it makes |
|---|---|---|
| `box`, `add`, `mat`, `glow`, `setColor` | `engine/core.js` | Shapes and materials |
| `label`, `pop` | `engine/core.js` | Text that faces the viewer; `pop` disappears by itself |
| `person` | `engine/core.js` | A simple figure |
| `tex`, `textTex`, `screen` | `engine/core.js` | Pictures: an image file, or lines of text |
| `at`, `fly`, `onTick` | `engine/core.js` | Timing: run later, fly an object from A to B, run every frame |
| `ANCHORS` | `engine/core.js` | World points one scene publishes for another to aim at |
| `platform` | `engine/kit.js` | A walled floor for one scene; can rise out of the ground |
| `monitor` | `engine/kit.js` | A framed screen showing a picture |
| `pipe` | `engine/kit.js` | A pipe of light between two points |

Read the helper's comment in its file for the arguments.

## The loop

You cannot see a canvas, so after every change, look at it:

```bash
node tools/shot.mjs "stage=3&hold" out/s.png 5    # stage 3 (0-based), 5 s in
```

Read the image. Check that what the caption claims is visible, nothing overlaps a label, and nothing is cut by the frame or hidden under the caption area (the bottom third of the screen). Take a second shot near the end of the stage when it animates. A grey box with a file name is an image that failed to load.

Before each commit run `node tools/tour.mjs`. It plays every stage, saves a screenshot of each to `out/`, and exits 1 on a console error, a failed request or a missing caption. It must print `OK`; read at least the screenshots of the stages you touched.

`node tools/record.mjs` records the whole presentation to `out/tour.webm`, and `out/tour.mp4` when ffmpeg is installed.

URL parameters: `stage=N` (0-based) starts there, `hold` stays on it, `speed=3` runs time faster, `only=<scene id>` plays one scene, `pause` starts paused.

## Habits

- One request, one commit. Run the tour first.
- Keep files under 500 lines; split a scene's props into a second file next to it rather than growing the engine.
- Add to `engine/kit.js` only what a second scene needs.
- Numbers shown to an audience need a source. Keep it next to the number in the content folder.
- When the user names a stage ("stage 4"), they count from 1 as the chapter bar does; `?stage=` counts from 0.
- The look is the user's to own: colours live in `C` in `engine/core.js`, the backdrop and light in `engine/look.js`, fonts and caption styles in `index.html`.
