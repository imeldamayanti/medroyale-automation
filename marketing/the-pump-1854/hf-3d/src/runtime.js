// One shared WebGL renderer for the whole film (Chrome caps live contexts at ~16, the film has 21 shots).
// Each shot's sub-composition owns a 2D <canvas>; on every hf-seek the active shot is drawn by the shared
// renderer and copied into that canvas. Every frame is a pure function of film time.
import * as THREE from "three";

export const W = 1080;
export const H = 1920;

let renderer = null;
const shots = [];
let fontsOK = false;

// Canvas textures (map, labels, signs) draw with League Gothic: build scenes only after the face is loaded.
const fontsReady = (document.fonts ? Promise.all([
  document.fonts.load("700 100px 'League Gothic'"),
  document.fonts.load("800 50px 'Nunito'"),
]).catch(() => {}) : Promise.resolve()).then(() => { fontsOK = true; for (const s of shots) renderShotAt(s, null); });
window.__hf = window.__hf || {};
window.__hf.buildReady = window.__hf.buildReady || {};
window.__hf.buildReady.pump3d = fontsReady;

function getRenderer() {
  if (renderer) return renderer;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  renderer = new THREE.WebGLRenderer({ canvas: c, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(1);
  renderer.setSize(W, H, false);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  return renderer;
}

// The host element that mounts this sub-composition carries the absolute start + duration.
function hostTiming(el) {
  let n = el;
  while (n && n !== document.body) {
    // authored host: data-composition-src; once HyperFrames inlines the scene it becomes data-composition-file,
    // and data-duration moves to data-hf-authored-duration
    const isHost = n.hasAttribute && n.hasAttribute("data-start") &&
      (n.hasAttribute("data-composition-src") || n.hasAttribute("data-composition-file") || n.hasAttribute("data-hf-scene"));
    if (isHost) {
      const d = n.getAttribute("data-duration") ?? n.getAttribute("data-hf-authored-duration");
      return { start: parseFloat(n.getAttribute("data-start")), dur: d != null ? parseFloat(d) : Infinity };
    }
    n = n.parentElement;
  }
  return null;
}

/**
 * mount(canvas, factory, opts)
 *  factory(opts) -> { scene, camera, update(localT), exposure? }
 *  opts.start / opts.dur override the host timing.
 */
export function mount(canvas, factory, opts = {}) {
  const shot = { canvas, ctx: canvas.getContext("2d"), factory, opts, built: null, timing: null };
  shots.push(shot);
  renderShotAt(shot, null);
  return shot;
}

function timingOf(shot) {
  if (shot.timing) return shot.timing;
  const ht = hostTiming(shot.canvas);
  shot.timing = {
    start: shot.opts.start ?? (ht ? ht.start : 0),
    dur: shot.opts.dur ?? (ht ? ht.dur : Infinity),
  };
  return shot.timing;
}

function renderShotAt(shot, filmT) {
  const { start, dur } = timingOf(shot);
  const t = filmT == null ? 0 : filmT - start;
  if (!fontsOK) return;
  if (filmT == null && start > 0) return;
  if (filmT != null && (t < -1e-6 || t >= dur)) return;
  const r = getRenderer();
  if (!shot.built) {
    // only one shot lives on the GPU at a time; a rebuild is deterministic, so freeing is safe
    for (const o of shots) if (o !== shot && o.built) { dispose(o.built.scene); o.built = null; }
    shot.built = shot.factory(shot.opts, r);
  }
  const b = shot.built;
  b.update(Math.max(0, t));
  r.toneMappingExposure = b.exposure ?? 1;
  r.render(b.scene, b.camera);
  shot.ctx.clearRect(0, 0, W, H);
  shot.ctx.drawImage(r.domElement, 0, 0, W, H);
}

function dispose(root) {
  const seen = new Set();
  root.traverse((o) => {
    if (o.geometry && !seen.has(o.geometry)) { seen.add(o.geometry); o.geometry.dispose(); }
    const mats = o.material ? (Array.isArray(o.material) ? o.material : [o.material]) : [];
    for (const mt of mats) {
      if (seen.has(mt)) continue;
      seen.add(mt);
      for (const k of ["map", "emissiveMap"]) if (mt[k] && !seen.has(mt[k])) { seen.add(mt[k]); mt[k].dispose(); }
      mt.dispose();
    }
    if (o.isLight && o.shadow && o.shadow.map) o.shadow.map.dispose();
  });
}

window.addEventListener("hf-seek", (e) => {
  const t = e.detail.time;
  for (const s of shots) renderShotAt(s, t);
});
