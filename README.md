# Present for humans

Animated 3D presentations that an AI coding agent builds for you. You describe the story; the agent builds a small 3D world, moves a camera through it stage by stage, and checks its own work by looking at screenshots.

The presentation in this repo explains how the repo works: [watch it live](https://makstheimba.github.io/present-for-humans/). Run it, then replace it with yours.

## Run it

Presenting needs nothing installed. The folder is a static site: three.js is vendored, there is no build step.

```bash
python3 -m http.server 8765     # or: node tools/page.mjs
```

Open `http://127.0.0.1:8765/`. Space pauses, ← → change stage, drag to look around, click the bar at the bottom to jump to a chapter.

The tools the agent uses to check its work need Node 20+ and Playwright:

```bash
npm install
npx playwright install chromium
npm test                        # plays every stage, fails on any error
```

## How it works

Five parts make it work.

**1. Stages.** A presentation is a list of scenes, each with stages. A stage says where the camera looks and what plays:

```js
{
  focus: v(-26, 1, 0),   // the point the camera looks at
  span: 26,              // how many world units fit across the screen
  dur: 9,                // seconds before the next stage
  run() { ... },         // play this stage's animation
  done() { ... },        // put the world in this stage's end state, at once
}
```

When the stage changes, every scene's `reset()` runs, then `done()` of every earlier stage, then `run()` of the new one. So any stage can be opened directly (`?stage=4&hold`) and always looks the same. This is what lets an agent work on stage 12 without playing the first eleven.

**2. The check loop.** An agent cannot see a canvas, so two tools show it:

| Command | What it does |
|---|---|
| `node tools/shot.mjs "stage=2&hold" out/a.png 5` | Screenshot of stage 2, five seconds in |
| `node tools/tour.mjs` | Plays every stage, saves a screenshot of each to `out/`, exits 1 on a console error, a failed request or a missing caption |
| `node tools/record.mjs` | Records the whole presentation to `out/tour.webm` (and `.mp4` with ffmpeg) |

Each tool starts its own server and browser.

**3. Content apart from code.** Captions and numbers live in `content/<scene id>/content.json`, images next to them. Changing a caption is a one-line edit that touches no code.

```json
{ "title": "Stages",
  "stages": [{ "cap": "Each stage says where the camera looks",
               "calls": [{ "big": "focus · span", "small": "where the camera looks" }] }] }
```

**4. A small kit.** Scenes are built from a few helpers instead of raw three.js:

| Helper | From | What it makes |
|---|---|---|
| `box`, `add`, `mat`, `glow` | `engine/core.js` | Shapes and materials |
| `label`, `pop` | `engine/core.js` | Text that faces the viewer; `pop` disappears by itself |
| `person` | `engine/core.js` | A simple figure |
| `tex`, `textTex`, `screen` | `engine/core.js` | Pictures: an image file, or lines of text |
| `at`, `fly`, `onTick` | `engine/core.js` | Timing: run later, fly an object from A to B, run every frame |
| `platform` | `engine/kit.js` | A walled floor for one scene; can rise out of the ground |
| `monitor` | `engine/kit.js` | A framed screen showing a picture |
| `pipe` | `engine/kit.js` | A pipe of light between two points |

**5. A map of the world.** `src/world.js` lists where each scene stands. Scenes build only inside their own region, so they never collide and the agent never has to guess coordinates.

## Make your own

1. Tell the agent the story: who watches, the three to six things they should remember, and what real material you have (screenshots, numbers).
2. The agent lays out the world in `src/world.js`, one region per idea.
3. For each scene it writes `src/scenes/<id>.js` and `content/<id>/content.json`, adds the scene to `src/scenes.js`, takes a screenshot and fixes what it sees.
4. It runs `npm test` and commits. One request, one commit.
5. You watch, and ask for changes by stage: "stage 4: the cards fly too fast".

With Claude Code the skill in `.claude/skills/3d-presentation/` loads these steps automatically. For other agents, point them at that file.

## Layout

```
index.html            page shell: caption, numbers, chapter bar, styles
src/world.js          regions: where each scene stands
src/scenes.js         the order of scenes
src/scenes/<id>.js    one scene
src/engine/           runner, helpers, look — rarely needs changes
content/<id>/         captions, numbers and images of one scene
tools/                screenshot, test, record
vendor/three/         three.js r160
```

URL parameters: `stage=N` (0-based) starts there, `hold` stays on it, `speed=3` runs time faster, `only=<scene id>` plays one scene, `pause` starts paused.

## Publish

Any static host works. On GitHub: Settings → Pages → deploy from the `main` branch, root folder.

## Licence

MIT. three.js is MIT, © three.js authors.
