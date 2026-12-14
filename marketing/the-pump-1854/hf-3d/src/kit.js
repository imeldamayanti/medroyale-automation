// The Pump 3D kit: materials per look, Soho street (terraces, cobbles, lamps), the pump with a removable
// handle, coffin-tile death stacks, fog cards, light rigs and lenses. Units: metres. Street runs along -z.
import * as THREE from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { mergeGeometries } from "three/addons/utils/BufferGeometryUtils.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { rng, puffTex, brickTex, ease, clamp } from "./util.js";

// ---------- lenses ----------
// full-frame equivalent focal length on the LONG (vertical) side of a 9:16 frame: vFOV = 2·atan(18/f)
export function lens(f, near = 0.1, far = 400) {
  const cam = new THREE.PerspectiveCamera(50, 1080 / 1920, near, far);
  cam.filmGauge = 36;
  cam.setFocalLength(f);
  return cam;
}

// ---------- materials ----------
export function materials(look) {
  const cache = new Map();
  const k = look.mat;
  return function m(hex, o = {}) {
    const key = hex + JSON.stringify(o, (kk, v) => (v && v.isTexture ? v.uuid : v));
    if (cache.has(key)) return cache.get(key);
    const color = new THREE.Color(hex);
    let mat;
    const base = { color, map: o.map || null, emissive: o.emissive ? new THREE.Color(o.emissive) : new THREE.Color(0), emissiveIntensity: o.ei ?? 0, side: o.side ?? THREE.FrontSide };
    if (o.basic) mat = new THREE.MeshBasicMaterial({ color, map: o.map || null, transparent: !!o.transparent, opacity: o.opacity ?? 1, depthWrite: o.depthWrite ?? true, fog: o.fog ?? true });
    else if (k.kind === "clay") mat = new THREE.MeshStandardMaterial({ ...base, roughness: o.rough ?? k.rough, metalness: o.metal ?? 0 });
    else if (k.kind === "vinyl") mat = new THREE.MeshPhysicalMaterial({ ...base, roughness: o.rough ?? k.rough, metalness: o.metal ?? 0, clearcoat: o.clearcoat ?? k.clearcoat, clearcoatRoughness: k.clearcoatRough });
    else mat = new THREE.MeshPhysicalMaterial({ ...base, roughness: o.rough ?? k.rough, metalness: o.metal ?? 0, sheen: k.sheen, sheenRoughness: k.sheenRough, sheenColor: color.clone().lerp(new THREE.Color("#ffffff"), 0.35) });
    cache.set(key, mat);
    return mat;
  };
}

// ---------- geometry helpers ----------
export const rbox = (w, h, d, r = 0.06, seg = 2) => new RoundedBoxGeometry(w, h, d, seg, Math.min(r, w / 2.01, h / 2.01, d / 2.01));
const _box = new Map();
export const box = (w, h, d) => {
  const k = `${w},${h},${d}`;
  if (!_box.has(k)) _box.set(k, new THREE.BoxGeometry(w, h, d));
  return _box.get(k);
};
export function lathe(pts, seg = 28) {
  return new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
}
function scaleUV(g, su, sv) {
  const uv = g.attributes.uv;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * su, uv.getY(i) * sv);
  return g;
}

// Collects static geometry per material and merges it: a whole street becomes a dozen draw calls.
export class Bucket {
  constructor() { this.parts = new Map(); this.mats = new Map(); }
  add(mat, geo, pos = [0, 0, 0], rot = [0, 0, 0], scl = [1, 1, 1], parent = null) {
    const m = new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(...rot)), new THREE.Vector3(...scl));
    if (parent) m.premultiply(parent);
    let g = geo.index ? geo.toNonIndexed() : geo.clone();
    for (const a of Object.keys(g.attributes)) if (!["position", "normal", "uv"].includes(a)) g.deleteAttribute(a);
    g.applyMatrix4(m);
    if (!this.parts.has(mat.uuid)) { this.parts.set(mat.uuid, []); this.mats.set(mat.uuid, mat); }
    this.parts.get(mat.uuid).push(g);
  }
  build({ cast = true, receive = true } = {}) {
    const grp = new THREE.Group();
    for (const [id, list] of this.parts) {
      const mesh = new THREE.Mesh(mergeGeometries(list, false), this.mats.get(id));
      mesh.castShadow = cast; mesh.receiveShadow = receive;
      grp.add(mesh);
    }
    return grp;
  }
}
const M4 = (pos, rotY = 0) => new THREE.Matrix4().compose(new THREE.Vector3(...pos), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, rotY, 0)), new THREE.Vector3(1, 1, 1));

