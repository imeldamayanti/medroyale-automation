// Props for beats 1-10 (look A rules: rounded toy forms, matte clay, procedural textures only).
import * as THREE from "three";
import { rbox, lathe } from "./kit.js";
import { rng, paperTex } from "./util.js";

const V = (x, y, z) => new THREE.Vector3(x, y, z);
export function mesh(geo, mat, pos = [0, 0, 0], rot, scl, parent) {
  const o = new THREE.Mesh(geo, mat);
  o.position.set(...pos);
  if (rot) o.rotation.set(...rot);
  if (scl) (typeof scl === "number" ? o.scale.setScalar(scl) : o.scale.set(...scl));
  o.castShadow = true; o.receiveShadow = true;
  if (parent) parent.add(o);
  return o;
}

function canvasTex(w, h, draw) {
  const c = document.createElement("canvas"); c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// A generic street map (not a copy of the 1854 map): blocks, lanes, one long "main" street that collects the marks.
// Map px are on a 1024 x 1024 sheet.
export const MAP = { main: { x0: 120, x1: 900, y: 520 }, circle: [800, 210, 92] };
export function mapTex({ circle = false, title = true } = {}) {
  return paperTex("#e6d6b4", 21, (g, w, h, r) => {
    const xs = [70, 260, 470, 640, 870, 980], ys = [80, 300, 470, 570, 760, 960];
    for (let i = 0; i < xs.length - 1; i++) for (let j = 0; j < ys.length - 1; j++) {
      g.fillStyle = `rgba(150,110,70,${0.16 + r() * 0.08})`;
      g.beginPath(); g.roundRect(xs[i] + 22, ys[j] + 22, xs[i + 1] - xs[i] - 44, ys[j + 1] - ys[j] - 44, 10); g.fill();
      g.strokeStyle = "rgba(60,40,25,0.55)"; g.lineWidth = 3; g.stroke();
    }
    g.strokeStyle = "#e6d6b4"; g.lineWidth = 30; g.beginPath(); g.moveTo(260, 980); g.lineTo(640, 600); g.stroke();
    g.strokeStyle = "rgba(60,40,25,0.55)"; g.lineWidth = 3;
    g.beginPath(); g.moveTo(245, 965); g.lineTo(625, 585); g.moveTo(275, 995); g.lineTo(655, 615); g.stroke();
    if (title) {
      g.fillStyle = "rgba(45,30,20,0.75)"; g.font = "700 46px 'League Gothic'"; g.textAlign = "center";
      g.fillText("SOHO", 512, 50);
    }
    if (circle) {
      const [cx, cy, cr] = MAP.circle;
      g.strokeStyle = "#c0322b"; g.lineWidth = 11; g.lineCap = "round";
      g.beginPath(); g.ellipse(cx, cy, cr, cr * 0.86, -0.2, 0.15, Math.PI * 2 - 0.05); g.stroke();
    }
  });
}

export function labelTex(lines, { w = 512, h = 256, bg = "#efe3c8", ink = "#2a1f18", font = "700 84px 'League Gothic'", border = 0 } = {}) {
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    if (border) { g.strokeStyle = ink; g.lineWidth = border; g.strokeRect(border * 1.5, border * 1.5, w - border * 3, h - border * 3); }
    g.fillStyle = ink; g.textAlign = "center"; g.textBaseline = "middle";
    const fonts = Array.isArray(font) ? font : lines.map(() => font);
    const lh = h / lines.length;
    lines.forEach((l, i) => { g.font = fonts[i]; g.fillText(l, w / 2, lh * (i + 0.52)); });
  });
}

// ---------- interiors ----------
export function room(m, { w = 8, d = 6, h = 4, wall = "#6b4a3a", floor = "#4a3326", wainscot = "#3e2a20" } = {}) {
  const g = new THREE.Group();
  mesh(rbox(w, 0.2, d, 0.04), m(floor), [0, -0.1, -d / 2 + 1], null, null, g);
  mesh(rbox(w, h, 0.2, 0.04), m(wall), [0, h / 2, -d + 1], null, null, g);
  mesh(rbox(0.2, h, d, 0.04), m(wall), [-w / 2, h / 2, -d / 2 + 1], null, null, g);
  mesh(rbox(w, 1.0, 0.08, 0.03), m(wainscot), [0, 0.5, -d + 1.12], null, null, g);
  mesh(rbox(w, 0.08, 0.14, 0.03), m("#2c1d16"), [0, 1.02, -d + 1.14], null, null, g);
  return g;
}

