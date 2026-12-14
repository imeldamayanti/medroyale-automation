// Beats 7-10: NO HANDLE · PATIENT ZERO · FLORENCE, 1854 · YOUR TURN  (look A; beat 10 lands in MedRoyale blue)
import * as THREE from "three";
import { materials, world, lens, rbox, pump, keyLight, gasLamp } from "../kit.js";
import { person } from "../people.js";
import { mesh, room, candle, gavel, councilTable, notice, microscope, comma, stopwatch } from "../props.js";
import { ease, clamp, rng, brickTex, paperTex } from "../util.js";
import { look, exterior, SNOW, blinkAt } from "./b01-03.js";
import { interior } from "./b04-06.js";
import { PUMP_POS } from "./s05.js";

const L = THREE.MathUtils.lerp;
const BLUE = "#2044d8";

// ---------- 7a: the council agrees; the gavel comes down ----------
export function s07a(opts, renderer) {
  const { m, scene } = interior(renderer, { fill: 0.6 });
  scene.add(room(m, { w: 9, d: 6, h: 4.2, wall: "#4a3a30", floor: "#3a2a20", wainscot: "#2e231c" }));
  mesh(rbox(1.4, 2.4, 0.12, 0.03), m("#cbbfa8"), [2.4, 2.4, -4.85], null, null, scene);
  mesh(rbox(1.2, 2.2, 0.05, 0.02), m("#2a4b55", { emissive: "#2a4b55", ei: 0.5 }), [2.4, 2.4, -4.8], null, null, scene);
  const tbl = councilTable(m); tbl.position.set(0, 0, -1.2); scene.add(tbl);
  const P = look.pal;
  const looks = [
    { coat: P.coat2, hair: "#3a302a", sideburns: true },
    { coat: "#3a3440", hair: "#e8b48f" },
    { coat: P.coat, hair: "#8a8278", sideburns: true },
    { coat: P.coat3, hair: "#5e4f43" },
  ];
  const cs = looks.map((o, i) => { const p = person(m, look, o); p.group.position.set(-1.65 + i * 1.1, 0.02, -2.0); scene.add(p.group); return p; });
  const gv = gavel(m); gv.scale.setScalar(1.4); cs[2].arms[1].add(gv); gv.position.set(0, -0.6, 0.1); gv.rotation.set(0, 0, Math.PI / 2);
  mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.05, 20), m("#4a2e1e"), [0.62, 0.86, -1.0], null, null, scene);
  const cands = [-2.0, 1.9].map((x) => { const c = candle(m, { i: 6 }); c.position.set(x, 0.84, -1.0); scene.add(c); return c; });
  const snow = person(m, look, SNOW); snow.group.position.set(-1.5, 0, 1.4); snow.group.rotation.y = Math.PI * 0.85; scene.add(snow.group);
  const key = new THREE.SpotLight("#ffbe72", 40, 12, 0.8, 0.85, 1.5); key.position.set(-1.6, 4.0, 2.6); key.target.position.set(0, 1, -1.6);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0006; scene.add(key, key.target);
  const cam = lens(35);
  return {
    scene, camera: cam, exposure: 1.12,
    update(t) {
      const k = ease.inOut2(t / 1.89);
      cam.position.set(L(0.8, 0.6, k), L(1.75, 1.7, k), L(4.6, 4.0, k));
      cam.lookAt(-0.1, 1.05, -1.4);
      // hero: the gavel rises (0.25-0.75 s) and comes down at 0.9 s; the others nod after it
      const up = ease.out3((t - 0.25) / 0.5), down = ease.in3((t - 0.78) / 0.12);
      const raise = up * (1 - down);
      cs.forEach((c, i) => {
        const nod = i === 2 ? 0 : Math.max(0, Math.sin(clamp((t - 1.0 - i * 0.06) / 0.4) * Math.PI)) * 0.2;
        c.pose(i === 2
          ? { armR: [L(-0.9, -2.3, raise), -0.2], armL: [-0.6, 0.3], pitch: 0.05, brow: -0.4, mouth: "flat", blink: blinkAt(t, 21) }
          : { armR: [-0.7, -0.2], armL: [-0.7, 0.2], pitch: 0.12 + nod, yaw: (1.5 - i) * 0.1, brow: i === 1 ? 0.3 : -0.1, mouth: "flat", blink: blinkAt(t, 22 + i) });
      });
      snow.pose({ armL: [-0.2, -0.1], armR: [-0.2, 0.1], pitch: -0.05, mouth: "flat" });
      for (const c of cands) c.userData.flicker(t);
    },
  };
}

