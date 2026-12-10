// The whole thing is a static folder: a platform rises behind and every scene pipes into the browser on it.
import { C, v, tex, at } from '../engine/core.js';
import { platform, monitor, pipe } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.browser, FROM = ['stages', 'content', 'loop'], COLORS = [C.blue, C.violet, C.green];
let P, pipes;

export default {
  id: 'browser',
  build() {
    P = platform(R, { name: 'Any browser', color: 0xd9d5cb, wall: 0x2a2c31 });
    monitor(11, tex('content/loop/shot.jpg'), 0, 4.2, -1, P.g);
    pipes = FROM.map((id, i) => {
      const S = REGIONS[id];
      return pipe(v(S.x, .1, S.z - S.d / 2 - 1.2), P.world((i - 1) * 9, .1, 3.6), COLORS[i], { rise: 9 });
    });
  },
  reset() { P.hide(); pipes.forEach((p) => p.off()); },
  stages: [
    {
      focus: v(0, 1, -12), span: 84, view: v(.15, .8, 1), dur: 9, labels: FROM,
      run() {
        this.focus.set(0, 1, -12); this.span = 84;
        P.rise(.8); pipes.forEach((p, i) => p.grow(2.4 + i * .5));
        at(5.5, () => { this.focus.set(R.x, 3, R.z); this.span = 30; });
      },
      done() { P.show(); pipes.forEach((p) => p.on()); },
    },
  ],
};
