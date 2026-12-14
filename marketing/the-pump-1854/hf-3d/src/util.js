// Seeded randomness, eases, keyframes and procedural canvas textures. No Math.random anywhere in the kit.
import * as THREE from "three";

export function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export const hash = (i, s = 1) => rng((i * 2654435761) ^ (s * 40503))();

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const smooth = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
// named curves used by SPEC.md
export const ease = {
  linear: (x) => clamp(x),
  out3: (x) => 1 - Math.pow(1 - clamp(x), 3),
  out5: (x) => 1 - Math.pow(1 - clamp(x), 5),
  in3: (x) => Math.pow(clamp(x), 3),
  inOut3: (x) => { x = clamp(x); return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; },
  inOut2: (x) => { x = clamp(x); return x < 0.5 ? 2 * x * x : 1 - Math.pow(-2 * x + 2, 2) / 2; },
  // damped spring 0 -> 1, zeta = damping ratio, f = Hz
  spring: (x, zeta = 0.55, f = 2.2) => {
    if (x <= 0) return 0;
    const w = 2 * Math.PI * f, wd = w * Math.sqrt(1 - zeta * zeta);
    return 1 - Math.exp(-zeta * w * x) * (Math.cos(wd * x) + (zeta * w / wd) * Math.sin(wd * x));
  },
};
// progress of a window [t0, t0+d] with a curve
export const win = (t, t0, d, curve = ease.inOut3) => curve((t - t0) / d);

// keyed values: keys = [[t, value], ...] (numbers or arrays), eased between with curve
export function keys(t, ks, curve = ease.inOut3) {
  if (t <= ks[0][0]) return ks[0][1];
  for (let i = 0; i < ks.length - 1; i++) {
    const [t0, v0] = ks[i], [t1, v1] = ks[i + 1];
    if (t < t1) {
      const k = curve((t - t0) / (t1 - t0));
      return Array.isArray(v0) ? v0.map((v, j) => lerp(v, v1[j], k)) : lerp(v0, v1, k);
    }
  }
  return ks[ks.length - 1][1];
}

// ---------- canvas textures (deterministic: seeded draws only) ----------
function canvasTex(w, h, draw, srgb = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  draw(c.getContext("2d"), w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

// soft round puff for fog cards (white, alpha falloff)
let _puff;
export function puffTex() {
  if (_puff) return _puff;
  _puff = canvasTex(256, 256, (g, w, h) => {
    const r = rng(7);
    for (let i = 0; i < 9; i++) {
      const x = w * (0.3 + 0.4 * r()), y = h * (0.35 + 0.3 * r()), rad = w * (0.18 + 0.16 * r());
      const gr = g.createRadialGradient(x, y, 0, x, y, rad);
      gr.addColorStop(0, "rgba(255,255,255,0.32)");
      gr.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = gr; g.fillRect(0, 0, w, h);
    }
  });
  return _puff;
}

// brick wall: low-contrast courses (toy, not photographic). base = css colour
export function brickTex(base, seed = 1, contrast = 0.08) {
  return canvasTex(512, 512, (g, w, h) => {
    const r = rng(seed);
    const col = new THREE.Color(base);
    g.fillStyle = "#" + col.clone().multiplyScalar(0.78).getHexString();
    g.fillRect(0, 0, w, h);
    const bh = 32, bw = 96, gap = 5;
    for (let row = 0; row < h / bh; row++) {
      const off = row % 2 ? bw / 2 : 0;
      for (let x = -bw; x < w + bw; x += bw) {
        const c = col.clone().offsetHSL((r() - 0.5) * 0.02, 0, (r() - 0.5) * contrast * 2);
        g.fillStyle = "#" + c.getHexString();
        const rx = x + off + gap / 2, ry = row * bh + gap / 2;
        g.beginPath();
        g.roundRect(rx, ry, bw - gap, bh - gap, 7);
        g.fill();
      }
    }
  });
}

// paper (maps, notices): warm sheet with fibre noise
export function paperTex(base = "#e9dcc0", seed = 3, draw) {
  return canvasTex(1024, 1024, (g, w, h) => {
    const r = rng(seed);
    g.fillStyle = base; g.fillRect(0, 0, w, h);
    for (let i = 0; i < 1400; i++) {
      g.fillStyle = `rgba(90,60,30,${0.015 + r() * 0.03})`;
      g.fillRect(r() * w, r() * h, 1 + r() * 3, 1 + r() * 3);
    }
    if (draw) draw(g, w, h, r);
  });
}

export function textTex(lines, opts = {}) {
  const { w = 1024, h = 256, bg = "#e9dcc0", ink = "#1d1a17", font = "700 120px 'League Gothic'", align = "center" } = opts;
  return canvasTex(w, h, (g) => {
    g.fillStyle = bg; g.fillRect(0, 0, w, h);
    g.fillStyle = ink; g.font = font; g.textAlign = align; g.textBaseline = "middle";
    const lh = h / lines.length;
    lines.forEach((l, i) => g.fillText(l, align === "center" ? w / 2 : 40, lh * (i + 0.5)));
  });
}
