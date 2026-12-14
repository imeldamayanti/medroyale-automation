// Beat 5 "ONE PUMP" (24.88-29.20). 5a: the deaths cluster around one pump. Establishing, 24 mm crane-down.
import * as THREE from "three";
import { LOOKS } from "../looks.js";
import { materials, world, keyLight, street, gasLamp, pump, coffinStacks, fogCards, lens } from "../kit.js";
import { person } from "../people.js";
import { ease } from "../util.js";

export const PUMP_POS = new THREE.Vector3(4.35, 0.16, -14);

export function s05a(opts = {}, renderer) {
  const look = LOOKS[(opts && opts.look) || "A"];
  const m = materials(look);
  const { scene, moon } = world(look, renderer);
  const st = street(m, look, { seed: 11, z0: 16, len: 96 });
  scene.add(st.group);

  // the pump on the right-hand pavement, spout to the road, handle toward camera
  const p = pump(m, look);
  p.position.copy(PUMP_POS);
  p.rotation.y = -Math.PI / 2;
  p.scale.setScalar(1.3); // toy exaggeration: 4.3 m tall, the hero of the street
  scene.add(p);

  const key = keyLight(look, PUMP_POS.clone().add(new THREE.Vector3(-1.2, 0, 0)));
  scene.add(key, key.target);
  moon.target.position.set(0, 0, -14);

  // gas lamps: one beside the pump (practical), others receding
  for (const [x, z, light] of [[3.95, -10.6, true], [-3.95, -24, true], [3.95, -38, false], [-3.95, 2, true]]) {
    const l = gasLamp(m, look, light);
    l.position.set(x, 0.16, z);
    scene.add(l);
  }

  // coffin-tile stacks at every door, tallest by the pump (Snow's bars, made physical)
  const stacks = [];
  for (const d of st.doors) {
    const dist = Math.abs(d.pos.z - PUMP_POS.z) + (d.side < 0 ? 2.5 : 0);
    const n = Math.round(15 * Math.exp(-dist / 7.0));
    if (n < 1) continue;
    // a second stack beside the first once a house passes 7 deaths
    const a = Math.min(n, 8), b = n - a;
    stacks.push({ x: d.side * (st.front - 0.75), z: d.pos.z - 0.25, n: a, rotY: 0, delay: 0.15 + dist * 0.04 });
    if (b > 0) stacks.push({ x: d.side * (st.front - 0.75), z: d.pos.z + 0.45, n: b, rotY: 0.2, delay: 0.15 + dist * 0.04 + a * 0.07 });
  }
  const coffins = coffinStacks(m, look, stacks, { stagger: 0.07, dur: 0.22, scale: 1.35 });
  scene.add(coffins.mesh);

  // people: a doctor with a folded map on the road (back three-quarter), a woman with a bucket at the pump
  const doc = person(m, look, { hat: "top", sideburns: true });
  doc.group.position.set(-1.3, 0, -8.2);
  doc.group.rotation.y = Math.PI * 0.78;
  scene.add(doc.group);
  const mapSheet = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.26, 0.01), m("#e8dcc0"));
  mapSheet.position.set(0, 0.62, 0.5); mapSheet.rotation.x = -0.9;
  doc.group.add(mapSheet);

  const wom = person(m, look, { skirt: true, hat: "bonnet", apron: true });
  wom.group.position.set(PUMP_POS.x - 1.2, 0.0, PUMP_POS.z + 0.3);
  wom.group.rotation.y = Math.PI * 0.5;
  wom.pose({ armL: [-0.25, -0.1], armR: [-1.1, 0.1], yaw: -0.2, pitch: 0.1, brow: 0.6, mouth: "worried" });
  scene.add(wom.group);
  const bucket = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.12, 0.26, 18, 1, true), m("#6b4f36", { side: THREE.DoubleSide }));
  bucket.position.set(-0.27, 0.42, 0.3); bucket.castShadow = true;
  wom.group.add(bucket);

  const fog = fogCards(look, { n: 30, x: [-5, 6], y: [0.2, 5], z: [6, -70], size: [6, 13], opacity: [0.1, 0.26] });
  scene.add(fog.group);

  const cam = lens(24);
  const tgt = new THREE.Vector3();
  return {
    scene, camera: cam, exposure: look.exposure,
    update(t) {
      // hero move: crane down 8.2 m -> 5.0 m and push 1.6 m toward the pump over the 2.16 s shot
      const k = ease.inOut2(t / 2.16);
      cam.position.set(THREE.MathUtils.lerp(0.2, 0.6, k), THREE.MathUtils.lerp(8.4, 5.6, k), THREE.MathUtils.lerp(2.4, 0.6, k));
      tgt.set(1.6, THREE.MathUtils.lerp(0.6, 1.2, k), -16.5);
      cam.lookAt(tgt);
      coffins.update(t);
      fog.update(t, cam);
      const bl = (t % 3.1) < 0.12 ? 1 : 0;
      doc.pose({ armL: [-0.9, -0.15], armR: [-0.5, 0.2], yaw: 0.25, pitch: -0.05, mouth: "flat", blink: bl });
    },
  };
}
