// Where each scene stands: floor centre (x, z) and footprint w × d, in world units.
import { v } from './engine/core.js';

export const REGIONS = {
  stages:  { x: -26, z: 0,   w: 22, d: 14 },
  content: { x: 0,   z: 0,   w: 22, d: 14 },
  loop:    { x: 26,  z: 0,   w: 22, d: 14 },
  browser: { x: 0,   z: -24, w: 30, d: 12 },
};
export const WIDE = { focus: v(0, 1, -7), span: 92, view: v(0, .8, 1) };
