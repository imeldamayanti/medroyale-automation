// Beats 1-3: LONDON 1854 · 500 DEAD · BAD AIR?  (look A, Gaslight Clay)
import * as THREE from "three";
import { LOOKS } from "../looks.js";
import { materials, world, keyLight, street, gasLamp, fogCards, lens, rbox } from "../kit.js";
import { person } from "../people.js";
import { mesh, mapTex, MAP, handcart, miasma, labelTex } from "../props.js";
import { ease, clamp, rng, brickTex } from "../util.js";

const L = THREE.MathUtils.lerp;
export const look = LOOKS.A;

// common exterior: Soho street at night in look A
export function exterior(renderer, { seed = 11, z0 = 16, len = 90, fog = true, switchable = false, keyAt = null, fogOpts = {} } = {}) {
  const m = materials(look);
  const { scene, moon } = world(look, renderer);
  const st = street(m, look, { seed, z0, len, switchable });
  scene.add(st.group);
  let key = null;
  if (keyAt) { key = keyLight(look, keyAt.target); key.position.copy(keyAt.pos); scene.add(key, key.target); }
  const fc = fog ? fogCards(look, { n: 28, x: [-5, 6], y: [0.2, 5], z: [z0 - 4, z0 - len + 10], size: [6, 13], opacity: [0.1, 0.26], ...fogOpts }) : null;
  if (fc) scene.add(fc.group);
  return { m, scene, moon, st, key, fc };
}

export const SNOW = { hat: "top", sideburns: true, hair: "#9a9188", coat: "#2b2a33" };
export const blinkAt = (t, seed = 1) => { const p = 2.6 + (seed % 5) * 0.23; const ph = (t + seed * 0.71) % p; return ph < 0.13 ? Math.sin((ph / 0.13) * Math.PI) : 0; };

// handkerchief in a hand (child of the arm, at the hand)
function hanky(m, arm) {
  const h = mesh(rbox(0.2, 0.15, 0.06, 0.03), m("#f1ece0"), [0, -0.56, 0.05], [0.3, 0, 0.2]);
  arm.add(h);
  return h;
}

// ---------- 1a: a row of doctors cover their noses; one man turns away with a folded map ----------
export function s01a(opts, renderer) {
  const { m, scene, moon, fc } = exterior(renderer, { seed: 21, z0: 18, len: 70, keyAt: { pos: new THREE.Vector3(1.0, 5.5, 1.5), target: new THREE.Vector3(4.2, 0.8, -3) } });
  moon.target.position.set(4, 0, -4);
  const lamp = gasLamp(m, look); lamp.position.set(3.95, 0.16, 1.4); scene.add(lamp);
  const P = look.pal, coats = [P.coat2, P.coat3, P.coat, "#3a3440"], hats = ["top", "bowler", "top", "top"];
  const docs = [];
  for (let i = 0; i < 4; i++) {
    const d = person(m, look, { coat: coats[i], hat: hats[i], hair: ["#5e4f43", "#3a302a", "#7a6a5a", "#4a3d33"][i] });
    d.group.position.set(4.55 + (i % 2) * 0.12, 0.16, -2.0 - i * 1.25);
    d.group.rotation.y = -Math.PI / 2 + 0.25;
    hanky(m, d.arms[1]);
    scene.add(d.group); docs.push(d);
  }
  const snow = person(m, look, SNOW);
  snow.group.position.set(4.35, 0.16, -0.55);
  scene.add(snow.group);
  const map = mesh(rbox(0.3, 0.22, 0.03, 0.01), m("#e6d6b4"), [0.02, -0.56, 0.12], [0.2, 0, 0.1]);
  snow.arms[0].add(map);
  const cam = lens(28);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      // camera trucks right 1.2 m along the row
      const k = ease.inOut2(t / 2.08);
      cam.position.set(L(0.7, 1.9, k), 1.62, L(3.9, 3.5, k));
      cam.lookAt(L(3.4, 3.9, k), 1.45, -2.4);
      docs.forEach((d, i) => d.pose({ armR: [-2.25, -0.55], armL: [0, -0.1], yaw: 0.15 * Math.sin(i), pitch: 0.05, brow: 0.5, mouth: "flat", blink: Math.max(0.65, blinkAt(t, i + 2)) }));
      // hero: Snow turns away from the row (yaw -90° -> +30°) from 1.0 s, map held at his chest
      const turn = ease.spring(clamp((t - 1.0) / 0.9), 0.62, 1.6);
      snow.group.rotation.y = L(-Math.PI / 2 + 0.2, 0.55, turn);
      snow.pose({ armL: [L(-0.2, -1.05, turn), -0.25], armR: [0, 0.12], yaw: L(0, -0.25, turn), pitch: 0.02, brow: L(0.3, -0.4, turn), mouth: turn > 0.5 ? "smile" : "flat", blink: blinkAt(t, 9) });
      fc.update(t, cam);
    },
  };
}

