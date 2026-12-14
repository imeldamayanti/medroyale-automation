// Bundle entry: window.Pump3D = { mount, shots } (built by tools/build.mjs into assets/js/pump3d.js)
import { mount } from "./runtime.js";
import * as b13 from "./shots/b01-03.js";
import { s05a } from "./shots/s05.js";
import * as b46 from "./shots/b04-06.js";
import * as b710 from "./shots/b07-10.js";

const shots = { s05a };
for (const [k, v] of Object.entries({ ...b13, ...b46, ...b710 })) if (/^s\d/.test(k)) shots[k] = v;
window.Pump3D = { mount, shots };