// ---------- 7b: a workman lifts the handle off; BY ORDER notice on the wall; no cure flash ----------
export function s07b(opts, renderer) {
  const { m, scene, moon, fc } = exterior(renderer, { seed: 11, z0: 16, len: 70, fogOpts: { n: 14, z: [-6, -40] } });
  moon.target.position.set(4, 0, -14);
  const p = pump(m, look); p.position.copy(PUMP_POS); p.rotation.y = -Math.PI / 2; p.scale.setScalar(1.3); scene.add(p);
  const handle = p.userData.handle;
  const nt = notice(m); nt.position.set(5.66, 2.2, PUMP_POS.z + 1.5); nt.rotation.y = -Math.PI / 2; nt.scale.setScalar(1.25); scene.add(nt);
  const key = keyLight(look, new THREE.Vector3(4.6, 2.0, PUMP_POS.z + 0.6)); key.position.set(1.8, 5.6, PUMP_POS.z + 3.4); key.intensity = 150; scene.add(key, key.target);
  const lamp = gasLamp(m, look); lamp.position.set(3.95, 0.16, -10.6); scene.add(lamp);
  const wk = person(m, look, { hat: "cap", coat: "#4a3b2e" });
  wk.group.position.set(4.25, 0.16, PUMP_POS.z + 2.15); wk.group.rotation.y = Math.PI; scene.add(wk.group);
  const cam = lens(50);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      const k = ease.inOut2(t / 1.89);
      cam.position.set(L(0.2, 0.4, k), L(1.9, 2.0, k), L(PUMP_POS.z + 7.6, PUMP_POS.z + 7.0, k));
      cam.lookAt(4.6, 1.9, PUMP_POS.z + 0.9);
      // hero: tip up (0.15-0.6 s), then the handle slides out of its socket and away (0.6-1.5 s)
      const tip = ease.inOut3((t - 0.15) / 0.45), out = ease.inOut3((t - 0.6) / 0.9);
      handle.rotation.z = L(0, 0.35, tip) - out * 0.25;
      handle.position.set(0.22 + out * 0.55, 2.02 - out * 0.35, 0);
      wk.pose({ armL: [L(-1.3, -1.7, tip) + out * 0.5, 0.25], armR: [L(-1.3, -1.7, tip) + out * 0.5, -0.25], lean: 0.12, pitch: 0.2, brow: 0.2, mouth: "flat", blink: blinkAt(t, 31) });
      wk.group.position.z = PUMP_POS.z + 2.15 + out * 0.45;
      fc.update(t, cam);
    },
  };
}