// ---------- world: scene, fog, light rig ----------
export function world(look, renderer) {
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(look.bg);
  scene.fog = new THREE.FogExp2(look.fog, look.fogDensity);
  const h = look.hemi;
  scene.add(new THREE.HemisphereLight(h.sky, h.ground, h.i));
  const moon = new THREE.DirectionalLight(look.moon.c, look.moon.i);
  moon.position.set(...look.moon.pos);
  if (look.moon.shadow) {
    moon.castShadow = true;
    moon.shadow.mapSize.set(2048, 2048);
    const c = moon.shadow.camera; c.left = -22; c.right = 22; c.top = 30; c.bottom = -30; c.near = 1; c.far = 120;
    moon.shadow.bias = -0.0004; moon.shadow.normalBias = 0.03; moon.shadow.radius = 4;
  }
  scene.add(moon, moon.target);
  if (look.mat.kind === "vinyl" && renderer) {
    const pm = new THREE.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.32;
  }
  return { scene, moon };
}

export function keyLight(look, target) {
  const k = look.key;
  const s = new THREE.SpotLight(k.c, k.i, k.dist, k.angle, k.pen, k.decay);
  s.position.set(...k.pos);
  s.target.position.copy(target);
  s.castShadow = true;
  s.shadow.mapSize.set(2048, 2048);
  s.shadow.bias = -0.0003; s.shadow.normalBias = 0.02; s.shadow.radius = 5;
  s.shadow.camera.near = 0.5; s.shadow.camera.far = 40;
  return s;
}

