// Shared world, helpers and the global clock. Scenes import from here and never create their own
// renderer, camera or animation loop.
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { CSS2DRenderer, CSS2DObject } from 'three/addons/renderers/CSS2DRenderer.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

export { THREE };

export const C = {
  ink: 0x1d1d1f, floor: 0xece7dc, desk: 0xd6d3ca, white: 0xffffff, idle: 0xc9c6bd,
  blue: 0x2f5bea, orange: 0xff6a3d, green: 0x1fae7a, red: 0xe5484d, yellow: 0xf5b700, violet: 0x6c4cf1,
};

// Named world points a scene publishes in build() for other scenes to aim at.
export const ANCHORS = {};

// A scene's captions and numbers live in content/<id>/content.json, its images next to it.
export const content = (id) => fetch(`content/${id}/content.json`).then((r) => (r.ok ? r.json() : {})).catch(() => ({}));

export const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
document.body.appendChild(renderer.domElement);
export const labels = new CSS2DRenderer();
Object.assign(labels.domElement.style, { position: 'fixed', top: 0 });
document.body.appendChild(labels.domElement);

export const scene = new THREE.Scene();
export const FOV = 36;
export const camera = new THREE.PerspectiveCamera(FOV, 1, 1, 600);
camera.position.set(0, 40, 40);
export const controls = new OrbitControls(camera, labels.domElement);
controls.enableDamping = true;
controls.maxPolarAngle = Math.PI * 0.47;

export const v = (x, y, z) => new THREE.Vector3(x, y, z);
export const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: .78, envMapIntensity: .38, ...o });
export const glow = (c, k = 1.6, o = {}) => mat(c, { emissive: c, emissiveIntensity: k, ...o });
export const add = (geo, m, x, y, z, parent = scene) => {
  const mesh = new THREE.Mesh(geo, m); mesh.position.set(x, y, z);
  mesh.castShadow = mesh.receiveShadow = true; parent.add(mesh); return mesh;
};
// Every box has softly rounded edges; equal sizes share one geometry.
const boxGeos = {};
const boxGeo = (w, h, d) => (boxGeos[`${w}|${h}|${d}`] ??= new RoundedBoxGeometry(w, h, d, 2, Math.min(.05, Math.min(w, h, d) * .45)));
export const box = (w, h, d, c, x, y, z, parent = scene) =>
  add(boxGeo(w, h, d), typeof c === 'number' ? mat(c) : c, x, y, z, parent);
export const setColor = (m, c) => m.material.color.setHex(c);
// A text label that always faces the viewer. `cls`: 'lbl', 'lbl big' or 'lbl note'.
export const label = (text, x, y, z, cls = 'lbl', parent = scene) => {
  const el = document.createElement('div'); el.className = cls; el.textContent = text;
  const o = new CSS2DObject(el); o.position.set(x, y, z); parent.add(o); return o;
};
// A figure `h` tall in colour `c`, turned by `ry`.
const HAIR = [0x3a2c26, 0x4a3426, 0x2a2523, 0x6b4a32];
const headGeo = new THREE.SphereGeometry(.26, 28, 20);
const hairGeo = new THREE.SphereGeometry(.275, 28, 14, 0, Math.PI * 2, 0, Math.PI * .46);
export const person = (x, z, c, ry = 0, h = 1.1, parent = scene) => {
  const g = new THREE.Group(); g.position.set(x, 0, z); g.rotation.y = ry; parent.add(g);
  const body = new THREE.CapsuleGeometry(.31, Math.max(h - .5, .05), 6, 20); body.scale(1, 1, .78);
  add(body, mat(c, { roughness: .9 }), 0, h / 2 + .02, 0, g);
  add(headGeo, mat(0xe8c2a0, { roughness: .6 }), 0, h + .3, 0, g);
  const hair = add(hairGeo, mat(HAIR[Math.abs(Math.round(x * 7 + z * 13)) % HAIR.length], { roughness: .95 }), 0, h + .32, .02, g);
  hair.rotation.x = .55;
  return g;
};

// Image textures. A missing file renders as a grey placeholder with its name, so a scene works
// before its images exist.
const loader = new THREE.TextureLoader();
function placeholder(name) {
  const cv = document.createElement('canvas'); cv.width = 512; cv.height = 320;
  const g = cv.getContext('2d'); g.fillStyle = '#d9d6ce'; g.fillRect(0, 0, 512, 320);
  g.fillStyle = '#8a877f'; g.font = '28px Helvetica'; g.textAlign = 'center'; g.fillText(name, 256, 170);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
export function tex(url) {
  const t = placeholder(url.split('/').pop());
  // dispose: the GPU storage was sized for the placeholder, so the real image needs a fresh upload
  loader.load(url, (img) => { t.image = img.image; t.dispose(); t.needsUpdate = true; }, undefined, () => {});
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
// Lines of text as a texture, for code and notes on a screen.
export function textTex(lines, { size = 44, bg = '#17181c', fg = '#e8e6df', font = 'ui-monospace, Menlo, monospace' } = {}) {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 640;
  const g = cv.getContext('2d'); g.fillStyle = bg; g.fillRect(0, 0, 1024, 640);
  g.fillStyle = fg; g.font = `${size}px ${font}`;
  lines.forEach((l, i) => g.fillText(l, size, size * 1.55 * (i + 1.3)));
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = renderer.capabilities.getMaxAnisotropy();
  return t;
}
// A flat picture `w` world units wide, height from `aspect` (w/h). Swap it with `showOn`.
export function screen(w, aspect, texture, x, y, z, parent = scene) {
  const m = new THREE.Mesh(new THREE.PlaneGeometry(w, w / aspect), new THREE.MeshBasicMaterial({ map: texture, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }));
  m.position.set(x, y, z); parent.add(m); return m;
}
export const showOn = (mesh, texture) => { mesh.material.map = texture; mesh.material.needsUpdate = true; };

// Global clock: everything animates on T, so pause freezes it. Stage code schedules with `at` and `fly`.
export const clock = { T: 0 };
export const flights = [], events = [], pops = [];
// Runs `fn` `t` seconds from now. Cancelled when the stage changes.
export const at = (t, fn) => events.push({ t: clock.T + t, fn });
const geos = { card: new RoundedBoxGeometry(.6, .05, .42, 2, .02), dot: new THREE.SphereGeometry(.16, 20, 14), gem: new THREE.OctahedronGeometry(.24) };
// Flies a small glowing object (geo: 'card' | 'dot' | 'gem' | a geometry) along an arc from → to,
// or along `curve` when given.
export function fly(geo, color, from, to, { delay = 0, dur = 1.2, arc = 2, onDone, curve } = {}) {
  const mesh = add(typeof geo === 'string' ? geos[geo] : geo, glow(color, 1.1), from.x, from.y, from.z);
  mesh.visible = mesh.castShadow = false;
  flights.push({ mesh, from: from.clone(), to: to.clone(), t0: clock.T + delay, dur, arc, onDone, curve });
}
// A short-lived label at a world position.
export function pop(text, pos, life = 1.6, cls = 'pop') {
  const o = label(text, pos.x, pos.y, pos.z, cls); pops.push(o);
  at(life, () => { scene.remove(o); o.element.remove(); });
}
// Per-frame callbacks registered in build(). Receive (dt, T).
export const tickers = [];
export const onTick = (fn) => tickers.push(fn);

export function clearTransient() {
  flights.splice(0).forEach((f) => scene.remove(f.mesh)); events.length = 0;
  pops.splice(0).forEach((o) => { scene.remove(o); o.element.remove(); });
}