// ---------- 8a: cross-section: nappy water poured into the cesspit, a metre from the well ----------
export function s08a(opts, renderer) {
  const m = materials(look);
  const { scene, moon } = world(look, renderer);
  scene.fog.density = 0.012;
  moon.intensity = 0.4;
  scene.add(new THREE.HemisphereLight("#9cb6bd", "#3a2a20", 0.9));
  const front = new THREE.DirectionalLight("#ffd9a8", 0.9); front.position.set(-2, 1, 10); scene.add(front);
  const Z0 = -1.2, Z1 = 1.5, D = Z1 - Z0, ZC = (Z0 + Z1) / 2;
  const earth = m("#4b3a2c", { rough: 1 }), earth2 = m("#3f3025", { rough: 1 });
  const block = (x0, x1, y0, y1, mat = earth) => mesh(rbox(x1 - x0, y1 - y0, D, 0.05), mat, [(x0 + x1) / 2, (y0 + y1) / 2, ZC], null, null, scene);
  // earth around the holes: room x[-4.4,-0.8] y[-3.2,0], cesspit x[-2.2,-0.8] y[-4.6,-3.2], well x[0.2,1.4] y[-7,0]
  block(-6, -4.4, -8, 0); block(-4.4, -2.2, -8, -3.2); block(-2.2, -0.8, -8, -4.6); block(-0.8, 0.2, -8, 0, earth2); block(1.4, 6, -8, 0);
  mesh(rbox(12, 8, 0.3, 0.05), earth2, [0, -4, Z0 - 0.15], null, null, scene);
  // basement room: plaster back wall, floor boards with a trap hole, ceiling
  mesh(rbox(3.6, 3.0, 0.1, 0.02), m("#8a7a62"), [-2.6, -1.5, Z0 + 0.05], null, null, scene);
  mesh(rbox(2.3, 0.18, D, 0.03), m("#5a3d28"), [-3.3, -3.11, ZC], null, null, scene);
  mesh(rbox(0.6, 0.18, D, 0.03), m("#5a3d28"), [-1.1, -3.11, ZC], null, null, scene);
  mesh(rbox(3.6, 0.3, D, 0.03), m("#5a3d28"), [-2.6, -0.15, ZC], null, null, scene);
  // cesspit: brick lining + sewage
  const brick = m("#6e4232");
  mesh(rbox(0.12, 1.4, D, 0.02), brick, [-2.14, -3.9, ZC], null, null, scene);
  mesh(rbox(0.12, 1.4, D, 0.02), brick, [-0.86, -3.9, ZC], null, null, scene);
  mesh(rbox(1.4, 0.12, D, 0.02), brick, [-1.5, -4.54, ZC], null, null, scene);
  const sewage = mesh(rbox(1.16, 0.7, D - 0.1, 0.03), m("#5b4425", { rough: 0.3 }), [-1.5, -4.13, ZC], null, null, scene);
  // well: brick ring (back half) + water, pump on top
  const wellBrick = brickTex("#7b4a38", 31, 0.08); wellBrick.wrapS = wellBrick.wrapT = THREE.RepeatWrapping; wellBrick.repeat.set(2, 10);
  mesh(new THREE.CylinderGeometry(0.62, 0.62, 7, 32, 1, true, Math.PI * 0.5, Math.PI), m("#7b4a38", { map: wellBrick, side: THREE.DoubleSide }), [0.8, -3.5, 0.15], null, null, scene);
  mesh(new THREE.CylinderGeometry(0.6, 0.6, 1.4, 32, 1, false, Math.PI * 0.5, Math.PI), m("#2f5560", { rough: 0.15 }), [0.8, -6.3, 0.15], null, null, scene);
  const pp = pump(m, look); pp.position.set(0.8, 0, 0.15); pp.rotation.y = -Math.PI / 2; pp.scale.setScalar(0.85); scene.add(pp);
  // crack through the soil between the pit and the well
  for (const [x, y, rz] of [[-0.55, -4.1, -0.3], [-0.2, -4.35, 0.25], [0.08, -4.6, -0.2]]) mesh(rbox(0.42, 0.035, 0.02, 0.01), m("#1e1712"), [x, y, Z1 + 0.005], [0, 0, rz], null, scene);
  // above ground: house front over the room, street to the right
  const hb = brickTex(look.pal.brick[0], 32, 0.07); hb.wrapS = hb.wrapT = THREE.RepeatWrapping; hb.repeat.set(2, 1.6);
  mesh(rbox(5.2, 3.6, D, 0.05), m(look.pal.brick[0], { map: hb }), [-3.4, 1.8, ZC], null, null, scene);
  mesh(rbox(1.1, 2.3, 0.1, 0.03), m(look.pal.door[1]), [-1.6, 1.15, Z1 + 0.04], null, null, scene);
  mesh(rbox(7, 0.2, D, 0.03), m("#4c4942"), [2.4, -0.1, ZC], null, null, scene);
  mesh(rbox(0.9, 0.5, 0.06, 0.02), m("#18232a"), [-3.4, -0.75, Z0 + 0.12], null, null, scene);
  // inside: woman, washtub with nappies, a line of nappies, a cradle
  const wom = person(m, look, { skirt: true, hat: "bonnet", apron: true });
  wom.group.position.set(-2.55, -3.02, 0.25); wom.group.rotation.y = Math.PI / 2 - 0.3; scene.add(wom.group);
  const bucket = new THREE.Group(); scene.add(bucket);
  mesh(new THREE.CylinderGeometry(0.16, 0.12, 0.28, 18, 1, true), m("#6b4f36", { side: THREE.DoubleSide }), [0, 0, 0], null, null, bucket);
  const stream = mesh(new THREE.CapsuleGeometry(0.045, 1.0, 4, 10), m("#6b5230", { rough: 0.3 }), [0, 0, 0], null, null, scene);
  mesh(new THREE.CylinderGeometry(0.42, 0.34, 0.32, 24), m("#7a5a3a"), [-3.75, -2.86, 0.4], null, null, scene);
  for (let i = 0; i < 4; i++) mesh(rbox(0.26, 0.04, 0.22, 0.015), m("#efe9dc"), [-3.85 + (i % 2) * 0.18, -2.68 + Math.floor(i / 2) * 0.03, 0.32 + (i % 2) * 0.12], [0, i * 0.5, 0.1], null, scene);
  mesh(new THREE.CylinderGeometry(0.006, 0.006, 3.0, 6), m("#3a2a20"), [-2.6, -0.75, -0.3], [0, 0, Math.PI / 2], null, scene);
  for (let i = 0; i < 5; i++) mesh(rbox(0.3, 0.32, 0.02, 0.01), m("#efe9dc"), [-3.7 + i * 0.5, -0.95, -0.3], [0, 0, (i % 2 - 0.5) * 0.08], null, scene);
  mesh(new THREE.CylinderGeometry(0.32, 0.32, 0.8, 20, 1, false, 0, Math.PI), m("#6a4630", { side: THREE.DoubleSide }), [-4.0, -2.75, -0.5], [0, 0, Math.PI / 2], null, scene);
  const lamp = candle(m, { i: 8 }); lamp.position.set(-3.1, -2.9, -0.8); scene.add(lamp);
  const key = new THREE.SpotLight("#ffbe72", 70, 16, 0.75, 0.9, 1.4); key.position.set(-1.0, 3.0, 7.5); key.target.position.set(-1.2, -3.5, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; scene.add(key, key.target);
  const cam = lens(28);
  return {
    scene, camera: cam, exposure: 1.1,
    update(t) {
      // camera cranes down 1.6 m with the poured water
      const k = ease.inOut2(t / 2.94);
      cam.position.set(-1.25, L(-1.3, -2.9, k), 9.6);
      cam.lookAt(-1.25, L(-1.6, -3.3, k), 0);
      lamp.userData.flicker(t);
      // hero: she tips the bucket over the trap hole (0.3-0.8 s); the stream runs 0.7-2.2 s; the pit level rises
      const tip = ease.inOut3((t - 0.3) / 0.5), flow = clamp((t - 0.7) / 0.2) * (1 - clamp((t - 2.0) / 0.2));
      wom.pose({ armR: [-1.0 - tip * 0.6, 0.1], armL: [-1.0 - tip * 0.5, -0.1], lean: 0.25, pitch: 0.35, brow: 0.3, mouth: "flat", blink: blinkAt(t, 41) });
      bucket.position.set(-1.72, -2.25 + tip * 0.08, 0.3);
      bucket.rotation.set(0, 0, -tip * 2.0);
      stream.visible = flow > 0.02;
      stream.position.set(-1.5, -3.0, 0.3);
      stream.scale.set(1, Math.max(0.01, flow), 1);
      sewage.scale.y = 1 + clamp((t - 0.9) / 1.5) * 0.17;
      sewage.position.y = -4.13 + clamp((t - 0.9) / 1.5) * 0.06;
    },
  };
}

// ---------- 8b: macro: brown water seeps through the bricks into the well ----------
export function s08b(opts, renderer) {
  const m = materials(look);
  const { scene, moon } = world(look, renderer);
  scene.background = new THREE.Color("#1a1512");
  scene.fog.density = 0.01;
  moon.intensity = 0.2;
  mesh(rbox(1.9, 2.4, 0.4, 0.04), m("#4b3a2c", { rough: 1 }), [-1.1, 0, 0], null, null, scene);
  const r = rng(51);
  for (let row = -6; row <= 6; row++) {
    if (row === 0) continue;
    mesh(rbox(0.3, 0.14, 0.42, 0.025), m("#7b4a38"), [(r() - 0.5) * 0.01, row * 0.165, 0], [0, 0, (r() - 0.5) * 0.02], null, scene);
  }
  mesh(rbox(0.14, 0.12, 0.42, 0.02), m("#7b4a38"), [-0.085, -0.012, 0], [0, 0, 0.12], null, scene);
  mesh(rbox(0.12, 0.1, 0.42, 0.02), m("#7b4a38"), [0.095, 0.018, 0], [0, 0, -0.1], null, scene);
  mesh(rbox(1.75, 0.09, 0.02, 0.03), m("#2a2018"), [-1.05, 0, 0.205], null, null, scene);
  const waterMat = new THREE.MeshStandardMaterial({ color: "#3f6b74", roughness: 0.15, transparent: true, opacity: 0.88 });
  mesh(rbox(1.6, 2.4, 0.4, 0.03), waterMat, [0.95, 0, 0], null, null, scene);
  const blobs = [];
  for (let i = 0; i < 26; i++) {
    const b = mesh(new THREE.SphereGeometry(0.03 + r() * 0.025, 12, 10), m("#6b4f2a", { rough: 0.35 }), [0, 0, 0.21], null, null, scene);
    blobs.push({ b, ph: r(), dy: (r() - 0.5) * 0.06, spread: [(r() - 0.2) * 0.7, (r() - 0.5) * 0.9] });
  }
  const key = new THREE.SpotLight("#ffbe72", 18, 8, 0.6, 0.9, 1.5); key.position.set(-1.6, 1.8, 3.0); key.target.position.set(0, 0, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); scene.add(key, key.target);
  const cool = new THREE.PointLight("#7fb2bd", 3, 4, 1.5); cool.position.set(1.4, 0.6, 1.4); scene.add(cool);
  const clear = new THREE.Color("#3f6b74"), murky = new THREE.Color("#5e5a3a");
  const cam = lens(85);
  return {
    scene, camera: cam, exposure: 1.12,
    update(t) {
      const k = ease.inOut2(t / 2.94);
      cam.position.set(L(-0.25, -0.05, k), 0.05, L(5.6, 5.0, k));
      cam.lookAt(L(-0.2, 0.05, k), 0, 0);
      // hero: blobs run along the channel, squeeze through the cracked joint and bloom into the well
      for (const o of blobs) {
        const s = clamp((t - o.ph * 1.6) / 1.2);
        if (s <= 0) { o.b.visible = false; continue; }
        o.b.visible = true;
        const x = L(-1.8, 0.15, Math.min(1, s * 1.1));
        const post = clamp((s - 0.88) / 0.12);
        o.b.position.set(x + post * o.spread[0], o.dy * (1 - post) + post * o.spread[1], 0.21);
        o.b.scale.setScalar(L(1, 1.8, post));
      }
      waterMat.color.copy(clear).lerp(murky, clamp((t - 1.0) / 1.8) * 0.75);
    },
  };
}

// ---------- 9a: Florence: Pacini at the microscope -> what he sees ----------
function florenceRoom(m, scene) {
  scene.add(room(m, { w: 7, d: 5, h: 4, wall: "#9a5638", floor: "#5a3a28", wainscot: "#6e3d28" }));
  mesh(rbox(1.5, 1.9, 0.14, 0.04), m("#d9c7a2"), [1.3, 2.0, -3.85], null, null, scene);
  mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.14, 32, 1, false, -Math.PI / 2, Math.PI), m("#d9c7a2"), [1.3, 2.95, -3.85], [Math.PI / 2, 0, 0], null, scene);
  const sky = m("#3b5868", { emissive: "#3b5868", ei: 0.7 });
  mesh(rbox(1.3, 1.8, 0.05, 0.02), sky, [1.3, 2.0, -3.8], null, null, scene);
  mesh(new THREE.CylinderGeometry(0.65, 0.65, 0.05, 32, 1, false, -Math.PI / 2, Math.PI), sky, [1.3, 2.9, -3.8], [Math.PI / 2, 0, 0], null, scene);
  const dome = new THREE.Group(); dome.position.set(1.45, 1.55, -3.76); dome.scale.setScalar(0.42); scene.add(dome);
  const sil = m("#1f2c33", { emissive: "#1f2c33", ei: 0.2 });
  mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.6, 24), sil, [0, 0.3, 0], null, [1, 1, 0.05], dome);
  mesh(new THREE.SphereGeometry(0.72, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), sil, [0, 0.6, 0], null, [1, 1.15, 0.05], dome);
  mesh(new THREE.CylinderGeometry(0.1, 0.14, 0.35, 12), sil, [0, 1.55, 0], null, [1, 1, 0.05], dome);
}
export function s09a(opts, renderer) {
  const { m, scene } = interior(renderer, { fill: 0.7 });
  florenceRoom(m, scene);
  mesh(rbox(1.6, 0.07, 0.85, 0.025), m("#6a4630"), [0, 0.78, 0], null, null, scene);
  mesh(rbox(1.5, 0.7, 0.05, 0.02), m("#5a3a26"), [0, 0.42, 0.36], null, null, scene);
  const mic = microscope(m); mic.scale.setScalar(1.8); mic.position.set(0.05, 0.815, 0.12); scene.add(mic);
  const oil = candle(m, { i: 14, h: 0.12 }); oil.position.set(-0.55, 0.815, -0.1); scene.add(oil);
  const fk = new THREE.SpotLight("#ffc98a", 30, 8, 0.7, 0.9, 1.5); fk.position.set(1.6, 2.4, 2.4); fk.target.position.set(0, 1.1, -0.2); scene.add(fk, fk.target);
  const pac = person(m, look, { hair: "#2e2620", coat: "#6a4a2e", sideburns: true });
  pac.group.position.set(0.05, -0.4, -0.55); scene.add(pac.group);
  for (const s of [-1, 1]) mesh(new THREE.TorusGeometry(0.055, 0.009, 8, 20), m("#b8873e", { metal: 0.6, rough: 0.35 }), [s * 0.088, 0.29, 0.25], null, null, pac.head);
  // the view through the lens: its own small scene
  const view = new THREE.Scene(); view.background = new THREE.Color("#0d0b0a");
  view.add(new THREE.HemisphereLight("#fff4dc", "#3a3020", 1.4));
  const vd = new THREE.DirectionalLight("#fff1d6", 1.6); vd.position.set(1, 2, 4); view.add(vd);
  mesh(new THREE.CircleGeometry(2.2, 64), new THREE.MeshBasicMaterial({ color: "#d9cfae" }), [0, 0, -0.3], null, null, view);
  const bugs = [], r = rng(61);
  for (let i = 0; i < 9; i++) {
    const c = comma(m); c.scale.setScalar(0.42 + r() * 0.12);
    const a = r() * Math.PI * 2, d = Math.sqrt(r()) * 1.4;
    c.position.set(Math.cos(a) * d, Math.sin(a) * d, 0); view.add(c);
    bugs.push({ c, a0: r() * Math.PI * 2, sp: 0.6 + r() * 0.8, base: c.position.clone() });
  }
  const vcam = new THREE.PerspectiveCamera(40, 1080 / 1920, 0.1, 50); vcam.position.set(0, 0, 9.6); vcam.lookAt(0, 0, 0);
  const cam = lens(35);
  const api = {
    scene, camera: cam, exposure: 1.12,
    update(t) {
      oil.userData.flicker(t);
      if (t < 2.55) {
        // hero: push from the room into the eyepiece
        api.scene = scene; api.camera = cam; api.exposure = 1.12;
        const k = ease.in3(t / 2.55);
        cam.position.set(L(1.3, 0.12, k), L(1.55, 1.42, k), L(2.6, 0.35, k));
        cam.lookAt(L(0.0, 0.07, k), L(1.2, 1.3, k), L(-0.2, 0.05, k));
        pac.pose({ armL: [-0.95, 0.2], armR: [-1.0, -0.25], pitch: 0.38, lean: 0.12, brow: L(0, 0.6, clamp(t / 1.2)), mouth: t > 1.4 ? "open" : "flat", blink: blinkAt(t, 51) * 0.5 });
      } else {
        api.scene = view; api.camera = vcam; api.exposure = 1.0;
        const tt = t - 2.55;
        vcam.position.z = L(10.6, 9.4, ease.out3(tt / 1.4));
        for (const b of bugs) {
          b.c.rotation.z = b.a0 + Math.sin(tt * b.sp * 3) * 0.35 + tt * b.sp * 0.4;
          b.c.position.set(b.base.x + Math.sin(tt * b.sp + b.a0) * 0.12, b.base.y + Math.cos(tt * b.sp * 1.3 + b.a0) * 0.12, 0);
        }
      }
    },
  };
  return api;
}

