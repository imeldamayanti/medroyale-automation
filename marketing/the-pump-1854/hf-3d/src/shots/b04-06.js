// Beats 4-6: THE MAP · ONE PUMP (5b) · THE BREWERY  (look A, Gaslight Clay)
import * as THREE from "three";
import { materials, world, gasLamp, lens, rbox, pump, keyLight } from "../kit.js";
import { person } from "../people.js";
import { mesh, mapTex, room, candle, bottle, desk, bookStack, enamelSign, barrel, tankard, jug, redCross, labelTex } from "../props.js";
import { ease, clamp, rng, brickTex } from "../util.js";
import { look, exterior, SNOW, blinkAt } from "./b01-03.js";
import { PUMP_POS } from "./s05.js";

const L = THREE.MathUtils.lerp;

// interior in look A: teal-slate fill, one warm practical
export function interior(renderer, { fill = 0.35 } = {}) {
  const m = materials(look);
  const { scene, moon } = world(look, renderer);
  scene.background = new THREE.Color("#141c1e");
  scene.fog.density = 0.05;
  moon.intensity = 0.25;
  scene.children.find((o) => o.isHemisphereLight).intensity = fill;
  return { m, scene };
}

// map marks: px on a 1024 sheet -> metres on a sheet of size S centred at the origin (x right, z down the sheet)
const PUMP_PX = [505, 520];
function addressMarks(seed = 3) {
  // addresses along the main street (y 520) both sides, counts fall off with distance from the pump; a few strays elsewhere
  const r = rng(seed), out = [];
  for (let x = 140; x <= 880; x += 34) for (const side of [-1, 1]) {
    const d = Math.abs(x - PUMP_PX[0]) / 1024;
    const n = Math.round(13 * Math.exp(-d / 0.13) * (0.75 + r() * 0.5));
    if (n > 0) out.push({ x, y: 520 + side * 30, side, n });
  }
  for (let i = 0; i < 14; i++) out.push({ x: 120 + r() * 800, y: 160 + r() * 720, side: r() < 0.5 ? -1 : 1, n: 1 + Math.floor(r() * 2) });
  return out;
}
function marksMesh(m, S, y0) {
  const adds = addressMarks();
  const total = adds.reduce((a, b) => a + b.n, 0);
  const inst = new THREE.InstancedMesh(rbox(0.026 * S, 0.004, 0.007 * S, 0.0015), m("#1a1714", { rough: 0.7 }), total);
  inst.frustumCulled = false; inst.castShadow = true;
  const list = [];
  for (const a of adds) for (let k = 0; k < a.n; k++) {
    const x = (a.x / 1024 - 0.5) * S, z = ((a.y + a.side * k * 9.5) / 1024 - 0.5) * S;
    list.push({ mt: new THREE.Matrix4().makeTranslation(x, y0 + 0.002, z), d: Math.abs(a.x - PUMP_PX[0]) + k * 18 + (a.y < 400 || a.y > 640 ? 400 : 0) });
  }
  // reveal order: the pile along the main street grows from the middle; strays last
  list.sort((p, q) => p.d - q.d);
  const Z = new THREE.Matrix4().makeScale(0, 0, 0);
  return {
    mesh: inst, count: list.length, last: (n) => list[Math.max(0, Math.min(list.length - 1, n - 1))].mt,
    show(n) { for (let i = 0; i < list.length; i++) inst.setMatrixAt(i, i < n ? list[i].mt : Z); inst.instanceMatrix.needsUpdate = true; },
  };
}