// ---------- terraced houses ----------
// facade faces local +z with its front at z = 0; pours parts into the bucket
function house(B, m, look, parent, w, h, seed, opts = {}) {
  const r = rng(seed), P = look.pal, W = look.win;
  const d = 7;
  const brickIdx = Math.floor(r() * P.brick.length);
  const brickHex = P.brick[brickIdx];
  const painted = r() < 0.3;
  const brick = painted ? m(P.paint[Math.floor(r() * P.paint.length)]) : m(brickHex, { map: brickTexCached(brickHex, brickIdx) });
  const facade = scaleUV(rbox(w - 0.05, h, d, 0.12, 3), w / 2.4, h / 2.4);
  B.add(brick, facade, [0, h / 2, -d / 2], [0, 0, 0], [1, 1, 1], parent);
  const trim = m(P.trim), stucco = m(P.stucco), lit = m(W.lit, { emissive: W.lit, ei: W.litI, rough: 0.4 }), dark = m(W.dark, { rough: 0.25 });
  const gf = 3.4;
  if (r() < 0.45) {
    // shop fascia board above the ground floor (blank: no invented signage text)
    B.add(m(P.door[Math.floor(r() * P.door.length)]), rbox(w * 0.9, 0.55, 0.16, 0.04), [0, gf - 0.42, 0.2], [0, 0, 0], [1, 1, 1], parent);
  }
  B.add(stucco, rbox(w - 0.05, gf, 0.14, 0.04), [0, gf / 2, 0.06], [0, 0, 0], [1, 1, 1], parent);
  B.add(trim, rbox(w - 0.02, 0.18, 0.3, 0.05), [0, gf, 0.12], [0, 0, 0], [1, 1, 1], parent);
  // cornice + parapet
  B.add(trim, rbox(w + 0.02, 0.3, 0.42, 0.06), [0, h, 0.14], [0, 0, 0], [1, 1, 1], parent);
  B.add(m(P.parapet), rbox(w - 0.05, 0.85, 0.32, 0.06), [0, h + 0.55, -0.02], [0, 0, 0], [1, 1, 1], parent);
  // chimney stack + pots
  const cx = (r() - 0.5) * 2.2, ch = 1.4 + r() * 0.6;
  B.add(m(P.chimney), rbox(1.5, ch, 0.9, 0.08), [cx, h + 0.4 + ch / 2, -d * 0.45], [0, 0, 0], [1, 1, 1], parent);
  const pots = 2 + Math.floor(r() * 3);
  for (let i = 0; i < pots; i++) {
    B.add(m(P.pot), new THREE.CylinderGeometry(0.11, 0.14, 0.42 + r() * 0.2, 12), [cx - 0.5 + i * (1 / Math.max(1, pots - 1)), h + 0.4 + ch + 0.22, -d * 0.45], [0, 0, 0], [1, 1, 1], parent);
  }
  // windows
  const storeys = Math.round((h - gf) / 3.0);
  const sh = (h - gf - 0.4) / storeys;
  const n = w > 4.8 ? 3 : 2;
  const xs = n === 3 ? [-w * 0.31, 0, w * 0.31] : [-w * 0.22, w * 0.22];
  for (let s = 0; s < storeys; s++) {
    const wh = (s === storeys - 1 ? 0.62 : 0.72) * sh, y = gf + 0.3 + s * sh + sh * 0.5;
    for (const x of xs) {
      const on = r() < W.litShare;
      if (on && opts.litOut) {
        // switchable: dark glass in the bucket, a lit pane in front that the shot can turn off
        window_(B, P, parent, x, y, 1.05, wh, dark, trim);
        opts.litOut.push(new THREE.Matrix4().compose(new THREE.Vector3(x, y, 0.115), new THREE.Quaternion(), new THREE.Vector3(1.05, wh, 1)).premultiply(parent));
      } else window_(B, P, parent, x, y, 1.05, wh, on ? lit : dark, trim);
    }
  }
  // ground floor: door + shop window
  const doorX = (seed % 2 ? -1 : 1) * w * 0.28;
  const doorM = m(P.door[Math.floor(r() * P.door.length)]);
  B.add(doorM, rbox(1.12, 2.3, 0.1, 0.04), [doorX, 1.15 + 0.18, 0.12], [0, 0, 0], [1, 1, 1], parent);
  for (const dx of [-0.66, 0.66]) B.add(trim, rbox(0.16, 2.9, 0.22, 0.04), [doorX + dx, 1.45, 0.14], [0, 0, 0], [1, 1, 1], parent);
  B.add(r() < 0.5 ? lit : dark, new THREE.CylinderGeometry(0.56, 0.56, 0.08, 20, 1, false, -Math.PI / 2, Math.PI), [doorX, 2.66, 0.14], [Math.PI / 2, 0, 0], [1, 1, 1], parent);
  B.add(trim, rbox(1.5, 0.18, 0.5, 0.05), [doorX, 0.09, 0.3], [0, 0, 0], [1, 1, 1], parent);
  B.add(m(P.brass, { metal: 0.6, rough: 0.4 }), new THREE.SphereGeometry(0.05, 10, 8), [doorX + 0.38, 1.25, 0.2], [0, 0, 0], [1, 1, 1], parent);
  window_(B, P, parent, -doorX * 0.92, 1.75, Math.min(2.1, w * 0.4), 1.7, r() < 0.5 ? lit : dark, trim, true);
  if (opts.out) opts.out.door = new THREE.Vector3(doorX, 0, 0.75).applyMatrix4(parent);
}
const _brickTex = new Map();
function brickTexCached(hex, idx) {
  if (!_brickTex.has(hex)) {
    const t = brickTex(hex, 17 + idx, 0.07);
    t.wrapS = t.wrapT = THREE.RepeatWrapping;
    _brickTex.set(hex, t);
  }
  return _brickTex.get(hex);
}

