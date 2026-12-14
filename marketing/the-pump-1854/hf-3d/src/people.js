// Toy people: 1 : 2.4 head to body (head 0.52 m on a 1.24 m body), rounded chunky forms, simple faces.
// Generic Victorian archetypes only, never likenesses. Face points +z.
import * as THREE from "three";
import { rbox, lathe } from "./kit.js";
import { lerp } from "./util.js";

// mouth: [curve (-1 frown .. 1 smile), open 0..1.6]
const MOUTHS = { smile: [0.75, 0], flat: [0.15, 0], worried: [-0.6, 0], open: [0.3, 1], gasp: [0, 1.6] };

/**
 * person(m, look, o) -> { group, head, arms, pose(p) }
 * o: { coat, skin, skin2, hair, trousers, hat: "top"|"bowler"|"bonnet"|"cap"|null, skirt, skirtC, shawl, apron, sideburns, scale }
 * pose p: { armL: [x, z], armR: [x, z] (shoulder radians), yaw, pitch, roll, lean, brow (-1 cross .. 1 sad), mouth, blink 0..1 }
 */
export function person(m, look, o = {}) {
  const P = look.pal;
  const g = new THREE.Group();
  const body = new THREE.Group(); g.add(body);
  const coat = m(o.coat || P.coat), skin = m(o.skin || P.skin), hair = m(o.hair || P.hair), shirt = m(P.shirt);
  const dark = m("#141313", { rough: 0.25 });
  const add = (parent, geo, mat, pos, rot, scl) => {
    const x = new THREE.Mesh(geo, mat); x.position.set(...pos); if (rot) x.rotation.set(...rot); if (scl) x.scale.set(...scl);
    x.castShadow = true; x.receiveShadow = true; parent.add(x); return x;
  };
  if (!o.skirt) {
    for (const s of [-1, 1]) {
      add(body, new THREE.CapsuleGeometry(0.085, 0.36, 6, 12), m(o.trousers || "#2a2826"), [s * 0.1, 0.36, 0]);
      add(body, rbox(0.15, 0.1, 0.27, 0.045), dark, [s * 0.1, 0.05, 0.05]);
    }
    add(body, lathe([[0.0, 0.42], [0.3, 0.42], [0.28, 0.6], [0.23, 0.82], [0.27, 1.0], [0.27, 1.1], [0.2, 1.2], [0.09, 1.25], [0, 1.26]], 28), coat, [0, 0, 0], null, [1, 1, 0.82]);
    add(body, rbox(0.16, 0.22, 0.05, 0.02), shirt, [0, 1.1, 0.205]);
  } else {
    add(body, lathe([[0.0, 0.02], [0.42, 0.02], [0.4, 0.15], [0.33, 0.5], [0.24, 0.8], [0.0, 0.81]], 28), m(o.skirtC || P.skirt), [0, 0, 0], null, [1, 1, 0.9]);
    add(body, lathe([[0.0, 0.78], [0.24, 0.78], [0.25, 1.0], [0.25, 1.1], [0.18, 1.2], [0.08, 1.25], [0, 1.26]], 24), coat, [0, 0, 0], null, [1, 1, 0.85]);
    add(body, lathe([[0.0, 0.95], [0.32, 0.95], [0.3, 1.08], [0.2, 1.2], [0.0, 1.22]], 24), m(o.shawl || P.shawl), [0, 0, 0], null, [1, 1, 0.9]);
    if (o.apron) add(body, rbox(0.38, 0.55, 0.04, 0.02), shirt, [0, 0.5, 0.33], [-0.18, 0, 0]);
  }
  // head
  const head = new THREE.Group(); head.position.set(0, 1.26, 0); body.add(head);
  add(head, new THREE.SphereGeometry(0.26, 32, 24), skin, [0, 0.25, 0], null, [1, 0.98, 0.95]);
  for (const s of [-1, 1]) add(head, new THREE.SphereGeometry(0.05, 12, 10), skin, [s * 0.25, 0.24, 0], null, [0.6, 1, 0.8]);
  add(head, new THREE.SphereGeometry(0.048, 14, 10), m(o.skin2 || P.skin2), [0, 0.22, 0.25]);
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Group(); e.position.set(s * 0.088, 0.29, 0.222); head.add(e);
    add(e, new THREE.SphereGeometry(0.04, 16, 12), dark, [0, 0, 0], null, [0.9, 1.25, 0.6]);
    add(e, new THREE.SphereGeometry(0.011, 8, 6), m("#ffffff", { emissive: "#ffffff", ei: 0.6 }), [0.012, 0.02, 0.022]);
    eyes.push(e);
  }
  const brows = [-1, 1].map((s) => add(head, rbox(0.085, 0.022, 0.03, 0.01), hair, [s * 0.09, 0.37, 0.215]));
  const mouth = new THREE.Group(); mouth.position.set(0, 0.14, 0.235); head.add(mouth);
  const arc = add(mouth, new THREE.TorusGeometry(0.045, 0.011, 8, 20, Math.PI * 0.8), m("#5a2a26"), [0, 0, 0], [0, 0, Math.PI * 1.1]);
  const open = add(mouth, new THREE.SphereGeometry(0.03, 12, 10), m("#3a1716"), [0, 0, 0], null, [1, 0.01, 0.4]);
  if (o.sideburns) for (const s of [-1, 1]) add(head, rbox(0.05, 0.14, 0.08, 0.02), hair, [s * 0.235, 0.2, 0.06]);
  if (o.hat === "top") {
    const h = new THREE.Group(); h.position.set(0, 0.45, -0.01); h.rotation.z = 0.06; head.add(h);
    add(h, new THREE.CylinderGeometry(0.29, 0.29, 0.03, 32), m("#1b1a1c", { rough: 0.5 }), [0, 0, 0]);
    add(h, new THREE.CylinderGeometry(0.17, 0.16, 0.34, 28), m("#1b1a1c", { rough: 0.5 }), [0, 0.18, 0]);
    add(h, new THREE.CylinderGeometry(0.163, 0.163, 0.05, 28), m("#3a2d28"), [0, 0.05, 0]);
  } else if (o.hat === "bowler") {
    add(head, new THREE.SphereGeometry(0.2, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), m("#2a2420", { rough: 0.5 }), [0, 0.44, 0]);
    add(head, new THREE.CylinderGeometry(0.28, 0.28, 0.025, 28), m("#2a2420", { rough: 0.5 }), [0, 0.44, 0]);
  } else if (o.hat === "cap") {
    add(head, new THREE.SphereGeometry(0.25, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2.4), m(o.capC || "#4a4036"), [0, 0.35, -0.01], null, [1, 0.55, 1]);
    add(head, rbox(0.28, 0.025, 0.14, 0.01), m(o.capC || "#4a4036"), [0, 0.39, 0.22], [0.15, 0, 0]);
  } else if (o.hat === "bonnet") {
    add(head, new THREE.SphereGeometry(0.29, 24, 16, 0, Math.PI * 2, 0, Math.PI * 0.62), m(o.bonnetC || "#d9cbb0"), [0, 0.26, -0.04], [-0.35, 0, 0]);
  } else {
    add(head, new THREE.SphereGeometry(0.265, 24, 14, 0, Math.PI * 2, 0, Math.PI / 2.6), hair, [0, 0.27, -0.02]);
  }
  const arms = [-1, 1].map((s) => {
    const a = new THREE.Group(); a.position.set(s * 0.26, 1.13, 0); body.add(a);
    add(a, new THREE.CapsuleGeometry(0.072, 0.36, 6, 12), coat, [0, -0.25, 0]);
    const hand = add(a, new THREE.SphereGeometry(0.07, 14, 10), skin, [0, -0.53, 0]);
    a.userData.hand = hand;
    return a;
  });
  if (o.scale) g.scale.setScalar(o.scale);

  function pose(p = {}) {
    const [lx, lz] = p.armL || [0, -0.12], [rx, rz] = p.armR || [0, 0.12];
    arms[0].rotation.set(lx, 0, lz);
    arms[1].rotation.set(rx, 0, rz);
    head.rotation.set(p.pitch || 0, p.yaw || 0, p.roll || 0);
    body.rotation.x = p.lean || 0;
    const b = p.brow || 0;
    brows[0].rotation.z = -b * 0.35; brows[1].rotation.z = b * 0.35;
    brows[0].position.y = brows[1].position.y = 0.37 + Math.abs(b) * 0.012;
    const [curve, op] = MOUTHS[p.mouth || "flat"] || MOUTHS.flat;
    arc.rotation.z = curve < 0 ? Math.PI * 0.1 : Math.PI * 1.1;
    arc.position.y = curve < 0 ? -0.035 : 0;
    arc.scale.set(1, lerp(0.25, 1, Math.abs(curve)), 1);
    open.scale.set(1, lerp(0.01, 0.9, op / 1.6), 0.4);
    const bl = 1 - (p.blink || 0) * 0.92;
    for (const e of eyes) e.scale.y = bl;
  }
  pose({});
  return { group: g, head, arms, pose };
}
