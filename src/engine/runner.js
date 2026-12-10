// Stage runner: builds every scene, plays their stages in order and frames the camera on each.
// URL: ?stage=N (0-based) starts there, &hold stays on it, &speed=3 runs time faster,
// &only=<scene id> plays one scene, &pause starts paused.
import { THREE, scene, camera, controls, renderer, labels, FOV, clock, flights, events, tickers, clearTransient, content } from './core.js';
import { render } from './look.js';
import SCENES from '../scenes.js';

const q = new URLSearchParams(location.search);
const only = q.get('only');

const cssLabels = () => { const out = new Set(); scene.traverse((o) => o.isCSS2DObject && out.add(o)); return out; };
for (const s of SCENES) {
  const before = cssLabels();
  try { s.build(); } catch (e) { console.error(`[3d] ${s.id} build failed`, e); s.stages = []; }
  s.labels = [...cssLabels()].filter((o) => !before.has(o));
}
const texts = await Promise.all(SCENES.map((s) => content(s.id)));
// A chapter is a run of stages under one title: the scene's `title`, or a stage's own `chapter`.
SCENES.forEach((s, k) => s.stages.forEach((st, i) => {
  const c = texts[k].stages?.[i] ?? {};
  Object.assign(st, { scene: s, cap: c.cap, calls: c.calls ?? [], chapter: c.chapter ?? texts[k].title ?? s.id });
}));
// Only the playing scene's labels show; a stage can list more scenes with `labels: ['id', ...]`.
function showLabels(st) {
  const on = new Set([st.scene.id, ...(st.labels ?? [])]);
  SCENES.forEach((s) => s.labels.forEach((o) => { o.element.style.visibility = on.has(s.id) ? '' : 'hidden'; }));
}
const STAGES = SCENES.filter((s) => !only || s.id === only).flatMap((s) => s.stages);
const dur = () => STAGES[stage].dur ?? 8;

Object.assign(document.body.dataset, { stages: STAGES.length, seconds: STAGES.reduce((n, st) => n + (st.dur ?? 8), 0) });
const SPEED = +(q.get('speed') ?? 1);
let stage = 0, stageT = 0, paused = false, manual = false, snap = true;
controls.addEventListener('start', () => (manual = true));
const DEFAULT_VIEW = new THREE.Vector3(0, 1, 1).normalize();

const bar = document.getElementById('bar');
const CHAPTERS = [];
STAGES.forEach((st, i) => {
  if (CHAPTERS.at(-1)?.title !== st.chapter) CHAPTERS.push({ title: st.chapter, first: i, n: 0 });
  CHAPTERS.at(-1).n++; st.ch = CHAPTERS.at(-1);
});
CHAPTERS.forEach((c) => {
  c.el = bar.appendChild(document.createElement('div'));
  c.el.style.flex = c.n; c.el.innerHTML = '<span></span><b><i></i></b>';
  c.el.firstChild.textContent = c.title;
  c.el.onclick = () => setStage(c.first);
});
const cap = document.getElementById('cap'), calls = document.getElementById('calls');

function safe(what, fn) { try { fn?.(); } catch (e) { console.error(`[3d] ${what}`, e); } }

// Any stage is reachable from any other: reset everything, finish the earlier stages, play this one.
function setStage(n) {
  stage = (n + STAGES.length) % STAGES.length; stageT = 0; manual = false;
  clearTransient();
  SCENES.forEach((s) => safe(`${s.id} reset`, () => s.reset?.()));
  for (let i = 0; i < stage; i++) safe(`stage ${i} done`, () => STAGES[i].done?.());
  const st = STAGES[stage];
  showLabels(st);
  safe(`stage ${stage} run`, () => st.run?.());
  cap.style.opacity = 0;
  setTimeout(() => {
    document.getElementById('num').textContent = st.ch.n > 1 ? `${st.ch.title} · ${stage - st.ch.first + 1}/${st.ch.n}` : st.ch.title;
    document.getElementById('txt').textContent = st.cap;
    cap.style.opacity = 1;
    calls.replaceChildren(...st.calls.map((c) => {
      const el = document.createElement('div'); el.className = 'call';
      el.append(Object.assign(document.createElement('b'), { textContent: c.big }), Object.assign(document.createElement('span'), { textContent: c.small }));
      return el;
    }));
    [...calls.children].forEach((c, i) => setTimeout(() => c.classList.add('on'), 400 + i * 700));
  }, 300);
}

addEventListener('keydown', (e) => {
  if (e.code === 'Space') { paused = !paused; e.preventDefault(); }
  if (e.code === 'ArrowRight') setStage(stage + 1);
  if (e.code === 'ArrowLeft') setStage(stage - 1);
});

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h); labels.setSize(w, h);
  camera.aspect = w / h; camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

const tclock = new THREE.Clock();
const p = new THREE.Vector3(), want = new THREE.Vector3();
function tick() {
  const dt = Math.min(tclock.getDelta(), .05) * SPEED;
  if (!paused) {
    clock.T += dt; stageT += dt;
    if (stageT > dur() && !q.has('hold')) setStage(stage + 1);
    for (const e of events.splice(0).filter((e) => e.t > clock.T || (safe('event', e.fn), false))) events.push(e);
    for (let i = flights.length - 1; i >= 0; i--) {
      const f = flights[i], k = (clock.T - f.t0) / f.dur;
      if (k < 0) continue;
      const t = Math.min(k, 1), e = t * t * (3 - 2 * t);
      if (f.curve) f.curve.getPoint(e, p); else { p.lerpVectors(f.from, f.to, e); p.y += Math.sin(Math.PI * e) * f.arc; }
      f.mesh.position.copy(p); f.mesh.visible = true; f.mesh.rotation.y = e * Math.PI * 2;
      if (k >= 1) { scene.remove(f.mesh); flights.splice(i, 1); safe('flight', f.onDone); }
    }
    tickers.forEach((fn) => safe('ticker', () => fn(dt, clock.T)));
  }
  CHAPTERS.forEach((c) => {
    const k = Math.min(Math.max((stage - c.first + Math.min(stageT / dur(), 1)) / c.n, 0), 1);
    c.el.querySelector('i').style.transform = `scaleX(${k})`;
    c.el.classList.toggle('on', STAGES[stage].ch === c);
  });
  if (!manual && STAGES.length) {
    // Frame the stage: look at `focus` from direction `view`, far enough to fit `span` world units across.
    const st = STAGES[stage], k = snap ? 1 : Math.min(dt * 1.5, 1);
    snap = false;
    const dist = 1.35 * Math.max(st.span / 2 / (Math.tan(FOV * Math.PI / 360) * camera.aspect), st.span * .55);
    controls.target.lerp(st.focus, k);
    want.copy(st.view ?? DEFAULT_VIEW).normalize().multiplyScalar(dist).add(controls.target);
    camera.position.lerp(want, k);
  }
  controls.update();
  render(); labels.render(scene, camera);
  requestAnimationFrame(tick);
}
setStage(+(q.get('stage') ?? 0));
if (q.has('pause')) paused = true;
tick();
