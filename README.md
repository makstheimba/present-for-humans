# Present for humans

Help other people better understand your ideas.

Animated 3D presentations that an AI coding agent builds for you, on three.js. [Watch the demo](https://makstheimba.github.io/present-for-humans/).

## How to use it

Ask your agent to set it up: give it the link to this repo. Then describe what you would like to build. In the presentation, use arrows to move and space to pause.

Tips:

- **Get rid of slop.** When the presentation is done, go through it as if you were presenting it to others. This is how you find the inconsistencies in it. With a few more runs you get rid of the slop and perfect it.
- **Create your own style.** A unique look makes your presentation distinct.

For a bigger presentation, set the model a goal to work towards, so it keeps working on the visuals for a longer time: 30 minutes to 2 hours.

## How it works

[The demo](https://makstheimba.github.io/present-for-humans/) explains it: it is a presentation about this repo, built with this repo. The working details for the agent are in [`.claude/skills/3d-presentation/SKILL.md`](.claude/skills/3d-presentation/SKILL.md).

Building needs Node and Playwright, so the agent can take screenshots. The result is a static folder with three.js vendored: host it anywhere, GitHub Pages included, and whoever watches installs nothing.

## Licence

MIT. three.js is MIT, © three.js authors.