// ---------- 4a: candlelit desk, Snow marks the map; chloroform bottle in the key ----------
export function s04a(opts, renderer) {
  const { m, scene } = interior(renderer, { fill: 0.7 });
  scene.add(room(m, { w: 7, d: 5, h: 3.6, wall: "#3e4c4b", floor: "#4a3426", wainscot: "#33271f" }));
  mesh(rbox(1.2, 1.6, 0.12, 0.03), m("#cbbfa8"), [1.2, 2.1, -3.85], null, null, scene);
  mesh(rbox(1.0, 1.4, 0.05, 0.02), m("#2a4b55", { emissive: "#2a4b55", ei: 0.6 }), [1.2, 2.1, -3.8], null, null, scene);
  mesh(rbox(1.0, 0.05, 0.08, 0.01), m("#cbbfa8"), [1.2, 2.1, -3.76], null, null, scene);
  scene.add(desk(m));
  const S = 0.62;
  mesh(new THREE.BoxGeometry(S, 0.004, S * 0.78), m("#ffffff", { map: mapTex(), rough: 0.9 }), [-0.05, 0.818, 0.05], [0, 0.12, 0], null, scene);
  const bt = bottle(m); bt.position.set(0.62, 0.815, 0.2); bt.scale.setScalar(1.3); scene.add(bt);
  const cd = candle(m, { i: 20 }); cd.position.set(-0.68, 0.815, -0.12); scene.add(cd);
  const bounce = new THREE.PointLight("#ffb45e", 3.5, 5, 1.6); bounce.position.set(0.4, 1.3, 1.4); scene.add(bounce);
  const bs = bookStack(m, 4); bs.position.set(-0.55, 0.815, 0.25); scene.add(bs);
  mesh(new THREE.CylinderGeometry(0.035, 0.04, 0.05, 14), m("#1d1a17", { rough: 0.3 }), [0.3, 0.84, -0.18], null, null, scene);
  const snow = person(m, look, SNOW);
  snow.group.position.set(0, -0.44, -0.62); scene.add(snow.group);
  mesh(new THREE.CylinderGeometry(0.006, 0.004, 0.17, 8), m("#2a1d14"), [0, -0.6, 0.06], [1.2, 0, 0], null, snow.arms[1]);
  const fill = new THREE.PointLight("#5e8a92", 1.2, 6, 1.6); fill.position.set(1.4, 2.0, -3.2); scene.add(fill);
  const cam = lens(35);
  return {
    scene, camera: cam, exposure: 1.15,
    update(t) {
      const k = ease.inOut2(t / 3.8);
      cam.position.set(L(0.95, 0.85, k), L(1.32, 1.27, k), L(2.5, 2.3, k));
      cam.lookAt(0.0, 1.05, -0.2);
      cd.userData.flicker(t);
      // hero: the pen strikes a mark every ~0.55 s; head follows the pen
      const tap = Math.sin(((t % 0.55) / 0.55) * Math.PI);
      snow.pose({ armR: [-1.15 + tap * 0.08, -0.3 + Math.sin(t * 1.3) * 0.06], armL: [-0.75, 0.25], pitch: 0.3, yaw: 0.12 + Math.sin(t * 1.3) * 0.05, lean: 0.15, brow: -0.35, mouth: "flat", blink: blinkAt(t, 3) * 0.4 });
    },
  };
}

// ---------- 4b: top-down on the map: the marks pile up along one street ----------
export function s04b(opts, renderer) {
  const { m, scene } = interior(renderer, { fill: 0.4 });
  scene.add(desk(m, { w: 2.2, d: 1.4 }));
  const S = 0.92;
  mesh(new THREE.BoxGeometry(S, 0.004, S), m("#ffffff", { map: mapTex(), rough: 0.9 }), [0, 0.818, 0], null, null, scene);
  const marks = marksMesh(m, S, 0.82); scene.add(marks.mesh);
  const cd = candle(m, { i: 6 }); cd.position.set(-0.72, 0.815, -0.42); scene.add(cd);
  const bt = bottle(m); bt.position.set(0.66, 0.815, -0.44); scene.add(bt);
  const pen = new THREE.Group(); scene.add(pen);
  mesh(new THREE.CylinderGeometry(0.008, 0.003, 0.2, 10), m("#2a1d14"), [0.03, 0.1, 0.05], [0.45, 0, -0.25], null, pen);
  const key = new THREE.SpotLight("#ffc27a", 6, 4, 0.8, 0.9, 1.5); key.position.set(-0.6, 1.7, -0.5); key.target.position.set(0, 0.8, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.0008; scene.add(key, key.target);
  const cam = lens(50);
  return {
    scene, camera: cam, exposure: 1.1,
    update(t) {
      const k = ease.inOut2(t / 3.81);
      cam.position.set(0.0, L(2.35, 1.85, k), L(0.42, 0.3, k));
      cam.lookAt(L(0.02, 0.0, k), 0.82, L(0.02, 0.03, k));
      cd.userData.flicker(t);
      // hero: marks pile up, the pen follows the newest one
      const n = Math.floor(marks.count * (0.15 + 0.85 * ease.inOut2(t / 3.3)));
      marks.show(n);
      const p = new THREE.Vector3().setFromMatrixPosition(marks.last(n));
      pen.position.set(p.x, 0.82 + 0.01 * Math.abs(Math.sin(t * 9)), p.z);
    },
  };
}

// ---------- 5b: the pump up close; tilt up to the BROAD STREET sign ----------
export function s05b(opts, renderer) {
  const { m, scene, moon, fc } = exterior(renderer, { seed: 11, z0: 16, len: 70, fogOpts: { n: 14, z: [-6, -40] } });
  moon.target.position.set(4, 0, -14);
  const p = pump(m, look); p.position.copy(PUMP_POS); p.rotation.y = -Math.PI / 2; p.scale.setScalar(1.3); scene.add(p);
  const sign = enamelSign(m); sign.position.set(5.66, 3.7, PUMP_POS.z - 0.4); sign.rotation.y = -Math.PI / 2; scene.add(sign);
  const key = keyLight(look, new THREE.Vector3(5.2, 2.6, PUMP_POS.z)); key.position.set(2.6, 5.4, PUMP_POS.z + 3.2); key.intensity = 120; scene.add(key, key.target);
  const lamp = gasLamp(m, look); lamp.position.set(3.95, 0.16, -10.6); scene.add(lamp);
  const cam = lens(50);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      // hero: tilt up from the trough (1.2 m) to the sign (3.25 m) with a 0.6 m crane
      const k = ease.inOut3(t / 2.0);
      cam.position.set(0.4, L(1.25, 1.9, k), PUMP_POS.z + 2.6);
      cam.lookAt(4.9, L(1.25, 3.3, k), PUMP_POS.z - 0.6);
      fc.update(t, cam);
    },
  };
}

