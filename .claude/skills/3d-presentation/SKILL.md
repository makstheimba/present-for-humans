---
name: 3d-presentation
description: Build or change an animated 3D presentation in this repo (three.js scenes played stage by stage). Use when asked to create a presentation, add or change a scene or stage, change a caption, fix how a stage looks, or record the presentation.
---

# 3D presentation

A presentation is scenes in `src/scenes/`, played in the order of `src/scenes.js`. The README explains the parts; this file is the working method.

## Before building

Ask until you know: who watches, the three to six ideas they should remember, and what real material exists (screenshots, numbers with sources). One idea is one scene. Then lay out `src/world.js`: one region per scene, left to right in story order, about 22 × 14 units each with a 4-unit gap.

## A scene

```js
import { C, v, box, at, fly } from '../engine/core.js';
import { platform } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.demo;
let P, lamp;

export default {
  id: 'demo',                                   // also the folder name in content/
  build() { P = platform(R, { name: 'Demo' }); lamp = box(1, 1, 1, C.idle, 0, .5, 0, P.g); },
  reset() { lamp.material.color.setHex(C.idle); },
  stages: [{
    focus: v(R.x, 1, R.z), span: 25, dur: 8,
    run() { at(2, () => lamp.material.color.setHex(C.green)); },
    done() { lamp.material.color.setHex(C.green); },
  }],
};
```

Rules the runner depends on:

- `build()` creates everything once. `run()` and `done()` only change what exists.
- `reset()` returns the scene to its state before its first stage.
- `done()` sets the end state of its stage at once, with no `at` or `fly`. If `run()` ends somewhere, `done()` must end in the same place, or jumping to a later stage shows a different world than playing to it.
- Schedule with `at` and `fly` only, never `setTimeout`: they follow the pause and are cancelled on stage change.
- Captions go in `content/<id>/content.json`, one entry per stage, never in code. Labels inside the world (`label`, `platform` names) stay in code.
- A stage shows only its own scene's labels; add `labels: ['other-id']` to show more.
- To move the camera mid-stage, change `this.focus` and `this.span` inside `at`, and set them again at the top of `run()`.

## The loop

After every change, look at it:

```bash
node tools/shot.mjs "stage=3&hold" out/s.png 5    # stage 3 (0-based), 5 s in
```

Read the image. Check what the caption claims is visible, nothing overlaps a label, and nothing is cut by the frame or hidden under the caption area (the bottom third of the screen). Take a second shot near the end of the stage when it animates. A grey box with a file name is an image that failed to load.

Before each commit run `node tools/tour.mjs` and read at least the screenshots of stages you touched. It must print `OK`.

## Habits

- One request, one commit. Run the tour first.
- Keep files under 500 lines; split a scene's props into a second file next to it rather than growing the engine.
- Add to `engine/kit.js` only what a second scene needs.
- Numbers shown to an audience need a source. Keep it next to the number in the content folder.
- When the user names a stage ("stage 4"), they count from 1 as the chapter bar does; `?stage=` counts from 0.