// ---------- 1b: over his shoulder, the folded map opens; a red circle on one corner ----------
function mapPanels(m, tex, w, h) {
  // three vertical panels hinged on their shared edges; uv ranges split the one texture
  const g = new THREE.Group();
  const mk = (u0, u1) => {
    const geo = new THREE.BoxGeometry(w / 3, h, 0.004);
    const uv = geo.attributes.uv;
    for (let i = 0; i < uv.count; i++) uv.setX(i, u0 + uv.getX(i) * (u1 - u0));
    const o = new THREE.Mesh(geo, m("#ffffff", { map: tex, rough: 0.9 }));
    o.castShadow = o.receiveShadow = true;
    return o;
  };
  g.add(mk(1 / 3, 2 / 3));
  const lp = new THREE.Group(); lp.position.x = -w / 6; g.add(lp);
  const left = mk(0, 1 / 3); left.position.x = -w / 6; lp.add(left);
  const rp = new THREE.Group(); rp.position.x = w / 6; g.add(rp);
  const right = mk(2 / 3, 1); right.position.x = w / 6; rp.add(right);
  return { g, lp, rp, right };
}
export function s01b(opts, renderer) {
  const { m, scene, moon, fc } = exterior(renderer, { seed: 21, z0: 18, len: 70, fogOpts: { n: 18, z: [-2, -40] } });
  const snow = person(m, look, SNOW);
  scene.add(snow.group);
  snow.pose({ armL: [-1.25, 0.32], armR: [-1.25, -0.32], pitch: 0.42 });
  snow.head.visible = false; // over-the-shoulder POV: his head would fill the lens; shoulders + hands carry it
  const w = 0.66, h = 0.5;
  const panels = mapPanels(m, mapTex({ circle: false }), w, h);
  // the readable face points back at him (-z); the top of the sheet leans away from him
  const holder = new THREE.Group(); holder.position.set(0, 1.02, 0.48); holder.rotation.x = 0.5; scene.add(holder);
  panels.g.rotation.y = Math.PI; holder.add(panels.g);
  // the red circle, drawn in by a growing tube (drawRange); points in sheet coords, parented to the right panel
  const [cx, cy, cr] = MAP.circle;
  const pts = [];
  for (let i = 0; i <= 64; i++) { const a = 0.15 + (i / 64) * (Math.PI * 2 - 0.2); pts.push(new THREE.Vector3((cx / 1024 - 0.5) * w + Math.cos(a) * (cr / 1024) * w, (0.5 - cy / 1024) * h + Math.sin(a) * (cr / 1024) * h * 0.86, 0.006)); }
  const ring = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 96, 0.0045, 6), m("#c0322b", { rough: 0.6 }));
  ring.position.set(-w / 3, 0, 0);
  panels.right.add(ring);
  const ringCount = ring.geometry.index.count;
  const key = new THREE.SpotLight("#ffbe72", 40, 8, 0.6, 0.8, 1.5); key.position.set(0.6, 2.4, -0.7); key.target.position.set(0, 1.0, 0.5); key.intensity = 70;
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.001; scene.add(key, key.target);
  moon.target.position.set(0, 0, 0);
  const cam = lens(50);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      const k = ease.inOut2(t / 2.09);
      cam.position.set(L(0.3, 0.24, k), L(1.78, 1.72, k), L(-0.32, -0.24, k));
      cam.lookAt(0.02, 1.02, 0.48);
      // hero: panels open (left at 0.1 s, right at 0.42 s), then the circle is drawn 1.0-1.6 s
      panels.lp.rotation.y = L(Math.PI * 0.94, 0, ease.out3((t - 0.1) / 0.5));
      panels.rp.rotation.y = L(-Math.PI * 0.94, 0, ease.out3((t - 0.42) / 0.5));
      ring.geometry.setDrawRange(0, Math.floor((ringCount * ease.inOut2((t - 1.0) / 0.6)) / 6) * 6);
      fc.update(t, cam);
    },
  };
}