// ---------- 6a: the brewery yard next door: workers raise tankards ----------
export function s06a(opts, renderer) {
  const m = materials(look);
  const { scene, moon } = world(look, renderer);
  moon.target.position.set(0, 0, -4);
  const r = rng(6);
  const flags = new THREE.InstancedMesh(rbox(0.96, 0.12, 0.96, 0.04), m("#ffffff"), 196);
  const mt = new THREE.Matrix4(), col = new THREE.Color();
  let i = 0;
  for (let a = 0; a < 14; a++) for (let b = 0; b < 14; b++) { mt.makeTranslation(-6.5 + a, 0.0, 3 - b); flags.setMatrixAt(i, mt); flags.setColorAt(i++, col.set("#6a645a").offsetHSL(0, 0, (r() - 0.5) * 0.08)); }
  flags.receiveShadow = true; scene.add(flags);
  const bt = brickTex(look.pal.brick[0], 9, 0.07); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(4, 2.4);
  mesh(new THREE.BoxGeometry(14, 6, 0.5), m(look.pal.brick[0], { map: bt }), [0, 3, -5.2], null, null, scene);
  const bt2 = brickTex(look.pal.brick[2], 10, 0.07); bt2.wrapS = bt2.wrapT = THREE.RepeatWrapping; bt2.repeat.set(2.5, 2.4);
  mesh(new THREE.BoxGeometry(0.5, 6, 9), m(look.pal.brick[2], { map: bt2 }), [-5.2, 3, -1], null, null, scene);
  mesh(rbox(4.6, 0.95, 0.12, 0.04), m("#ffffff", { map: labelTex(["BREWERY"], { w: 1024, h: 210, bg: "#2f4a3f", ink: "#e9d9b0", font: "700 170px 'League Gothic'", border: 8 }) }), [0.4, 4.3, -4.9], null, null, scene);
  const at = [[-3.4, 0.06, -3.9], [-2.5, 0.06, -3.9], [-1.6, 0.06, -3.9], [-2.95, 0.96, -3.9], [-2.05, 0.96, -3.9], [-2.5, 1.86, -3.9], [3.2, 0.06, -3.6], [3.6, 0.06, -2.7]];
  for (const p of at) { const b = barrel(m); b.position.set(...p); scene.add(b); }
  const lantern = gasLamp(m, look); lantern.position.set(2.2, 0.06, -4.4); scene.add(lantern);
  const key = new THREE.SpotLight("#ffbe72", 120, 16, 0.85, 0.85, 1.5); key.position.set(2.0, 5.2, 2.8); key.target.position.set(0, 1, -2);
  key.castShadow = true; key.shadow.mapSize.set(2048, 2048); key.shadow.bias = -0.0005; scene.add(key, key.target);
  const workers = [], tks = [];
  const P = look.pal;
  [[-1.25, -1.6, 0.45, "#5a4636"], [0.05, -2.1, 0.0, P.coat3], [1.3, -1.5, -0.45, "#4a3b2e"]].forEach(([x, z, ry, c], j) => {
    const w = person(m, look, { hat: "cap", coat: c, capC: ["#4a4036", "#3a3530", "#5a4a3a"][j] });
    w.group.position.set(x, 0.06, z); w.group.rotation.y = ry; scene.add(w.group);
    mesh(rbox(0.42, 0.6, 0.04, 0.02), m("#e4dbc6"), [0, 0.72, 0.25], [-0.12, 0, 0], null, w.group);
    const tk = tankard(m); tk.position.set(0, -0.62, 0.05); tk.rotation.set(Math.PI, 0, 0); tk.scale.setScalar(1.4); w.arms[1].add(tk);
    workers.push(w); tks.push(tk);
  });
  const cam = lens(28);
  return {
    scene, camera: cam, exposure: 1.12,
    update(t) {
      const k = ease.inOut2(t / 4.23);
      cam.position.set(L(0.3, 0.2, k), L(1.5, 1.42, k), L(4.6, 4.0, k));
      cam.lookAt(0.0, 1.55, -2.0);
      // hero: all three raise their tankards at 1.0 s (3 frames apart), cheers
      workers.forEach((w, j) => {
        const p = ease.spring(clamp((t - 1.0 - j * 0.1) / 0.9), 0.5, 2.2);
        tks[j].rotation.x = L(Math.PI, Math.PI * 0.62, p);
        w.pose({ armR: [L(-0.6, -2.7, p), L(0.1, -0.25, p)], armL: [0, -0.15], pitch: L(0.05, -0.2, p), yaw: (1 - j) * 0.2, brow: -0.1, mouth: p > 0.4 ? "open" : "smile", blink: blinkAt(t, j + 11) });
      });
    },
  };
}

