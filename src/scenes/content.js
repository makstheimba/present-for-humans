// Words travel from a JSON file to the page: one monitor shows the file, the other the caption it becomes.
import { C, v, textTex, fly, at } from '../engine/core.js';
import { platform, monitor } from '../engine/kit.js';
import { REGIONS } from '../world.js';

const R = REGIONS.content;
const JSON_FILE = ['content/stages/content.json', '', '{ "cap": "Each stage says', '    where the camera looks",', '  "calls": [', '    { "big": "focus · span",', '      "small": "where it looks" } ] }'];
const PAGE = { bg: '#f1efe9', fg: '#17171a', font: 'Helvetica, Arial, sans-serif' };
const EMPTY = textTex([], PAGE);
const FILLED = textTex(['', '', 'Each stage says where', 'the camera looks', '', 'focus · span'], { ...PAGE, size: 62 });
let P, file, page;

export default {
  id: 'content',
  build() {
    P = platform(R, { name: 'Content' });
    file = monitor(7.5, textTex(JSON_FILE, { size: 36 }), -5, 3.4, -1, P.g);
    page = monitor(7.5, EMPTY, 5, 3.4, -1, P.g);
    P.label('content.json', -5, 6.6, -1, 'lbl note');
    P.label('the page', 5, 6.6, -1, 'lbl note');
  },
  reset() { page.show(EMPTY); },
  stages: [
    {
      focus: v(R.x, 2, R.z), span: 25, dur: 8,
      run() {
        for (let i = 0; i < 5; i++) fly('card', C.blue, file.centre(), page.centre(), { delay: 1.2 + i * .35, dur: 1.4, arc: 3 });
        at(3.2, () => page.show(FILLED));
      },
      done() { page.show(FILLED); },
    },
  ],
};