// ---------- 9b: his paper is shelved and gathers dust ----------
export function s09b(opts, renderer) {
  const { m, scene } = interior(renderer, { fill: 0.55 });
  florenceRoom(m, scene);
  const shelf = new THREE.Group(); shelf.position.set(-0.4, 0, -1.6); scene.add(shelf);
  const wood = m("#5a3a26");
  for (const y of [0.4, 1.1, 1.8, 2.5]) mesh(rbox(2.2, 0.06, 0.45, 0.02), wood, [0, y, 0], null, null, shelf);
  for (const x of [-1.1, 1.1]) mesh(rbox(0.06, 2.6, 0.45, 0.02), wood, [x, 1.3, 0], null, null, shelf);
  mesh(rbox(2.2, 2.6, 0.04, 0.02), m("#4a2e1e"), [0, 1.3, -0.21], null, null, shelf);
  const r = rng(71), cols = ["#6b2a24", "#2d3f2f", "#3b3350", "#7a5a2c", "#5a4a2a", "#2e3a48"];
  for (const y of [0.43, 1.13, 1.83, 2.53]) {
    let x = -1.02;
    while (x < 0.98) {
      const w = 0.05 + r() * 0.05, h = 0.42 + r() * 0.2;
      if (!(y === 1.13 && x > -0.15 && x < 0.55)) mesh(rbox(w, h, 0.32, 0.01), m(cols[Math.floor(r() * cols.length)]), [x + w / 2, y + h / 2, 0.02], [0, 0, (r() - 0.5) * 0.04], null, shelf);
      x += w + 0.006;
    }
  }
  // the paper: a tied stack of sheets with a title block (squiggles, no invented title)
  const tex = paperTex("#e8dcbf", 72, (g, w, h) => {
    g.fillStyle = "rgba(40,28,20,0.85)";
    g.fillRect(w * 0.2, h * 0.18, w * 0.6, 26); g.fillRect(w * 0.28, h * 0.26, w * 0.44, 18);
    for (let i = 0; i < 14; i++) g.fillRect(w * 0.15, h * (0.4 + i * 0.035), w * (0.55 + ((i * 37) % 20) / 100), 6);
  });
  const paper = new THREE.Group(); paper.position.set(0.2, 1.13, 0.05); shelf.add(paper);
  for (let i = 0; i < 6; i++) mesh(rbox(0.5, 0.012, 0.36, 0.004), m(i === 5 ? "#ffffff" : "#e3d6b8", i === 5 ? { map: tex } : {}), [(r() - 0.5) * 0.01, 0.008 + i * 0.013, 0], [0, (r() - 0.5) * 0.04, 0], null, paper);
  mesh(rbox(0.04, 0.09, 0.38, 0.01), m("#7a2a22"), [0.08, 0.04, 0], null, null, paper);
  const dust = mesh(rbox(0.52, 0.006, 0.38, 0.003), new THREE.MeshStandardMaterial({ color: "#9a9284", roughness: 1, transparent: true, opacity: 0 }), [0, 0.088, 0], null, null, paper);
  const web = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3([new THREE.Vector3(0.45, 1.8, 0.1), new THREE.Vector3(0.6, 1.5, 0.14), new THREE.Vector3(0.48, 1.25, 0.08)]), 40, 0.003, 4), m("#d8d2c4"));
  shelf.add(web);
  const motes = [];
  for (let i = 0; i < 24; i++) { const s = mesh(new THREE.SphereGeometry(0.004, 6, 4), m("#b8ae9a"), [0, 0, 0], null, null, shelf); motes.push({ s, x: -0.1 + r() * 0.65, z: -0.1 + r() * 0.3, ph: r() }); }
  const beam = new THREE.SpotLight("#ffd29a", 22, 7, 0.32, 0.9, 1.4); beam.position.set(1.4, 3.1, 1.2); beam.target.position.set(-0.2, 1.2, -1.6);
  beam.castShadow = true; beam.shadow.mapSize.set(1024, 1024); scene.add(beam, beam.target);
  const cam = lens(50);
  return {
    scene, camera: cam, exposure: 1.12,
    update(t) {
      // hero: pull back from the paper to the whole forgotten shelf while dust settles and the light fades
      const k = ease.inOut2(t / 4.01);
      cam.position.set(L(-0.1, -0.35, k), L(1.48, 1.45, k), L(-0.55, 1.4, k));
      cam.lookAt(L(-0.2, -0.38, k), L(1.24, 1.32, k), -1.55);
      dust.material.opacity = clamp(t / 3.2) * 0.85;
      web.geometry.setDrawRange(0, Math.floor((web.geometry.index.count * ease.inOut2((t - 0.8) / 2.2)) / 6) * 6);
      beam.intensity = L(22, 9, clamp(t / 4));
      for (const o of motes) { const y = 1.75 - ((t * 0.12 + o.ph) % 1) * 0.62; o.s.position.set(o.x + Math.sin(t + o.ph * 9) * 0.02, y, o.z); }
    },
  };
}

