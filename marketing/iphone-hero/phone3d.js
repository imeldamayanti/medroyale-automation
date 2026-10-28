import * as THREE from 'three';

// iPhone 17: 149.6 x 71.5 x 8.25 mm, screen 6.3" (66.9 x 145.4 mm). Units = mm.
const W = 71.5, H = 149.6, D = 8.25, R = 11.2;
const SW = 66.9, SH = 145.4, SR = 9.0;
const STAGE_W = 1920, STAGE_H = 1080;

const DEF = { px: 50.5, pz: 6.1, yaw: 4.9, dist: 325.6, pitch: 67.2, fov: 29.5 }; // fitted to ref.webp, IoU 0.955
const SPEC = {
  px:   [-150, 150, 0.1, 'pos X mm'],
  pz:   [-150, 150, 0.1, 'pos Z mm'],
  yaw:  [-90, 90, 0.1, 'yaw °'],
  dist: [150, 900, 1, 'camera dist'],
  pitch:[20, 90, 0.1, 'camera elev °'],
  fov:  [10, 70, 0.1, 'fov °'],
};
let V = { ...DEF };
try { Object.assign(V, JSON.parse(localStorage.getItem('iphone3d') || '{}')); } catch (e) {}

function rrShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y); s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0);
  s.lineTo(x + w, y + h - r); s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2);
  s.lineTo(x + r, y + h); s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI);
  s.lineTo(x, y + r); s.absarc(x + r, y + r, r, Math.PI, 1.5 * Math.PI);
  return s;
}

const stage = document.getElementById('stage');
const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1);
renderer.setSize(STAGE_W, STAGE_H);
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.NoToneMapping;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.VSMShadowMap;
const cv = renderer.domElement;
cv.id = 'c3d';
cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
stage.insertBefore(cv, document.getElementById('phone'));

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(V.fov, STAGE_W / STAGE_H, 5, 3000);

// studio reflections for the metal: dark room, softbox top-right, thin strip left
{
  const env = new THREE.Scene();
  env.background = new THREE.Color(0x050506);
  const glow = (c, i) => new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(i), side: THREE.DoubleSide });
  const box = new THREE.Mesh(new THREE.PlaneGeometry(500, 300), glow(0xffffff, 6));
  box.position.set(380, 420, -300); box.lookAt(0, 0, 0); env.add(box);
  const strip = new THREE.Mesh(new THREE.PlaneGeometry(40, 500), glow(0xbfc6d6, 3));
  strip.position.set(-420, 200, 80); strip.lookAt(0, 0, 0); env.add(strip);
  const floor = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), glow(0x2a2b2e, 0.5));
  floor.rotation.x = -Math.PI / 2; floor.position.y = -60; env.add(floor);
  const pm = new THREE.PMREMGenerator(renderer);
  scene.environment = pm.fromScene(env, 0.03).texture;
}

const key = new THREE.DirectionalLight(0xffffff, 1.4);
key.position.set(420, 600, -320);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
Object.assign(key.shadow.camera, { left: -150, right: 150, top: 150, bottom: -150, near: 100, far: 1500 });
key.shadow.radius = 9; key.shadow.blurSamples = 20; key.shadow.bias = -0.0004;
scene.add(key, key.target);

// ---- phone ----
const phone = new THREE.Group();   // pos/yaw live here, y=0 is the table
const body = new THREE.Group();    // extrude axis Z -> world Y
body.rotation.x = -Math.PI / 2;
phone.add(body);

const BEV = 0.9;
const frameGeo = new THREE.ExtrudeGeometry(rrShape(W - 2 * BEV, H - 2 * BEV, R - BEV), {
  depth: D - 2 * BEV, bevelEnabled: true, bevelThickness: BEV, bevelSize: BEV, bevelSegments: 8, curveSegments: 64,
});
frameGeo.translate(0, 0, BEV);
const metal = new THREE.MeshPhysicalMaterial({ color: 0x2c2d31, metalness: 1, roughness: 0.34, envMapIntensity: 1.5, clearcoat: 0.15 });
const frame = new THREE.Mesh(frameGeo, metal);
frame.castShadow = true;
body.add(frame);

const addPlane = (shape, z, mat) => { const m = new THREE.Mesh(new THREE.ShapeGeometry(shape, 48), mat); m.position.z = z; body.add(m); return m; };
addPlane(rrShape(W - 2.2, H - 2.2, R - 1.1), D + 0.02, new THREE.MeshPhysicalMaterial({ color: 0x050506, roughness: 0.25, metalness: 0 }));

// screen: pure chroma green + white plus markers at the corners
const tex = (() => {
  const c = document.createElement('canvas'); c.width = 1206; c.height = 2622;
  const g = c.getContext('2d');
  g.fillStyle = '#00ff00'; g.fillRect(0, 0, c.width, c.height);
  g.strokeStyle = '#fff'; g.lineWidth = 9;
  const m = 150, s = 45;
  for (const [x, y] of [[m, m], [c.width - m, m], [m, c.height - m], [c.width - m, c.height - m]]) {
    g.beginPath(); g.moveTo(x - s, y); g.lineTo(x + s, y); g.moveTo(x, y - s); g.lineTo(x, y + s); g.stroke();
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t;
})();
const screenShape = rrShape(SW, SH, SR);
const screenGeo = new THREE.ShapeGeometry(screenShape, 48);
{ // uv from shape bounds; canvas y is flipped by flipY default so v = y/SH + .5
  const p = screenGeo.attributes.position, uv = screenGeo.attributes.uv;
  for (let i = 0; i < p.count; i++) uv.setXY(i, p.getX(i) / SW + 0.5, p.getY(i) / SH + 0.5);
}
const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: tex, toneMapped: false }));
screen.position.z = D + 0.04; body.add(screen);