function window_(B, P, parent, x, y, ww, wh, glass, trim, shop = false) {
  const z = 0.08;
  B.add(glass, box(ww, wh, 0.06), [x, y, z], [0, 0, 0], [1, 1, 1], parent);
  const t = 0.1;
  B.add(trim, rbox(ww + t * 2, t, 0.14, 0.03), [x, y + wh / 2 + t / 2, z + 0.03], [0, 0, 0], [1, 1, 1], parent);
  B.add(trim, rbox(ww + t * 2, t, 0.14, 0.03), [x, y - wh / 2 - t / 2, z + 0.03], [0, 0, 0], [1, 1, 1], parent);
  B.add(trim, rbox(t, wh, 0.14, 0.03), [x - ww / 2 - t / 2, y, z + 0.03], [0, 0, 0], [1, 1, 1], parent);
  B.add(trim, rbox(t, wh, 0.14, 0.03), [x + ww / 2 + t / 2, y, z + 0.03], [0, 0, 0], [1, 1, 1], parent);
  // sash bar + glazing bar
  B.add(trim, box(ww, 0.07, 0.1), [x, y + (shop ? 0.25 : 0), z + 0.03], [0, 0, 0], [1, 1, 1], parent);
  B.add(trim, box(0.05, wh, 0.09), [x, y, z + 0.03], [0, 0, 0], [1, 1, 1], parent);
  // lintel + sill
  if (!shop) {
    B.add(trim, rbox(ww + 0.42, 0.24, 0.18, 0.04), [x, y + wh / 2 + 0.24, z + 0.04], [0, 0, 0], [1, 1, 1], parent);
    B.add(trim, rbox(ww + 0.3, 0.1, 0.28, 0.03), [x, y - wh / 2 - 0.14, z + 0.1], [0, 0, 0], [1, 1, 1], parent);
  }
}

/**
 * street(m, look, opts) -> { group, doors: [{pos, side, i, zc}], front }
 * opts: z0 (near end), len, roadHalf (3.5), pave (2.2), seed, gap(side, zc) -> true leaves a hole
 */
