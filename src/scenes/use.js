// How to use the repo: describe the story, give the agent a goal and time, rehearse to find slop, restyle.
import { C, v, box, person, setColor, textTex, fly, at, pop } from '../engine/core.js';
import { platform, monitor } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.use, H = [1, 1.7, .8, 2.2, 1.3], BX = (i) => 2 + (i - 2) * 1.7;
const N = 8, TX = (i) => 2 + (i - (N - 1) / 2) * 1.5, YOU = [-12.5, 2];
const STYLES = [
  [C.blue, C.violet, C.green, C.orange, C.yellow],
  [0x17181c, 0x5b5a55, 0x9a978f, 0xe5484d, 0xece7dc],
  [0xf2a65a, 0xd96c4f, 0x8c5e58, 0x5e7c6b, 0xe9d8a6],
];
const CLONE = textTex(['$ git clone github.com/', '    makstheimba/', '    present-for-humans'], { size: 42 });
const ASK = textTex(['> Build a presentation', '  about our product:', '  three ideas, real', '  screenshots, 5 minutes.'], { size: 42 });
const GOAL = textTex(['> Goal: every stage makes', '  its point without me', '  explaining it.', '  Keep working until done.'], { size: 42 });
let P, desk, blocks, ticks, crowd;

const style = (k) => blocks.forEach((b, i) => setColor(b, STYLES[k][i]));
const built = (n) => blocks.forEach((b, i) => (b.visible = i < n));
const tick = (n) => ticks.forEach((t, i) => setColor(t, i < n ? C.green : C.idle));
const audience = (on) => crowd.forEach((c) => (c.visible = on));
const above = (i) => P.world(BX(i), 2.4 + H[i], 1);
const flag = (i) => { setColor(blocks[i], C.red); pop('?', above(i), 1.4); };
const fix = (i) => { style(0); pop('fixed', above(i), 1.2); };

export default {
  id: 'use',
  build() {
    P = platform(R, { name: 'Your presentation' });
    desk = monitor(7, CLONE, -11, 3.3, -2, P.g);
    person(...YOU, C.blue, Math.PI, 1.3, P.g);
    person(-9.5, 2, C.orange, Math.PI, 1.3, P.g);
    P.label('you', YOU[0], 2.7, YOU[1], 'lbl note');
    P.label('agent', -9.5, 2.7, 2, 'lbl note');
    box(10, .3, 4.5, C.desk, 2, 1, 1, P.g);
    [-2.5, 6.5].forEach((x) => box(.3, 1, 4, C.desk, x, .5, 1, P.g));
    blocks = H.map((h, i) => box(1.2, h, 1.2, C.idle, BX(i), 1.15 + h / 2, 1, P.g));
    ticks = Array.from({ length: N }, (_, i) => box(1.1, .7, .2, C.idle, TX(i), 4.8, P.wallZ + .1, P.g));
    P.label('30 min', TX(0), 5.9, P.wallZ + .3, 'lbl note');
    P.label('2 hours', TX(N - 1), 5.9, P.wallZ + .3, 'lbl note');
    crowd = [C.green, C.violet, C.yellow, C.red].map((c, i) => person(11 + (i % 2) * 2, Math.floor(i / 2) * 2.4, c, -Math.PI / 2, 1.1, P.g));
  },
  reset() { P.hide(); desk.show(CLONE); built(0); tick(0); style(0); audience(false); },
  stages: [
    {
      focus: v(R.x - 5, 2, R.z), span: 30, dur: 9,
      run() {
        P.rise(.3);
        at(3, () => pop('Here is my story', P.world(YOU[0], 4.4, YOU[1]), 2.2));
        fly('card', C.blue, P.world(YOU[0], 2.5, YOU[1]), desk.centre(), { delay: 4.2, dur: 1.2, onDone: () => desk.show(ASK) });
      },
      done() { P.show(); desk.show(ASK); },
    },
    {
      focus: v(R.x, 2.5, R.z), span: 34, dur: 9,
      run() {
        desk.show(GOAL);
        for (let i = 0; i < N; i++) at(1 + i * .8, () => { tick(i + 1); built(Math.ceil((i + 1) * blocks.length / N)); });
      },
      done() { desk.show(GOAL); tick(N); built(blocks.length); },
    },
    {
      focus: v(R.x + 5, 2, R.z), span: 28, dur: 10,
      run() {
        audience(true);
        at(1.5, () => flag(1)); at(3.2, () => fix(1));
        at(5, () => flag(3)); at(6.7, () => fix(3));
        at(8, () => pop('clean run', above(2), 2));
      },
      done() { audience(true); },
    },
    {
      focus: v(R.x + 2, 2, R.z + 1), span: 20, dur: 8,
      run() { at(1.5, () => style(1)); at(3.8, () => style(2)); },
      done() { style(2); },
    },
  ],
};