// ---------- 2a: Soho at night, a handcart of coffins, windows going dark ----------
export function s02a(opts, renderer) {
  const { m, scene, moon, st, fc } = exterior(renderer, { seed: 31, z0: 20, len: 100, switchable: true });
  moon.target.position.set(0, 0, -15);
  for (const [x, z] of [[-3.95, -2], [3.95, -8.5], [3.95, -22], [-3.95, -30]]) { const l = gasLamp(m, look); l.position.set(x, 0.16, z); scene.add(l); }
  const cart = handcart(m); cart.rotation.y = -Math.PI / 2; scene.add(cart);
  const pusher = person(m, look, { hat: "cap", coat: look.pal.coat2 }); scene.add(pusher.group);
  const r = rng(5);
  const n = st.lights ? st.lights.count : 0;
  const offAt = Array.from({ length: n }, () => (r() < 0.55 ? 0.6 + r() * 2.7 : 99));
  const cam = lens(24);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      const k = ease.inOut2(t / 3.51);
      cam.position.set(L(-1.6, -1.2, k), L(7.4, 5.6, k), L(4.5, 3.2, k));
      cam.lookAt(1.0, 1.0, -9);
      // hero: the cart rolls 9 m toward camera
      const z = L(-14, -5, clamp(t / 3.51));
      cart.position.set(1.4, 0.0, z);
      for (const w of cart.userData.wheels) w.rotation.z = (z + 14) / 0.55;
      pusher.group.position.set(1.4, Math.abs(Math.sin(t * 7)) * 0.03, z - 2.15);
      pusher.pose({ armL: [-1.3, -0.1], armR: [-1.3, 0.1], lean: 0.22, pitch: 0.15, brow: 0.6, mouth: "worried" });
      for (let i = 0; i < n; i++) st.lights.userData.set(i, t < offAt[i]);
      fc.update(t, cam);
    },
  };
}