// ---------- 10: YOUR TURN: F2 vs Registrar in MedRoyale blue, a stopwatch ticking evenly ----------
export function s10(opts, renderer) {
  const m = materials(look);
  const scene = new THREE.Scene();
  scene.background = new THREE.Color(BLUE);
  scene.fog = new THREE.FogExp2(BLUE, 0.03);
  scene.add(new THREE.HemisphereLight("#9fb4ff", "#0d1a5a", 0.9));
  mesh(rbox(14, 8, 0.3, 0.05), m(BLUE, { rough: 0.9 }), [0, 3.5, -3], null, null, scene);
  mesh(rbox(14, 0.2, 10, 0.05), m("#1733a8", { rough: 0.9 }), [0, -0.1, 0], null, null, scene);
  mesh(rbox(1.5, 0.08, 0.8, 0.03), m("#f2f2f5", { rough: 0.5 }), [0, 0.78, 0], null, null, scene);
  mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.76, 16), m("#c9ccd1", { metal: 0.6, rough: 0.35 }), [0, 0.38, 0], null, null, scene);
  const sw = stopwatch(m); sw.scale.setScalar(0.62); sw.position.set(0, 1.12, 0.05); sw.rotation.x = -0.12; scene.add(sw);
  const f2 = person(m, look, { coat: "#7fa6e8", trousers: "#7fa6e8", hair: "#3a2a20", skin: "#d9a07a", skin2: "#bf8460" });
  const reg = person(m, look, { coat: "#14215c", trousers: "#14215c", hair: "#1c1a1a", skin: "#f0c5a5", skin2: "#d6a27f" });
  mesh(new THREE.SphereGeometry(0.12, 16, 12), m("#3a2a20"), [0, 0.48, -0.2], null, null, f2.head);
  f2.group.position.set(-0.95, 0, 0); f2.group.rotation.y = Math.PI / 2 - 0.25;
  reg.group.position.set(0.95, 0, 0); reg.group.rotation.y = -Math.PI / 2 + 0.25;
  for (const p of [f2, reg]) { scene.add(p.group); mesh(rbox(0.12, 0.16, 0.015, 0.01), m("#ffffff"), [0.12, 0.98, 0.24], null, null, p.group); }
  const key = new THREE.SpotLight("#fff3e2", 60, 12, 0.6, 0.8, 1.4); key.position.set(0.6, 4.2, 3.2); key.target.position.set(0, 1, 0);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; scene.add(key, key.target);
  const rim = new THREE.DirectionalLight("#6f8cff", 1.2); rim.position.set(0, 3, -4); scene.add(rim);
  const cam = lens(35);
  return {
    scene, camera: cam, exposure: 1.0,
    update(t) {
      // slow push 5%; the characters sit in the upper half, the quiz card covers the lower half
      const k = ease.inOut2(t / 7.21);
      cam.position.set(0, L(1.05, 1.1, k), L(4.3, 4.05, k));
      cam.lookAt(0, L(0.82, 0.88, k), 0);
      // stopwatch: one even tick every 0.5 s (no tick louder or longer: the timing gives nothing away)
      sw.userData.hand.rotation.z = -Math.floor(t * 2) * (Math.PI / 30);
      const lean = ease.out3(t / 1.2) * 0.12;
      f2.pose({ armL: [-0.6, 0.15], armR: [-0.6, -0.15], lean, pitch: 0.05, brow: 0.55, mouth: "worried", blink: blinkAt(t, 61) });
      reg.pose({ armL: [-0.3, 0.2], armR: [-0.3, -0.2], lean: lean * 0.6, pitch: -0.05, brow: -0.45, mouth: "smile", blink: blinkAt(t, 62) });
    },
  };
}