// ---------- 6b: tabletop: beer yes, pump water crossed out ----------
export function s06b(opts, renderer) {
  const { m, scene } = interior(renderer, { fill: 0.4 });
  const bt = brickTex(look.pal.brick[1], 13, 0.07); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(2, 1.4);
  mesh(new THREE.BoxGeometry(6, 4, 0.3), m(look.pal.brick[1], { map: bt }), [0, 1.6, -1.2], null, null, scene);
  mesh(rbox(3.2, 0.08, 3.0, 0.03), m("#6a4630"), [0, 0.76, 0.8], null, null, scene);
  const tk = tankard(m); tk.scale.setScalar(1.55); scene.add(tk);
  const jg = jug(m); jg.scale.setScalar(1.45); jg.position.set(0.32, 0.8, -0.02); scene.add(jg);
  const x = redCross(m); scene.add(x);
  const lamp = new THREE.SpotLight("#ffbe72", 22, 9, 1.0, 0.9, 1.5); lamp.position.set(-1.0, 2.6, 2.2); lamp.target.position.set(0.05, 0.8, 0.3);
  lamp.castShadow = true; lamp.shadow.mapSize.set(1024, 1024); lamp.shadow.bias = -0.0008; scene.add(lamp, lamp.target);
  const cam = lens(85);
  return {
    scene, camera: cam, exposure: 1.12,
    update(t) {
      const k = ease.inOut2(t / 4.23);
      cam.position.set(0.06, L(1.95, 1.85, k), L(4.4, 4.0, k));
      cam.lookAt(0.06, 0.92, 0.05);
      // tankard slides in from the left (0.3-0.8 s); the cross stamps onto the jug at 2.0 s
      const s = ease.out3((t - 0.3) / 0.5);
      tk.position.set(L(-1.1, -0.3, s), 0.8, 0.0);
      const d = clamp((t - 2.0) / 0.16);
      const settle = t > 2.16 ? Math.exp(-(t - 2.16) * 14) * Math.sin((t - 2.16) * 40) * 0.04 : 0;
      x.visible = t >= 2.0;
      x.position.set(0.32, 1.06, 0.24);
      x.scale.setScalar(L(1.8, 1, ease.in3(d)) + settle);
    },
  };
}
