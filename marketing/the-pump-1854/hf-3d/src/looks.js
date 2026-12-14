// Three look options for the look test (SPEC.md §LOOK). Every value here is a number the SPEC names.
// Units: light intensities are three.js physical units (point/spot in candela, directional in lux-ish).
export const LOOKS = {
  // A: night, warm gaslight against teal fog, matte clay
  A: {
    name: "Gaslight Clay",
    fog: "#1f3438", fogDensity: 0.034, bg: "#1f3438",
    hemi: { sky: "#3d5c64", ground: "#1b1511", i: 0.55 },
    moon: { c: "#9cc3d6", i: 0.75, pos: [-14, 22, -40], shadow: false },
    key: { c: "#ffbe72", i: 260, pos: [5.4, 5.6, -11.2], angle: 0.78, pen: 0.85, decay: 1.6, dist: 34 },
    lamp: { c: "#ffb45e", i: 34, glass: "#ffcf8a", glassI: 3.2 },
    mat: { kind: "clay", rough: 0.82 },
    win: { lit: "#ff9f45", litI: 1.25, dark: "#151d22", litShare: 0.26 },
    pal: {
      brick: ["#8c4b3b", "#7b5243", "#94634a", "#83463c"], trim: "#cbbfa8", stucco: "#b9ab90", paint: ["#8a9a86", "#b59a74", "#6f7f86"],
      door: ["#2f4a3f", "#5b2a2a", "#26364a", "#4a3a26"], parapet: "#5d3d33", chimney: "#6e463a", pot: "#b0603c",
      cobble: "#4c4942", cobbleVar: 0.035, pave: "#6d685d", kerb: "#8a8478",
      iron: "#1f2c2b", brass: "#c08a3e", stone: "#8a8476", coffin: "#17161a", water: "#273a3a",
      coat: "#2b2a33", coat2: "#4a3b2e", coat3: "#3d4a3a", skin: "#e8b48f", skin2: "#c98f6b", hair: "#6b5d52",
      shirt: "#efe8da", skirt: "#5a3440", shawl: "#7b6a4e",
    },
    exposure: 1.08,
  },
  // B: night, cold moonlight key, sickly verdigris, glossy vinyl toys
  B: {
    name: "Moonlit Vinyl",
    fog: "#2c4744", fogDensity: 0.027, bg: "#2c4744",
    hemi: { sky: "#5f7f86", ground: "#151a19", i: 0.4 },
    moon: { c: "#c3dcf2", i: 2.6, pos: [-18, 26, -30], shadow: true },
    key: { c: "#ffdca6", i: 90, pos: [5.4, 5.6, -11.2], angle: 0.7, pen: 0.9, decay: 1.6, dist: 26 },
    lamp: { c: "#ffd9a0", i: 16, glass: "#ffe6bd", glassI: 2.4 },
    mat: { kind: "vinyl", rough: 0.34, clearcoat: 0.85, clearcoatRough: 0.22 },
    win: { lit: "#ffc27a", litI: 1.1, dark: "#121a19", litShare: 0.14 },
    pal: {
      brick: ["#6f5a55", "#5f5853", "#76625a", "#665650"], trim: "#b9bab0", stucco: "#a3a59a", paint: ["#7b8f87", "#8c8475", "#6a7a7e"],
      door: ["#3c5b57", "#2f3f4f", "#55433f", "#3b4a3a"], parapet: "#4b4441", chimney: "#59504b", pot: "#8f6a55",
      cobble: "#3e4846", cobbleVar: 0.03, pave: "#5d6461", kerb: "#7d8480",
      iron: "#4f8c7a", brass: "#d2b46a", stone: "#7c817c", coffin: "#121416", water: "#1d2f2d",
      coat: "#262b33", coat2: "#3f4a4e", coat3: "#4a3f3a", skin: "#e2b799", skin2: "#c3967a", hair: "#59544f",
      shirt: "#e6e8e2", skirt: "#3f4b5a", shawl: "#6b6d5e",
    },
    exposure: 1.0,
  },
  // C: dusk pea-souper, low sun through ochre fog, felt/wool toys
  C: {
    name: "Pea-souper Felt",
    fog: "#b99a63", fogDensity: 0.045, bg: "#b99a63",
    hemi: { sky: "#ead09a", ground: "#4f3d2a", i: 1.25 },
    moon: { c: "#ffd49a", i: 1.7, pos: [6, 9, -60], shadow: true },
    key: { c: "#ffc684", i: 60, pos: [5.4, 5.6, -11.2], angle: 0.75, pen: 0.9, decay: 1.6, dist: 22 },
    lamp: { c: "#ffc37a", i: 10, glass: "#ffd9a4", glassI: 1.8 },
    mat: { kind: "felt", rough: 1.0, sheen: 1.0, sheenRough: 0.55 },
    win: { lit: "#ffae55", litI: 1.0, dark: "#26221c", litShare: 0.24 },
    pal: {
      brick: ["#6e4a3a", "#604636", "#7a5440", "#684234"], trim: "#c9b48c", stucco: "#b39d76", paint: ["#8b8a64", "#a07e58", "#6f6a58"],
      door: ["#6e2f2a", "#2e4a5c", "#3e5236", "#5a4630"], parapet: "#4f3a2e", chimney: "#5d4335", pot: "#a3603e",
      cobble: "#6a5d4a", cobbleVar: 0.03, pave: "#857760", kerb: "#9a8c72",
      iron: "#2a2a2c", brass: "#b8873e", stone: "#958a74", coffin: "#1a1612", water: "#3b3a2e",
      coat: "#2e2b2c", coat2: "#5a4636", coat3: "#44503a", skin: "#e6b38e", skin2: "#c68e68", hair: "#5e4f43",
      shirt: "#ece2cc", skirt: "#6a3a34", shawl: "#8a7650",
    },
    exposure: 1.12,
  },
};
