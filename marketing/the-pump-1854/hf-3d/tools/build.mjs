// Bundles src/ (three.js kit + shots) into one classic script the compositions load: assets/js/pump3d.js
// Usage (from hf-3d/tools): npm run build
import { build } from "esbuild";
import { fileURLToPath } from "node:url";
import path from "node:path";
import fs from "node:fs";

const here = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(here, "..", "assets", "js", "pump3d.js");
const res = await build({
  entryPoints: [path.join(here, "..", "src", "index.js")],
  bundle: true,
  format: "iife",
  target: "es2020",
  minify: true,
  legalComments: "none",
  nodePaths: [path.join(here, "node_modules")],
  write: false,
  logLevel: "info",
});
// three.js internals: Math.random only seeds object UUIDs, requestAnimationFrame only backs setAnimationLoop
// (never called). Swap both for deterministic stand-ins so the bundle has no wall-clock or unseeded randomness.
const banner =
  "var __hfSeed=0x2f6b1d;function __hfRand(){__hfSeed=(__hfSeed+0x6d2b79f5)>>>0;var t=__hfSeed;" +
  "t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return((t^(t>>>14))>>>0)/4294967296}" +
  "function __hfNoFrame(){return 0}function __hfNoCancel(){}\n";
const code = res.outputFiles[0].text
  .replaceAll("Math.random", "__hfRand")
  .replaceAll("cancelAnimationFrame", "__hfNoCancel")
  .replaceAll("requestAnimationFrame", "__hfNoFrame");
fs.writeFileSync(out, banner + code);
console.log("wrote", out, (fs.statSync(out).size / 1024).toFixed(0) + " KB");