export function street(m, look, opts = {}) {
  const { z0 = 14, len = 90, roadHalf = 3.5, pave = 2.2, seed = 11, gap = null, switchable = false } = opts;
  const litOut = switchable ? [] : null;
  const P = look.pal;
  const B = new THREE.Group();
  const bucket = new Bucket();
  const r = rng(seed);
  const front = roadHalf + pave;
  const doors = [];
  for (const side of [-1, 1]) {
    let z = z0;
    let i = 0;
    while (z > z0 - len) {
      const w = 4.4 + r() * 1.4, h = 11.2 + Math.floor(r() * 3) * 0.9 + r() * 0.5;
      const zc = z - w / 2;
      if (!(gap && gap(side, zc))) {
        const par = M4([side * front, 0, zc], side < 0 ? Math.PI / 2 : -Math.PI / 2);
        const out = {};
        house(bucket, m, look, par, w, h, seed * 100 + i * 7 + (side > 0 ? 3 : 0), { out, litOut });
        doors.push({ pos: out.door, side, i, zc });
      }
      z -= w; i++;
    }
  }
  B.add(bucket.build());
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), col = new THREE.Color();
  // ground
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(80, len + 60), m(P.cobble, { rough: 1 }));
  ground.rotation.x = -Math.PI / 2; ground.position.set(0, -0.02, z0 - len / 2); ground.receiveShadow = true;
  B.add(ground);
  // cobbles (instanced, per-instance colour)
  const cw = 0.3, cd = 0.21;
  const nx = Math.floor((roadHalf * 2) / (cw + 0.025)), nz = Math.floor(len / (cd + 0.025));
  const cob = new THREE.InstancedMesh(rbox(cw, 0.1, cd, 0.06, 2), m("#ffffff", { rough: 0.92, clearcoat: 0.15 }), nx * nz);
  let ci = 0;
  for (let iz = 0; iz < nz; iz++) for (let ix = 0; ix < nx; ix++) {
    const x = -roadHalf + (ix + 0.5 + (iz % 2) * 0.5) * (cw + 0.025) - 0.1, zz = z0 - iz * (cd + 0.025);
    if (x > roadHalf - 0.15) { mtx.makeScale(0, 0, 0); cob.setMatrixAt(ci, mtx); cob.setColorAt(ci, col.set(P.cobble)); ci++; continue; }
    q.setFromEuler(new THREE.Euler((r() - 0.5) * 0.05, (r() - 0.5) * 0.12, (r() - 0.5) * 0.05));
    mtx.compose(new THREE.Vector3(x, 0.03 + r() * 0.025, zz), q, new THREE.Vector3(1, 1, 1));
    cob.setMatrixAt(ci, mtx);
    cob.setColorAt(ci, col.set(P.cobble).offsetHSL(0, 0, (r() - 0.5) * P.cobbleVar * 2));
    ci++;
  }
  cob.receiveShadow = true; cob.castShadow = false;
  B.add(cob);
  // pavements: flag slabs + kerb
  for (const side of [-1, 1]) {
    const rows = Math.ceil(len / 1.08);
    const sl = new THREE.InstancedMesh(rbox(1.04, 0.16, 1.04, 0.04), m("#ffffff"), 2 * rows);
    let k = 0;
    for (let iz = 0; iz < rows; iz++) for (let ix = 0; ix < 2; ix++) {
      mtx.compose(new THREE.Vector3(side * (roadHalf + 0.62 + ix * 1.08), 0.08, z0 - iz * 1.08), q.identity(), new THREE.Vector3(1, 1, 1));
      sl.setMatrixAt(k, mtx); sl.setColorAt(k, col.set(P.pave).offsetHSL(0, 0, (r() - 0.5) * 0.06)); k++;
    }
    sl.receiveShadow = true;
    B.add(sl);
    const kerb = new THREE.Mesh(rbox(0.26, 0.22, len, 0.05), m(P.kerb));
    kerb.position.set(side * (roadHalf + 0.02), 0.1, z0 - len / 2); kerb.receiveShadow = true; kerb.castShadow = true;
    B.add(kerb);
  }
  let lights = null;
  if (litOut && litOut.length) {
    // one instanced pane per lit window; lights.set(i, on) switches it
    const W = look.win;
    lights = new THREE.InstancedMesh(new THREE.PlaneGeometry(1, 1), m(W.lit, { emissive: W.lit, ei: W.litI, rough: 0.4 }), litOut.length);
    litOut.forEach((mt, i) => lights.setMatrixAt(i, mt));
    lights.frustumCulled = false;
    lights.userData.mats = litOut;
    lights.userData.set = (i, on) => { lights.setMatrixAt(i, on ? litOut[i] : new THREE.Matrix4().makeScale(0, 0, 0)); lights.instanceMatrix.needsUpdate = true; };
    B.add(lights);
  }
  return { group: B, doors, front, lights };
}

// ---------- gas lamp ----------
export function gasLamp(m, look, withLight = true) {
  const g = new THREE.Group(), P = look.pal, L = look.lamp;
  const iron = m(P.iron, { rough: 0.5 });
  const post = new THREE.Mesh(lathe([[0.16, 0], [0.16, 0.25], [0.1, 0.35], [0.07, 0.5], [0.055, 2.9], [0.09, 3.0], [0.09, 3.1], [0.0, 3.12]]), iron);
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.17, 0.52, 4, 1), m(L.glass, { emissive: L.glass, ei: L.glassI, rough: 0.3 }));
  glass.position.y = 3.4; glass.rotation.y = Math.PI / 4;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.33, 0.28, 4), iron); roof.position.y = 3.8; roof.rotation.y = Math.PI / 4;
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.05, 8, 6), iron); knob.position.y = 3.97;
  const bar = new THREE.Mesh(rbox(0.7, 0.05, 0.05, 0.02), iron); bar.position.y = 2.75;
  for (const o of [post, roof, knob, bar]) { o.castShadow = true; g.add(o); }
  g.add(glass);
  if (withLight) {
    const pl = new THREE.PointLight(L.c, L.i, 16, 1.8);
    pl.position.y = 3.35;
    g.add(pl);
  }
  return g;
}