export function candle(m, { h = 0.22, glow = "#ffcf7a", light = "#ffb45e", i = 7 } = {}) {
  const g = new THREE.Group();
  mesh(lathe([[0.09, 0], [0.09, 0.02], [0.03, 0.03], [0.03, 0.05], [0.08, 0.06], [0.0, 0.065]], 20), m("#8a6a3a", { metal: 0.4, rough: 0.45 }), [0, 0, 0], null, null, g);
  mesh(new THREE.CylinderGeometry(0.03, 0.032, h, 16), m("#efe3c8"), [0, 0.065 + h / 2, 0], null, null, g);
  const flame = mesh(new THREE.SphereGeometry(0.022, 12, 10), m(glow, { emissive: glow, ei: 5 }), [0, 0.065 + h + 0.03, 0], null, [1, 1.9, 1], g);
  flame.castShadow = false;
  const pl = new THREE.PointLight(light, i, 7, 1.7); pl.position.set(0, 0.065 + h + 0.1, 0); pl.castShadow = true;
  pl.shadow.mapSize.set(1024, 1024); pl.shadow.bias = -0.002; pl.shadow.radius = 4;
  g.add(pl);
  g.userData.light = pl;
  g.userData.flicker = (t, scale = 1) => { const k = 1 + 0.06 * Math.sin(t * 13.1) + 0.04 * Math.sin(t * 7.3 + 1.2); pl.intensity = i * k * scale; flame.scale.set(scale, 1.9 * k * scale, scale); };
  return g;
}

export function bottle(m, label = "CHLOROFORM") {
  const g = new THREE.Group();
  mesh(lathe([[0, 0], [0.075, 0], [0.08, 0.02], [0.08, 0.16], [0.06, 0.2], [0.028, 0.23], [0.028, 0.27], [0.034, 0.28], [0, 0.285]], 24), m("#5c3a1c", { rough: 0.22 }), [0, 0, 0], null, null, g);
  mesh(new THREE.CylinderGeometry(0.03, 0.026, 0.05, 14), m("#3a2a1e"), [0, 0.3, 0], null, null, g);
  const lab = new THREE.Mesh(new THREE.CylinderGeometry(0.0815, 0.0815, 0.085, 24, 1, true, -0.9, 1.8), m("#ffffff", { map: labelTex([label], { w: 512, h: 160, font: "700 96px 'League Gothic'", border: 6 }) }));
  lab.position.y = 0.095; g.add(lab);
  return g;
}

export function desk(m, { w = 1.8, d = 0.9, h = 0.78, wood = "#5e3e2b" } = {}) {
  const g = new THREE.Group();
  mesh(rbox(w, 0.07, d, 0.025), m(wood), [0, h, 0], null, null, g);
  mesh(rbox(w - 0.1, h - 0.1, 0.05, 0.02), m("#4a3122"), [0, (h - 0.1) / 2 + 0.05, d / 2 - 0.08], null, null, g);
  for (const [x, z] of [[-1, -1], [1, -1]]) mesh(rbox(0.07, h, 0.07, 0.02), m(wood), [x * (w / 2 - 0.08), h / 2, z * (d / 2 - 0.08)], null, null, g);
  return g;
}

export function bookStack(m, n = 3, seed = 3) {
  const g = new THREE.Group(), r = rng(seed);
  const cols = ["#6b2a24", "#2d3f2f", "#3b3350", "#7a5a2c"];
  let y = 0;
  for (let i = 0; i < n; i++) {
    const t = 0.05 + r() * 0.04;
    mesh(rbox(0.3 + r() * 0.08, t, 0.22 + r() * 0.05, 0.01), m(cols[i % cols.length]), [0, y + t / 2, 0], [0, (r() - 0.5) * 0.4, 0], null, g);
    y += t;
  }
  return g;
}

