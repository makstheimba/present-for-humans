// How to use the repo: ask the agent to set it up and describe the story, then rehearse it to find slop.
import { C, v, box, person, setColor, textTex, fly, at, pop } from '../engine/core.js';
import { platform, monitor } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.use, H = [1, 1.7, .8, 2.2, 1.3], BX = (i) => 2 + (i - 2) * 1.7, YOU = [-12.5, 2];
const COLORS = [C.blue, C.violet, C.green, C.orange, C.yellow];
const SETUP = textTex(['> Set up github.com/', '    makstheimba/', '    present-for-humans'], { size: 42 });
const ASK = textTex(['> Build a presentation', '  about our product:', '  three ideas, real', '  screenshots, 5 minutes.'], { size: 42 });
let P, desk, blocks, crowd;

const clean = () => blocks.forEach((b, i) => setColor(b, COLORS[i]));
const built = (n) => blocks.forEach((b, i) => (b.visible = i < n));
const audience = (on) => crowd.forEach((c) => (c.visible = on));
const above = (i) => P.world(BX(i), 2.4 + H[i], 1);
const flag = (i) => { setColor(blocks[i], C.red); pop('?', above(i), 1.4); };
const fix = (i) => { clean(); pop('fixed', above(i), 1.2); };

export default {
  id: 'use',
  build() {
    P = platform(R, { name: 'Your presentation' });
    desk = monitor(7, SETUP, -11, 3.3, -2, P.g);
    person(...YOU, C.blue, Math.PI, 1.3, P.g);
    person(-9.5, 2, C.orange, Math.PI, 1.3, P.g);
    P.label('you', YOU[0], 2.7, YOU[1], 'lbl note');
    P.label('agent', -9.5, 2.7, 2, 'lbl note');
    box(10, .3, 4.5, C.desk, 2, 1, 1, P.g);
    [-2.5, 6.5].forEach((x) => box(.3, 1, 4, C.desk, x, .5, 1, P.g));
    blocks = H.map((h, i) => box(1.2, h, 1.2, COLORS[i], BX(i), 1.15 + h / 2, 1, P.g));
    crowd = [C.green, C.violet, C.yellow, C.red].map((c, i) => person(11 + (i % 2) * 2, Math.floor(i / 2) * 2.4, c, -Math.PI / 2, 1.1, P.g));
  },
  reset() { P.hide(); desk.show(SETUP); built(0); clean(); audience(false); },
  stages: [
    {
      focus: v(R.x - 3, 2, R.z), span: 32, dur: 8,
      run() {
        P.rise(.3);
        at(2.6, () => pop('Here is my story', P.world(YOU[0], 4.4, YOU[1]), 2));
        fly('card', C.blue, P.world(YOU[0], 2.5, YOU[1]), desk.centre(), { delay: 3.4, dur: 1.2, onDone: () => desk.show(ASK) });
        blocks.forEach((b, i) => at(5 + i * .4, () => built(i + 1)));
      },
      done() { P.show(); desk.show(ASK); built(blocks.length); },
    },
    {
      focus: v(R.x + 4, 2, R.z), span: 28, dur: 8,
      run() {
        audience(true);
        at(1.2, () => flag(1)); at(2.8, () => fix(1));
        at(4, () => flag(3)); at(5.6, () => fix(3));
      },
      done() { audience(true); },
    },
  ],
};
