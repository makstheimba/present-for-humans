# Present for humans

Help other people better understand your ideas.

Animated 3D presentations that an AI coding agent builds for you, on three.js. [Watch the demo](https://makstheimba.github.io/present-for-humans/).

## How to use it

Clone the repo, open it in your coding agent and describe what you would like to build.

```bash
git clone https://github.com/makstheimba/present-for-humans
cd present-for-humans
npm install && npx playwright install chromium   # lets the agent see its own work
node tools/page.mjs                              # opens on http://127.0.0.1:8765/
```

Tips:

- **Set a goal.** Give the model a goal to work towards, so it keeps working on the visuals for a longer time: 30 minutes to 2 hours.
- **Get rid of slop.** When the presentation is done, go through it as if you were presenting it to others. This is how you find the inconsistencies in it. With a few more runs you get rid of the slop and perfect it.
- **Create your own style.** A unique look makes your presentation distinct.

## How it works

[The demo](https://makstheimba.github.io/present-for-humans/) explains it: it is a presentation about this repo, built with this repo. The working details for the agent are in [`.claude/skills/3d-presentation/SKILL.md`](.claude/skills/3d-presentation/SKILL.md).

Presenting needs nothing installed: the folder is a static site with three.js vendored, so any static host works, GitHub Pages included.

## Licence

MIT. three.js is MIT, © three.js authors.
