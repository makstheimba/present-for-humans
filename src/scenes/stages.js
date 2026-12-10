// A row of stage cards and a marker that plays them: first in order, then by jumping to one.
import { THREE, C, ANCHORS, v, box, glow, add, setColor, textTex, at, pop, onTick } from '../engine/core.js';
import { platform, monitor } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.stages, N = 6, Z = 2, X = (i) => (i - (N - 1) / 2) * 3.1, JUMP = 4;
const CODE = ['{', '  focus: v(-26, 1, 0),', '  span: 26,', '  run()  { /* play */ },', '  done() { /* end state */ },', '}'];
let P, cards, marker, target, live;

const paint = (doneTo, now) => {
  live = now;
  cards.forEach((c, i) => setColor(c, i < doneTo ? C.green : i === now ? C.blue : C.idle));
};
const put = (i) => { target = i; marker.position.x = X(i); };

export default {
  id: 'stages',
  build() {
    P = platform(R, { name: 'Stages' });
    cards = Array.from({ length: N }, (_, i) => box(2.3, .3, 3.2, C.idle, X(i), .2, Z, P.g));
    cards.forEach((c, i) => P.label(`${i + 1}`, X(i), .9, Z + 2.2, 'lbl note'));
    marker = add(new THREE.OctahedronGeometry(.5), glow(C.blue), X(0), 2.6, Z, P.g);
    monitor(7, textTex(CODE), 0, 3.4, P.wallZ + .12, P.g, { stand: false });
    ANCHORS.stages = P.world(0, .6, Z);
    onTick((dt, T) => {
      marker.position.x += (X(target) - marker.position.x) * Math.min(dt * 5, 1);
      marker.position.y = 2.6 + Math.sin(T * 3) * .15; marker.rotation.y = T * 2;
      cards.forEach((c, i) => (c.position.y = i === live ? .5 + .08 * Math.sin(T * 6) : .2));
    });
  },
  reset() { put(0); paint(0, -1); },
  stages: [
    {
      focus: v(R.x, 1, R.z), span: 27, dur: 9,
      run() { for (let i = 0; i < N; i++) at(1 + i * 1.1, () => { target = i; paint(i, i); }); },
      done() { put(N - 1); paint(N - 1, N - 1); },
    },
    {
      focus: v(R.x, 1, R.z), span: 27, dur: 9,
      run() {
        put(0); paint(0, -1);
        at(1.5, () => { target = JUMP; pop('reset()', P.world(X(0), 3.6, Z), 1.4); });
        at(2.6, () => { paint(JUMP, -1); pop('done() × 4', P.world(X(1.5), 2.4, Z), 1.8); });
        at(4, () => { paint(JUMP, JUMP); pop('run()', P.world(X(JUMP), 4.2, Z), 2.4); });
      },
      done() { put(JUMP); paint(JUMP, JUMP); },
    },
  ],
};
