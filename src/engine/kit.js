// Building blocks shared by scenes: a platform to stand a scene on, a framed monitor, a pipe of light.
import { THREE, scene, v, mat, glow, add, box, label, screen, showOn, clock, onTick, fly } from './core.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const ease = (t) => t * t * (3 - 2 * t);
const clamp01 = (x) => Math.min(Math.max(x, 0), 1);

// A walled floor for one scene, at region R = { x, z, w, d, y? }. Add everything to `p.g` in local
// coordinates: the origin is the centre of the floor, +z faces the viewer.
// `hide()` / `show()` set it at once, `rise(delay)` grows it out of the ground.
// Make labels with `p.label()` so they hide with the platform.
export function platform(R, { name, color = 0xbdb0f3, wall = 0x5546c8, wallH = 6 } = {}) {
  const g = new THREE.Group();
  g.position.set(R.x, R.y ?? 0, R.z); scene.add(g);
  add(new RoundedBoxGeometry(R.w, 1.6, R.d, 3, .3), mat(color, { roughness: .95 }), 0, -.82, 0, g);
  box(R.w - 1, .08, R.d - 1, 0xece7dc, 0, .02, 0, g).castShadow = false;
  const p = { g, R, labels: [], t0: null, wallZ: -R.d / 2 + .9, wallH };
  box(R.w - 1, wallH, .5, mat(wall, { roughness: .55 }), 0, wallH / 2, p.wallZ - .25, g);
  const setLabels = (on) => p.labels.forEach((l) => (l.visible = on));
  p.world = (x, y, z) => v(R.x + x, (R.y ?? 0) + y, R.z + z);
  p.label = (text, x, y, z, cls = 'lbl') => { const l = label(text, x, y, z, cls, g); p.labels.push(l); return l; };
  if (name) p.label(name, -R.w / 2 + 1, wallH + 1.1, p.wallZ).center.set(0, .5);
  p.hide = () => { g.visible = false; p.t0 = null; setLabels(false); };
  p.show = () => { g.visible = true; p.t0 = null; g.scale.y = 1; setLabels(true); };
  p.rise = (delay = 0) => { p.hide(); p.t0 = clock.T + delay; };
  onTick((dt, T) => {
    if (p.t0 === null) return;
    const k = clamp01((T - p.t0) / 1.4);
    g.visible = T >= p.t0;
    g.scale.y = Math.max(ease(k), .001);
    if (k === 1) p.show();
  });
  return p;
}

// A framed screen. (x, y, z) is the screen centre; with `stand` a neck reaches down to the parent's floor.
// Returns { g, mesh, w, h, show(texture), centre() → world position }.
export function monitor(w, texture, x, y, z, parent = scene, { aspect = 1.6, tilt = 0, ry = 0, stand = true } = {}) {
  const h = w / aspect, g = new THREE.Group();
  g.position.set(x, y, z); g.rotation.set(-tilt, ry, 0, 'YXZ'); parent.add(g);
  box(w + .26, h + .26, .14, mat(0x17181c, { roughness: .35 }), 0, 0, -.08, g);
  const mesh = screen(w, aspect, texture, 0, 0, 0, g);
  if (stand) {
    const neck = Math.max(y - h / 2 - .1, .1);
    box(Math.min(w * .08, .4), neck, .16, 0x2a2c31, x, neck / 2 + .05, z - .12, parent);
    box(Math.min(w * .35, 2.2), .08, .9, 0x2a2c31, x, .08, z - .05, parent);
  }
  return { g, mesh, w, h, show: (t) => showOn(mesh, t), centre: () => g.getWorldPosition(new THREE.Vector3()) };
}

const uT = { value: 0 };
onTick((dt, T) => (uT.value = T));
// A pipe of light arching between two world points, carrying pulses from `from` to `to`.
// `grow(delay)` draws it in, `on()` / `off()` set it at once, `send()` carries an object through it.
export function pipe(from, to, color, { r = .4, rise = 12 } = {}) {
  const curve = new THREE.CubicBezierCurve3(from, from.clone().add(v(0, rise, 0)), to.clone().add(v(0, rise * .6, 0)), to);
  const m = new THREE.ShaderMaterial({
    uniforms: { uT, uColor: { value: new THREE.Color(color) }, uReveal: { value: 0 }, uLive: { value: 0 } },
    vertexShader: `uniform float uT, uLive; varying float vP, vU, vRim;
      void main(){ vU = uv.x;
        vP = uLive * pow(1. - fract(vU * 4. - uT * .45), 5.);
        vec4 mv = modelViewMatrix * vec4(position + normal * ${r} * vP * .7, 1.);
        vRim = abs(dot(normalize(normalMatrix * normal), normalize(-mv.xyz)));
        gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uReveal; varying float vP, vU, vRim;
      void main(){ if (vU > uReveal) discard;
        float tip = uReveal < .999 ? smoothstep(.04, 0., uReveal - vU) : 0.;
        gl_FragColor = vec4(uColor * (.72 + .45 * vRim + 1.3 * vP + 2. * tip), 1.);
        #include <colorspace_fragment>
      }`,
  });
  const mesh = add(new THREE.TubeGeometry(curve, 120, r, 10), m, 0, 0, 0);
  mesh.castShadow = mesh.receiveShadow = false;
  const ends = [from, to].map((e) => {
    const s = add(new THREE.TorusGeometry(r * 2.2, r * .4, 8, 32), glow(color, 1.6), e.x, e.y + .1, e.z);
    s.rotation.x = Math.PI / 2; s.castShadow = false; return s;
  });
  const p = {
    curve, t0: null,
    off() { p.t0 = null; }, on() { p.t0 = -1e4; }, grow(delay = 0) { p.t0 = clock.T + delay; },
    send(geo, c = color, o = {}) { fly(geo, c, from, to, { dur: 2.6, ...o, curve }); },
  };
  onTick((dt, T) => {
    const age = p.t0 === null ? -1 : T - p.t0;
    mesh.visible = ends[0].visible = age > 0; ends[1].visible = age > 1.8;
    m.uniforms.uReveal.value = ease(clamp01(age / 1.8)); m.uniforms.uLive.value = clamp01((age - 1.8) / .5);
  });
  return p;
}
