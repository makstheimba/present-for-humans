import { v } from '../engine/core.js';

export default {
  id: 'intro',
  build() {},
  stages: [{ focus: v(0, 1, 1), span: 80, dur: 7, labels: ['stages', 'content', 'loop'] }],
};