// ---------- the pump (cast-iron column, spout, trough, removable handle) ----------
export function pump(m, look) {
  const g = new THREE.Group(), P = look.pal;
  const iron = m(P.iron, { rough: 0.48 }), stone = m(P.stone), brass = m(P.brass, { metal: 0.55, rough: 0.42 });
  const add = (geo, mat, pos, rot) => { const o = new THREE.Mesh(geo, mat); o.position.set(...pos); if (rot) o.rotation.set(...rot); o.castShadow = o.receiveShadow = true; g.add(o); return o; };
  add(rbox(1.15, 0.36, 1.15, 0.08), stone, [0, 0.18, 0]);
  add(rbox(0.9, 0.14, 0.9, 0.05), stone, [0, 0.43, 0]);
  add(lathe([
    [0.34, 0], [0.34, 0.12], [0.27, 0.2], [0.23, 0.3], [0.2, 0.5], [0.19, 1.5], [0.22, 1.56], [0.27, 1.62], [0.27, 1.74],
    [0.22, 1.8], [0.2, 2.12], [0.31, 2.18], [0.31, 2.27], [0.22, 2.36], [0.12, 2.46], [0.0, 2.5],
  ], 32), iron, [0, 0.5, 0]);
  add(new THREE.SphereGeometry(0.13, 20, 14), iron, [0, 3.06, 0]);
  add(new THREE.ConeGeometry(0.05, 0.22, 12), iron, [0, 3.26, 0]);
  add(new THREE.TorusGeometry(0.21, 0.035, 10, 32), brass, [0, 2.12, 0], [Math.PI / 2, 0, 0]);
  // spout toward +z
  const sp = new THREE.CatmullRomCurve3([new THREE.Vector3(0, 1.62, 0.12), new THREE.Vector3(0, 1.66, 0.42), new THREE.Vector3(0, 1.5, 0.62), new THREE.Vector3(0, 1.36, 0.68)]);
  add(new THREE.TubeGeometry(sp, 24, 0.075, 14), iron, [0, 0, 0]);
  add(new THREE.TorusGeometry(0.075, 0.025, 8, 18), iron, [0, 1.35, 0.68], [Math.PI / 2, 0, 0]);
  // trough
  add(rbox(0.86, 0.32, 0.56, 0.08), stone, [0, 0.66, 0.74]);
  add(box(0.7, 0.02, 0.4), m(P.water, { rough: 0.12 }), [0, 0.81, 0.74]);
  // handle: pivot on the +x side at 2.0 m, long arm drooping to a brass knob
  const handle = new THREE.Group();
  handle.position.set(0.22, 2.02, 0);
  const hc = new THREE.CatmullRomCurve3([new THREE.Vector3(-0.1, 0, 0), new THREE.Vector3(0.3, 0.06, 0), new THREE.Vector3(0.75, -0.12, 0), new THREE.Vector3(1.08, -0.42, 0)]);
  const arm = new THREE.Mesh(new THREE.TubeGeometry(hc, 28, 0.045, 12), iron);
  const kn = new THREE.Mesh(new THREE.SphereGeometry(0.085, 16, 12), brass); kn.position.set(1.1, -0.45, 0);
  const boss = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 16), iron); boss.rotation.x = Math.PI / 2;
  for (const o of [arm, kn, boss]) { o.castShadow = true; handle.add(o); }
  g.add(handle);
  g.userData.handle = handle;
  return g;
}