// ---------- beat 2: handcart with coffins ----------
export function coffinBox(m, l = 1.8, w = 0.6, hgt = 0.36, col = "#2a1d17") {
  const s = new THREE.Shape(), a = w / 2, b = l / 2;
  s.moveTo(-a * 0.7, -b); s.lineTo(a * 0.7, -b); s.lineTo(a, b * 0.45); s.lineTo(a * 0.62, b); s.lineTo(-a * 0.62, b); s.lineTo(-a, b * 0.45); s.closePath();
  const geo = new THREE.ExtrudeGeometry(s, { depth: hgt, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 3 });
  geo.rotateX(-Math.PI / 2);
  const o = new THREE.Mesh(geo, m(col)); o.castShadow = o.receiveShadow = true;
  return o;
}
export function handcart(m) {
  const g = new THREE.Group(), wood = m("#5a3d28"), iron = m("#1f2c2b", { rough: 0.5 });
  mesh(rbox(2.3, 0.12, 1.2, 0.03), wood, [0, 0.72, 0], null, null, g);
  for (const s of [-1, 1]) mesh(rbox(2.3, 0.28, 0.06, 0.02), wood, [0, 0.9, s * 0.6], null, null, g);
  for (const s of [-1, 1]) mesh(rbox(1.1, 0.07, 0.07, 0.02), wood, [-1.65, 0.82, s * 0.45], [0, 0, 0.18], null, g);
  const wheels = [];
  for (const s of [-1, 1]) {
    const wh = new THREE.Group(); wh.position.set(0.15, 0.58, s * 0.7); g.add(wh);
    mesh(new THREE.TorusGeometry(0.55, 0.05, 10, 32), iron, [0, 0, 0], null, null, wh);
    mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.14, 14), wood, [0, 0, 0], [Math.PI / 2, 0, 0], null, wh);
    for (let k = 0; k < 4; k++) mesh(rbox(0.04, 1.05, 0.04, 0.015), wood, [0, 0, 0], [0, 0, (k * Math.PI) / 4], null, wh);
    wheels.push(wh);
  }
  for (const [x, y, z, ry] of [[-0.1, 0.8, -0.28, 0], [-0.05, 0.8, 0.3, 0.04], [0.0, 1.22, 0.0, -0.06]]) {
    const c = coffinBox(m, 1.8, 0.56, 0.32); c.position.set(x, y, z); c.rotation.y = Math.PI / 2 + ry; g.add(c);
  }
  g.userData.wheels = wheels;
  return g;
}

// ---------- beat 3: the miasma (a sulking cloud with eyes) ----------
export function miasma(m, seed = 4) {
  const g = new THREE.Group(), r = rng(seed);
  const body = m("#5f6b4f", { rough: 1 }), body2 = m("#6f7a5a", { rough: 1 });
  const puffs = [];
  for (let i = 0; i < 18; i++) {
    const a = (i / 18) * Math.PI * 2, rad = 1.0 + r() * 0.9;
    const p = mesh(new THREE.SphereGeometry(rad, 24, 18), i % 3 ? body : body2, [Math.cos(a) * (2.4 + r()), Math.sin(a) * 0.9 + r() * 0.6, (r() - 0.5) * 1.6], null, null, g);
    p.castShadow = false; puffs.push({ p, base: p.position.clone(), ph: r() * 6 });
  }
  mesh(new THREE.SphereGeometry(2.0, 28, 20), body, [0, 0.3, 0.2], null, [1.5, 1, 1], g);
  const eyeW = m("#e9e4d2"), eyeK = m("#141313", { rough: 0.25 });
  for (const s of [-1, 1]) {
    mesh(new THREE.SphereGeometry(0.42, 20, 16), eyeW, [s * 0.75, 0.55, 2.0], null, [1, 0.8, 0.5], g);
    mesh(new THREE.SphereGeometry(0.2, 16, 12), eyeK, [s * 0.68, 0.45, 2.22], null, [1, 1, 0.6], g);
    mesh(rbox(0.9, 0.16, 0.2, 0.06), m("#3d4633"), [s * 0.8, 1.05, 2.1], [0, 0, s * 0.42], null, g);
  }
  mesh(new THREE.TorusGeometry(0.42, 0.07, 10, 24, Math.PI * 0.8), m("#2e3426"), [0, -0.35, 2.05], [0, 0, Math.PI * 0.1], null, g);
  g.userData.breathe = (t) => { for (const q of puffs) { const k = 1 + 0.05 * Math.sin(t * 1.6 + q.ph); q.p.scale.setScalar(k); q.p.position.copy(q.base).multiplyScalar(1 + 0.03 * Math.sin(t * 1.1 + q.ph)); } };
  return g;
}

// ---------- signs & notices ----------
export function enamelSign(m, text = "BROAD STREET") {
  const g = new THREE.Group();
  mesh(rbox(2.4, 0.56, 0.05, 0.03), m("#ffffff", { map: labelTex([text], { w: 1024, h: 240, bg: "#ece6d6", ink: "#151515", font: "700 168px 'League Gothic'", border: 10 }), rough: 0.35 }), [0, 0, 0], null, null, g);
  return g;
}
export function notice(m, lines = ["BY ORDER", "8 SEPT 1854"]) {
  const tex = paperTex("#ead9b2", 33, (g, w, h) => {
    g.fillStyle = "#1f1813"; g.textAlign = "center"; g.textBaseline = "middle";
    g.font = "700 230px 'League Gothic'"; g.fillText(lines[0], w / 2, h * 0.33);
    g.fillRect(w * 0.18, h * 0.5, w * 0.64, 8);
    g.font = "700 170px 'League Gothic'"; g.fillText(lines[1], w / 2, h * 0.68);
  });
  return mesh(rbox(0.95, 0.95, 0.012, 0.004), m("#ffffff", { map: tex, rough: 0.9 }));
}

