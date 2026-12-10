import { label } from '../engine/core.js';
import { REGIONS, WIDE } from '../world.js';

const U = REGIONS.use;

export default {
  id: 'finale',
  build() { label('Your presentation', U.x - U.w / 2 + 1, 7.1, U.z - U.d / 2 + .9).center.set(0, .5); },
  stages: [{ ...WIDE, dur: 9, labels: ['stages', 'content', 'loop', 'browser'] }],
};