// screen recording (886x1920, ~iPhone 17 aspect); the green plate stays as the key-plate mode
const vid = document.createElement('video');
Object.assign(vid, { src: 'screen.mp4', loop: true, muted: true, playsInline: true, preload: 'auto' });
const vtex = new THREE.VideoTexture(vid); vtex.colorSpace = THREE.SRGBColorSpace;
const svBox = document.getElementById('sv');
function setScreen() {
  const on = svBox.checked;
  screen.material.map = on ? vtex : tex; screen.material.needsUpdate = true;
  if (on) vid.play().catch(() => {}); else vid.pause();
}
svBox.addEventListener('change', setScreen);
document.getElementById('restart').onclick = () => { vid.currentTime = 0; vid.play().catch(() => {}); };
setScreen();
(function tick() { if (svBox.checked) renderer.render(scene, camera); requestAnimationFrame(tick); })();

// dynamic island + lens
const island = addPlane(rrShape(20.8, 6.2, 3.1), D + 0.06, new THREE.MeshBasicMaterial({ color: 0x000000 }));
island.position.y = SH / 2 - 1.8 - 3.1;
const lens = new THREE.Mesh(new THREE.CircleGeometry(1.15, 32), new THREE.MeshPhysicalMaterial({ color: 0x0a0e1c, roughness: 0.1, metalness: 0.2 }));
lens.position.set(5.6, SH / 2 - 1.8 - 3.1, D + 0.08); body.add(lens);

// glass: near-clear coat that only catches reflections
const glass = addPlane(rrShape(W - 2.2, H - 2.2, R - 1.1), D + 0.1,
  new THREE.MeshPhysicalMaterial({ color: 0xffffff, metalness: 0, roughness: 0.03, transparent: true, opacity: 0.10, envMapIntensity: 2.4, clearcoat: 1, clearcoatRoughness: 0.02, depthWrite: false }));

// buttons (y measured from phone centre; +y = top of screen)
const btnMat = metal.clone(); btnMat.roughness = 0.42;
const btn = (side, yc, len) => {
  const m = new THREE.Mesh(new THREE.BoxGeometry(0.9, len, 1.6), btnMat);
  m.position.set(side * (W / 2 + 0.05), yc, D / 2); m.castShadow = true; body.add(m);
};
btn(-1, H / 2 - 26, 8); btn(-1, H / 2 - 41, 11.5); btn(-1, H / 2 - 55, 11.5);
btn(+1, H / 2 - 54, 22); btn(+1, H / 2 - 83, 10);
scene.add(phone);

// shadow catcher + fake contact AO
const catcher = new THREE.Mesh(new THREE.PlaneGeometry(1500, 1500), new THREE.ShadowMaterial({ opacity: 0.6 }));
catcher.rotation.x = -Math.PI / 2; catcher.position.y = 0.02; catcher.receiveShadow = true; scene.add(catcher);
{
  const c = document.createElement('canvas'); c.width = c.height = 256;
  const g = c.getContext('2d'); const gr = g.createRadialGradient(128, 128, 20, 128, 128, 128);
  gr.addColorStop(0, 'rgba(0,0,0,.9)'); gr.addColorStop(.55, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
  const m = new THREE.Mesh(new THREE.PlaneGeometry(W + 22, H + 22), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(c), transparent: true, depthWrite: false }));
  m.rotation.x = -Math.PI / 2; m.position.y = 0.03; phone.add(m);
}

// ---- placement ----
function update() {
  phone.position.set(V.px, 0, V.pz);
  phone.rotation.y = THREE.MathUtils.degToRad(V.yaw);
  const e = THREE.MathUtils.degToRad(V.pitch);
  camera.fov = V.fov; camera.updateProjectionMatrix();
  camera.position.set(0, V.dist * Math.sin(e), V.dist * Math.cos(e));
  camera.lookAt(0, 0, 0);
  glass.visible = !document.body.classList.contains('noglass');
  renderer.render(scene, camera);
  const out = document.getElementById('out3'); if (out) out.textContent = JSON.stringify(V);
  for (const k in SPEC) { const r = document.getElementById('r3_' + k), v = document.getElementById('v3_' + k); if (r) { r.value = V[k]; v.textContent = V[k]; } }
  try { localStorage.setItem('iphone3d', JSON.stringify(V)); } catch (e) {}
}

// controls
const host = document.getElementById('controls3');
for (const k in SPEC) {
  const [mn, mx, st, name] = SPEC[k];
  host.insertAdjacentHTML('beforeend', `<div class="row"><label><span>${name}</span><b id="v3_${k}"></b></label><input type="range" id="r3_${k}" min="${mn}" max="${mx}" step="${st}"></div>`);
  document.getElementById('r3_' + k).addEventListener('input', e => { V[k] = +e.target.value; update(); });
}
document.getElementById('reset3').onclick = () => { V = { ...DEF }; update(); };
document.getElementById('copy3').onclick = () => { try { navigator.clipboard.writeText(JSON.stringify(V)); } catch (e) {} };
document.getElementById('gl').addEventListener('change', update);

// Projection of the screen outline to stage pixels, for fitting to the reference.
function screenOutline() {
  const pts = screenShape.getPoints(24); const out = [];
  phone.updateMatrixWorld(true); camera.updateMatrixWorld(true);
  for (const p of pts) {
    const v = new THREE.Vector3(p.x, p.y, D + 0.04); body.localToWorld(v); v.project(camera);
    out.push([(v.x * 0.5 + 0.5) * STAGE_W, (-v.y * 0.5 + 0.5) * STAGE_H]);
  }
  return out;
}
window.__p3d = { get V() { return V; }, set(v) { V = { ...V, ...v }; update(); }, screenOutline, update, DEF };

update();
