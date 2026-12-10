// The check loop: an agent at a desk takes a screenshot of a stage, then runs the whole tour as a test.
import { C, ANCHORS, v, box, person, setColor, tex, textTex, fly, at, pop } from '../engine/core.js';
import { platform, monitor } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.loop, N = 12, X = (i) => (i - (N - 1) / 2) * 1.55;
const ASK = textTex(['$ node tools/shot.mjs \\', '    "stage=1&hold" out.png 4'], { size: 40 });
const RUN = textTex(['$ node tools/tour.mjs out', 'stage 1/12 ...', 'stage 2/12 ...', '...', 'stage 12/12 ...', 'OK'], { size: 40 });
let P, desk, tiles, shot;

const tick = (n) => tiles.forEach((t, i) => setColor(t, i < n ? C.green : C.idle));

export default {
  id: 'loop',
  build() {
    P = platform(R, { name: 'Check loop' });
    shot = tex('content/loop/shot.jpg');
    box(6, .2, 2.4, C.desk, 0, 1.5, 1, P.g);
    [-2.7, 2.7].forEach((x) => box(.2, 1.4, 2, C.desk, x, .75, 1, P.g));
    desk = monitor(5, ASK, 0, 3.4, .6, P.g, { stand: false, tilt: .08 });
    person(0, 3.4, C.orange, Math.PI, 1.3, P.g);
    tiles = Array.from({ length: N }, (_, i) => box(1.2, 1, .2, C.idle, X(i), 4.6, P.wallZ + .1, P.g));
  },
  reset() { desk.show(ASK); tick(0); },
  stages: [
    {
      focus: v(R.x, 2, R.z), span: 25, dur: 8,
      run() {
        fly('card', C.yellow, ANCHORS.stages, desk.centre(), { delay: 1.5, dur: 2.2, arc: 9, onDone: () => { desk.show(shot); pop('captured', desk.centre().add(v(0, 2.6, 0))); } });
      },
      done() { desk.show(shot); },
    },
    {
      focus: v(R.x, 2.4, R.z), span: 25, dur: 9,
      run() {
        desk.show(RUN);
        for (let i = 0; i < N; i++) at(1 + i * .45, () => { tick(i + 1); pop('✓', P.world(X(i), 6, P.wallZ + .4), .9); });
        at(1.4 + N * .45, () => pop('OK', desk.centre().add(v(0, 2.6, 0)), 2.5));
      },
      done() { desk.show(RUN); tick(N); },
    },
  ],
};
