import * as THREE from "three";
import { Z } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { handShape } from "../geo/shapes";

/* [hour, minute, second] groups; rotation.z = -angle (y-up world) */
export function buildHands(scene: THREE.Scene): THREE.Group[] {
  const defs: [number, number, number, number, number][] = [
    [52, 28, 3.2, 6.5, Z.hour],
    [80, 30, 3.6, 7, Z.minute],
    [96, 34, 1.1, 1.6, Z.second],
  ];
  const out: THREE.Group[] = [];
  for (const [len, tail, wb, wt, z] of defs) {
    const g = new THREE.Group();
    g.position.z = z;
    g.add(mesh(ext(handShape(len, tail, wb, wt), 1.6, .3), M.gilt, 0, 0, 0));
    const cwR = tail > 30 ? 6 : 4.5;
    g.add(mesh(cylZ(cwR, cwR, 1.6, 20), M.gilt, 0, -tail + 4, 0, false));
    scene.add(g);
    out.push(g);
  }
  const cap = mesh(cylZ(7, 7, 4, 24), M.gilt, 0, 0, Z.second + 1.6);
  scene.add(cap);
  return out;
}