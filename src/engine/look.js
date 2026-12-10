// The look of the world: studio backdrop, image-based light and a sun whose shadows follow the camera.
import { THREE, scene, camera, controls, renderer } from './core.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

function backdrop() {
  const cv = document.createElement('canvas'); cv.width = 1024; cv.height = 576;
  const g = cv.getContext('2d'), gr = g.createRadialGradient(512, 230, 60, 512, 300, 720);
  gr.addColorStop(0, '#fbfaf7'); gr.addColorStop(.55, '#f1efe9'); gr.addColorStop(1, '#dcd9d0');
  g.fillStyle = gr; g.fillRect(0, 0, 1024, 576);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
}
scene.background = backdrop();
scene.environment = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;

scene.add(new THREE.HemisphereLight(0xffffff, 0xcfc8ba, .42));
const sun = new THREE.DirectionalLight(0xfff4e6, 2.05);
const SUN_FROM = new THREE.Vector3(-24, 30, 12);
sun.castShadow = true;
sun.shadow.mapSize.set(4096, 4096);
sun.shadow.normalBias = .03; sun.shadow.bias = -.0004;
scene.add(sun, sun.target);

export function render() {
  // The shadow frustum tracks what the camera frames, so close-ups get crisp shadows and overviews full cover.
  const half = THREE.MathUtils.clamp(camera.position.distanceTo(controls.target) * .6, 14, 110);
  const sc = sun.shadow.camera;
  if (Math.abs(sc.right - half) > half * .04) {
    Object.assign(sc, { left: -half, right: half, top: half, bottom: -half, near: 1, far: 220 }); sc.updateProjectionMatrix();
  }
  sun.target.position.copy(controls.target);
  sun.position.copy(controls.target).addScaledVector(SUN_FROM, 2.2);
  renderer.render(scene, camera);
}