// ---------- coffin tiles: Snow's death bars made physical ----------
export function coffinGeo() {
  const s = new THREE.Shape();
  s.moveTo(-0.11, -0.3); s.lineTo(0.11, -0.3); s.lineTo(0.17, 0.16); s.lineTo(0.1, 0.3); s.lineTo(-0.1, 0.3); s.lineTo(-0.17, 0.16); s.closePath();
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.07, bevelEnabled: true, bevelThickness: 0.015, bevelSize: 0.015, bevelSegments: 2 });
  g.rotateX(-Math.PI / 2);
  return g;
}
/**
 * stacks: [{x, z, n, rotY, delay}] -> { mesh, update(t) } ; each tile drops `drop` m in `dur` s, `stagger` s apart
 */
export function coffinStacks(m, look, stacks, { drop = 0.6, tile = 0.105, dur = 0.3, stagger = 0.13, scale = 1 } = {}) {
  const total = stacks.reduce((a, s) => a + s.n, 0);
  const mesh = new THREE.InstancedMesh(coffinGeo(), m(look.pal.coffin, { rough: 0.55 }), Math.max(1, total));
  mesh.castShadow = true; mesh.receiveShadow = true; mesh.frustumCulled = false;
  const mtx = new THREE.Matrix4(), q = new THREE.Quaternion(), v = new THREE.Vector3(), sc = new THREE.Vector3(scale, scale, scale);
  const r = rng(91);
  const jit = [];
  for (const s of stacks) for (let k = 0; k < s.n; k++) jit.push([(r() - 0.5) * 0.05, (r() - 0.5) * 0.05, (r() - 0.5) * 0.25]);
  function update(t) {
    let i = 0;
    for (const s of stacks) {
      for (let k = 0; k < s.n; k++, i++) {
        const t0 = (s.delay ?? 0) + k * stagger;
        const p = clamp((t - t0) / dur);
        const [jx, jz, jr] = jit[i];
        if (p <= 0) { mtx.makeScale(0, 0, 0); mesh.setMatrixAt(i, mtx); continue; }
        const y = 0.17 + k * tile * scale + drop * (1 - ease.in3(p));
        q.setFromEuler(new THREE.Euler(0, (s.rotY ?? 0) + jr, 0));
        mesh.setMatrixAt(i, mtx.compose(v.set(s.x + jx, y, s.z + jz), q, sc));
      }
    }
    mesh.instanceMatrix.needsUpdate = true;
  }
  update(-1);
  return { mesh, update };
}

// ---------- fog cards: layered soft puffs that face the camera and drift ----------
export function fogCards(look, { n = 26, x = [-6, 6], y = [0.3, 4.5], z = [4, -60], size = [7, 14], opacity = [0.12, 0.3], seed = 5, color } = {}) {
  const grp = new THREE.Group();
  const r = rng(seed), tex = puffTex();
  const c = new THREE.Color(color || look.fog).offsetHSL(0, -0.02, 0.06);
  const cards = [];
  for (let i = 0; i < n; i++) {
    const mat = new THREE.MeshBasicMaterial({ color: c, map: tex, transparent: true, opacity: opacity[0] + r() * (opacity[1] - opacity[0]), depthWrite: false, fog: true });
    const s = size[0] + r() * (size[1] - size[0]);
    const mesh = new THREE.Mesh(new THREE.PlaneGeometry(s, s * 0.55), mat);
    const base = new THREE.Vector3(x[0] + r() * (x[1] - x[0]), y[0] + r() * (y[1] - y[0]), z[0] + r() * (z[1] - z[0]));
    mesh.renderOrder = 2;
    cards.push({ mesh, base, speed: 0.12 + r() * 0.2, phase: r() * 10 });
    grp.add(mesh);
  }
  function update(t, cam) {
    for (const cd of cards) {
      cd.mesh.position.set(cd.base.x + Math.sin(cd.phase + t * 0.15) * 0.6 + t * cd.speed, cd.base.y + Math.sin(cd.phase * 2 + t * 0.2) * 0.12, cd.base.z);
      cd.mesh.quaternion.copy(cam.quaternion);
    }
  }
  return { group: grp, update };
}