// ---------- 2b: the parish board: tally marks multiply, the calendar runs 31 Aug -> 9 Sept ----------
const DATES = ["31 AUG", "1 SEPT", "2 SEPT", "3 SEPT", "4 SEPT", "5 SEPT", "6 SEPT", "7 SEPT", "8 SEPT", "9 SEPT"];
export function s02b(opts, renderer) {
  const m = materials(look);
  const { scene } = world(look, renderer);
  scene.fog.density = 0.02;
  const bt = brickTex(look.pal.brick[1], 4, 0.07); bt.wrapS = bt.wrapT = THREE.RepeatWrapping; bt.repeat.set(3.2, 2.4);
  mesh(new THREE.BoxGeometry(9, 7, 0.4), m(look.pal.brick[1], { map: bt }), [0, 2, -0.3], null, null, scene);
  mesh(rbox(2.3, 1.75, 0.08, 0.04), m("#4a3122"), [0.15, 2.0, 0], null, null, scene);
  mesh(rbox(1.5, 1.05, 0.04, 0.02), m("#26302e", { rough: 0.95 }), [0.45, 1.95, 0.06], null, null, scene);
  // calendar pad: 10 leaves, flipped up one by one; the last (9 SEPT) stays
  const leaves = [];
  DATES.forEach((d, i) => {
    const piv = new THREE.Group(); piv.position.set(-0.68, 2.42, 0.07 + (DATES.length - i) * 0.002); scene.add(piv);
    const tex = labelTex(["1854", d], { w: 256, h: 320, bg: "#efe6d0", ink: "#2a1f18", font: ["700 60px 'League Gothic'", "700 92px 'League Gothic'"] });
    mesh(new THREE.BoxGeometry(0.44, 0.56, 0.003), m("#ffffff", { map: tex, rough: 0.9 }), [0, -0.29, 0], null, null, piv);
    leaves.push(piv);
  });
  mesh(rbox(0.5, 0.06, 0.05, 0.02), m("#7a2a22"), [-0.68, 2.44, 0.1], null, null, scene);
  // chalk tally groups (5-bar gates): 100 groups = 500 marks
  const chalk = m("#e9e6dc", { rough: 1 });
  const N = 100;
  const marks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.008, 0.07, 0.004), chalk, N * 5); marks.frustumCulled = false; scene.add(marks);
  const q = new THREE.Quaternion(), r = rng(12), Z = new THREE.Matrix4().makeScale(0, 0, 0);
  const pos = [];
  for (let gI = 0; gI < N; gI++) {
    const col = gI % 10, row = Math.floor(gI / 10);
    const gx = -0.22 + col * 0.12 + (r() - 0.5) * 0.01, gy = 2.4 - row * 0.085 + (r() - 0.5) * 0.008;
    for (let b = 0; b < 5; b++) {
      const strike = b === 4;
      q.setFromEuler(new THREE.Euler(0, 0, strike ? -1.1 : (r() - 0.5) * 0.12));
      pos.push(new THREE.Matrix4().compose(new THREE.Vector3(strike ? gx + 0.03 : gx + b * 0.018, gy, 0.085), q, new THREE.Vector3(1, strike ? 1.15 : 1, 1)));
    }
  }
  const tenDays = mesh(new THREE.PlaneGeometry(0.9, 0.22), new THREE.MeshBasicMaterial({ map: labelTex(["10 DAYS"], { w: 512, h: 128, bg: "#26302e", ink: "#ece7da", font: "700 110px 'League Gothic'" }), transparent: true, opacity: 0 }), [0.45, 1.56, 0.085], null, null, scene);
  const lampL = new THREE.SpotLight("#ffbe72", 26, 12, 0.7, 0.9, 1.5); lampL.position.set(2.2, 4.2, 3.2); lampL.target.position.set(0, 2, 0);
  lampL.castShadow = true; lampL.shadow.mapSize.set(1024, 1024); scene.add(lampL, lampL.target);
  const cam = lens(50);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      const k = ease.inOut2(t / 3.51);
      cam.position.set(L(-0.2, -0.1, k), 2.0, L(5.9, 5.2, k));
      cam.lookAt(L(-0.12, -0.05, k), 1.92, 0);
      // hero: tally marks multiply (accelerating), leaves flip in step
      const prog = ease.in3(clamp(t / 2.9)) * 0.7 + clamp(t / 2.9) * 0.3;
      const shown = Math.floor(prog * N * 5);
      for (let i = 0; i < N * 5; i++) marks.setMatrixAt(i, i < shown ? pos[i] : Z);
      marks.instanceMatrix.needsUpdate = true;
      leaves.forEach((p, i) => { if (i === leaves.length - 1) return; p.rotation.x = L(0, -2.6, ease.out3((t - (0.25 + i * 0.29)) / 0.22)); p.visible = p.rotation.x > -2.55; });
      tenDays.material.opacity = ease.out3((t - 2.95) / 0.2);
    },
  };
}