// ---------- beat 6: brewery ----------
export function barrel(m) {
  const g = new THREE.Group();
  mesh(lathe([[0, 0], [0.36, 0], [0.42, 0.25], [0.44, 0.45], [0.42, 0.65], [0.36, 0.9], [0, 0.9]], 26), m("#7a5232"), [0, 0, 0], null, null, g);
  for (const y of [0.1, 0.32, 0.58, 0.8]) mesh(new THREE.TorusGeometry(y < 0.2 || y > 0.7 ? 0.395 : 0.44, 0.022, 8, 30), m("#2a2622", { rough: 0.5 }), [0, y, 0], [Math.PI / 2, 0, 0], null, g);
  return g;
}
export function tankard(m, full = 1) {
  const g = new THREE.Group(), pew = m("#8d8f8a", { metal: 0.5, rough: 0.4 });
  mesh(lathe([[0, 0], [0.09, 0], [0.095, 0.01], [0.085, 0.2], [0.09, 0.21], [0.075, 0.21], [0.07, 0.03], [0, 0.03]], 24), pew, [0, 0, 0], null, null, g);
  mesh(new THREE.TorusGeometry(0.06, 0.016, 8, 16, Math.PI * 1.1), pew, [0.1, 0.11, 0], [0, 0, -Math.PI * 0.55], null, g);
  if (full) {
    mesh(new THREE.CylinderGeometry(0.071, 0.07, 0.17, 20), m("#b8741f", { emissive: "#6b3d0c", ei: 0.25 }), [0, 0.115, 0], null, null, g);
    const r = rng(8);
    for (let i = 0; i < 7; i++) mesh(new THREE.SphereGeometry(0.035 + r() * 0.02, 12, 10), m("#efe4cc"), [(r() - 0.5) * 0.09, 0.21 + r() * 0.03, (r() - 0.5) * 0.09], null, null, g);
  }
  return g;
}
export function jug(m) {
  const g = new THREE.Group();
  const glass = new THREE.MeshStandardMaterial({ color: "#b9c9c4", roughness: 0.15, transparent: true, opacity: 0.45 });
  mesh(lathe([[0, 0], [0.1, 0], [0.11, 0.05], [0.1, 0.22], [0.07, 0.3], [0.075, 0.34], [0.065, 0.34], [0.06, 0.3], [0.09, 0.22], [0.1, 0.05], [0, 0.01]], 26), glass, [0, 0, 0], null, null, g).castShadow = false;
  mesh(new THREE.CylinderGeometry(0.095, 0.098, 0.2, 22), m("#7d8a6a", { rough: 0.2 }), [0, 0.11, 0], null, null, g);
  mesh(new THREE.TorusGeometry(0.07, 0.014, 8, 16, Math.PI), glass, [-0.11, 0.2, 0], [0, 0, Math.PI / 2], null, g);
  return g;
}
export function redCross(m) {
  const g = new THREE.Group(), red = m("#b8302a");
  mesh(rbox(0.62, 0.1, 0.04, 0.03), red, [0, 0, 0], [0, 0, Math.PI / 4], null, g);
  mesh(rbox(0.62, 0.1, 0.04, 0.03), red, [0, 0, 0], [0, 0, -Math.PI / 4], null, g);
  return g;
}

// ---------- beat 7: council ----------
export function gavel(m) {
  const g = new THREE.Group(), w = m("#4a2e1e");
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.2, 18), w, [0, 0, 0], [0, 0, Math.PI / 2], null, g);
  mesh(new THREE.CylinderGeometry(0.014, 0.016, 0.34, 10), w, [0, -0.17, 0], null, null, g);
  return g;
}
export function councilTable(m, w = 4.6) {
  const g = new THREE.Group();
  mesh(rbox(w, 0.08, 1.3, 0.03), m("#3a2a1e"), [0, 0.8, 0], null, null, g);
  mesh(rbox(w + 0.05, 0.72, 1.32, 0.05), m("#2d4a3a"), [0, 0.42, 0], null, null, g);
  for (let i = 0; i < 4; i++) mesh(rbox(0.3, 0.012, 0.4, 0.004), m("#ece0c4"), [-1.6 + i * 1.05, 0.85, 0.2], [0, (i - 1.5) * 0.15, 0], null, g);
  return g;
}

// ---------- beat 9: microscope + bacteria ----------
export function microscope(m) {
  const g = new THREE.Group(), brass = m("#b8873e", { metal: 0.6, rough: 0.38 }), black = m("#1c1a18", { rough: 0.4 });
  mesh(rbox(0.32, 0.05, 0.26, 0.02), black, [0, 0.025, 0], null, null, g);
  mesh(rbox(0.06, 0.28, 0.06, 0.02), brass, [0, 0.19, -0.08], null, null, g);
  mesh(rbox(0.2, 0.02, 0.16, 0.01), black, [0, 0.2, 0.02], null, null, g);
  const tube = new THREE.Group(); tube.position.set(0, 0.32, 0.0); tube.rotation.x = -0.35; g.add(tube);
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.3, 20), brass, [0, 0.12, 0], null, null, tube);
  mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.05, 20), brass, [0, 0.28, 0], null, null, tube);
  mesh(new THREE.CylinderGeometry(0.02, 0.028, 0.06, 16), black, [0, -0.05, 0], null, null, tube);
  mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.02, 20), m("#d9e3e8", { rough: 0.1 }), [0, 0.305, 0], null, null, tube);
  mesh(new THREE.CylinderGeometry(0.045, 0.045, 0.008, 20), m("#cfd6d9", { rough: 0.08, metal: 0.8 }), [0, 0.09, 0.05], [0.5, 0, 0], null, g);
  g.userData.tube = tube;
  return g;
}
export function comma(m, col = "#7f9a5c") {
  const g = new THREE.Group();
  const curve = new THREE.EllipseCurve(0, 0, 0.5, 0.5, Math.PI * 0.1, Math.PI * 0.95, false);
  const pts = curve.getPoints(20).map((p) => V(p.x, p.y, 0));
  const path = new THREE.CatmullRomCurve3(pts);
  mesh(new THREE.TubeGeometry(path, 30, 0.16, 14), m(col, { rough: 0.6 }), [0, 0, 0], null, null, g);
  for (const p of [pts[0], pts[pts.length - 1]]) mesh(new THREE.SphereGeometry(0.16, 14, 12), m(col, { rough: 0.6 }), [p.x, p.y, 0], null, null, g);
  const fl = new THREE.CatmullRomCurve3([pts[0], V(pts[0].x + 0.25, pts[0].y - 0.3, 0), V(pts[0].x + 0.1, pts[0].y - 0.7, 0), V(pts[0].x + 0.35, pts[0].y - 1.05, 0)]);
  mesh(new THREE.TubeGeometry(fl, 24, 0.025, 6), m("#5e7444"), [0, 0, 0], null, null, g);
  return g;
}

// ---------- beat 10: stopwatch ----------
export function stopwatch(m) {
  const g = new THREE.Group(), steel = m("#c9ccd1", { metal: 0.7, rough: 0.32 });
  mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.12, 40), steel, [0, 0, 0], [Math.PI / 2, 0, 0], null, g);
  const faceTex = canvasTex(512, 512, (c, w, h) => {
    c.fillStyle = "#f5f3ee"; c.beginPath(); c.arc(w / 2, h / 2, w / 2, 0, Math.PI * 2); c.fill();
    c.strokeStyle = "#1c1c1c";
    for (let i = 0; i < 60; i++) { const a = (i / 60) * Math.PI * 2, r0 = i % 5 ? 220 : 200; c.lineWidth = i % 5 ? 4 : 10; c.beginPath(); c.moveTo(w / 2 + Math.sin(a) * r0, h / 2 - Math.cos(a) * r0); c.lineTo(w / 2 + Math.sin(a) * 240, h / 2 - Math.cos(a) * 240); c.stroke(); }
  });
  mesh(new THREE.CircleGeometry(0.37, 48), m("#ffffff", { map: faceTex, rough: 0.6 }), [0, 0, 0.062], null, null, g);
  mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16), steel, [0, 0.49, 0], null, null, g);
  mesh(new THREE.TorusGeometry(0.1, 0.025, 8, 20), steel, [0, 0.62, 0], null, null, g);
  const hand = new THREE.Group(); hand.position.z = 0.075; g.add(hand);
  mesh(rbox(0.025, 0.3, 0.012, 0.006), m("#b8302a"), [0, 0.12, 0], null, null, hand);
  mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.02, 14), m("#1c1c1c"), [0, 0, 0.005], [Math.PI / 2, 0, 0], null, hand);
  g.userData.hand = hand;
  return g;
}