// ---------- 3a: doctors point at a sulking cloud: miasma ----------
export function s03a(opts, renderer) {
  const { m, scene, moon, fc } = exterior(renderer, { seed: 41, z0: 10, len: 70, fogOpts: { n: 16, y: [0.2, 3] } });
  moon.target.position.set(0, 10, -12);
  const P = look.pal;
  const docs = [
    person(m, look, { hat: "top", coat: P.coat2 }),
    person(m, look, { hat: "bowler", coat: P.coat3, hair: "#3a302a" }),
    person(m, look, { hat: "top", coat: "#3a3440", hair: "#7a6a5a" }),
  ];
  const at = [[-1.15, -1.5, 0.75], [0.2, -2.5, 0.05], [1.35, -1.4, -0.8]];
  docs.forEach((d, i) => { d.group.position.set(at[i][0], 0.0, at[i][1]); d.group.rotation.y = Math.PI + at[i][2]; scene.add(d.group); });
  const cloud = miasma(m); scene.add(cloud);
  const under = new THREE.SpotLight("#b9c79a", 260, 40, 0.5, 0.8, 1.2); under.position.set(0, 2, 2); under.target = cloud; scene.add(under);
  const l1 = gasLamp(m, look); l1.position.set(-3.95, 0.16, -4); scene.add(l1);
  scene.add(new THREE.HemisphereLight("#6f8a80", "#1b1511", 0.35));
  const cam = lens(28);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      const k = ease.inOut2(t / 3.04);
      cam.position.set(0.1, L(0.55, 0.75, k), L(2.6, 2.2, k));
      cam.lookAt(0.0, L(5.2, 6.4, k), -9);
      // hero: the cloud billows in over the rooftops (rises 3 m, swells 15%)
      const c = ease.out3(t / 1.6);
      cloud.position.set(L(2.5, 0.3, c), L(10.5, 13.2, c), -15);
      cloud.scale.setScalar(L(1.25, 1.5, c));
      cloud.userData.breathe(t);
      docs.forEach((d, i) => {
        const p = ease.spring(clamp((t - 0.3 - i * 0.12) / 0.8), 0.55, 2.0);
        d.pose({ armR: [L(0, -2.75, p), L(0.1, 0.55, p)], armL: [0, -0.1], pitch: L(0, -0.55, p), yaw: (i - 1) * 0.15, brow: -0.6, mouth: i === 1 ? "open" : "flat", blink: blinkAt(t, i + 4) });
      });
      fc.update(t, cam);
    },
  };
}

// ---------- 3b: a nose in a perfumed handkerchief, fog curling past ----------
export function s03b(opts, renderer) {
  const { m, scene, fc } = exterior(renderer, { seed: 41, z0: 10, len: 60, fogOpts: { n: 10 } });
  const d = person(m, look, { hat: "top", coat: look.pal.coat2 });
  d.group.rotation.y = Math.PI / 2 - 0.55; scene.add(d.group);
  const h = mesh(rbox(0.3, 0.24, 0.035, 0.03), m("#f1ece0"), [0, -0.6, 0.07], [0.2, 0, 0.15]);
  d.arms[1].add(h);
  mesh(rbox(0.16, 0.2, 0.025, 0.02), m("#e8e2d4"), [0.1, -0.14, 0.0], [0.15, 0, -0.35], null, h);
  for (let i = 0; i < 6; i++) mesh(new THREE.SphereGeometry(0.012, 8, 6), m("#9b7fb8"), [-0.09 + i * 0.035, 0.05 + (i % 2) * 0.03, 0.042], null, null, h);
  const key = new THREE.SpotLight("#ffbe72", 30, 6, 0.6, 0.85, 1.5); key.position.set(1.4, 2.4, 1.6); key.target.position.set(0, 1.5, 0);
  key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -0.001; scene.add(key, key.target);
  const rim = new THREE.PointLight("#9cc3d6", 6, 4, 1.5); rim.position.set(-1.0, 2.0, -1.2); scene.add(rim);
  const near = fogCards(look, { n: 9, x: [-0.4, 1.4], y: [1.2, 1.9], z: [0.2, 0.9], size: [0.8, 1.6], opacity: [0.18, 0.34], seed: 9, color: "#8fa7a6" });
  scene.add(near.group);
  const cam = lens(85);
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      const k = ease.inOut2(t / 3.04);
      cam.position.set(L(0.2, 0.25, k), 1.55, L(3.7, 3.3, k));
      cam.lookAt(0.12, 1.52, 0);
      // hero: handkerchief up to the nose (0.2-0.9 s), eyes squeeze shut, a sniff lifts the head
      const p = ease.spring(clamp((t - 0.2) / 0.7), 0.6, 2.0);
      const sniff = Math.max(0, Math.sin(clamp((t - 1.2) / 0.6) * Math.PI)) * 0.08;
      d.pose({ armR: [L(0, -2.35, p), L(0.1, -0.5, p)], armL: [0, -0.1], pitch: -0.08 - sniff, brow: L(0, 0.9, p), mouth: "flat", blink: L(0, 1, p) });
      near.update(t * 1.6, cam);
      fc.update(t, cam);
    },
  };
}
