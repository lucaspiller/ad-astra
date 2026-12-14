import * as THREE from "three";
import { P, Z, TAU } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { spurShape } from "../geo/shapes";

export function buildWinding(scene: THREE.Scene) {
  const crownWheel = mesh(ext(spurShape(30, 20, 15), 3, .5), M.steel2,
    P.crownWheel.x, P.crownWheel.y, Z.crownWheel);
  const windPinion = mesh(ext(spurShape(10, 9, 6.5), 3, .4), M.steel2,
    P.windPinion.x, P.windPinion.y, Z.crownWheel);
  scene.add(crownWheel, windPinion);

  const stem = new THREE.CylinderGeometry(1.6, 1.6, 204, 12);
  stem.rotateZ(Math.PI / 2);
  scene.add(mesh(stem, M.steel2, 102, P.windPinion.y, 46.5, false));

  /* fluted crown: black knurled body, gold cap and collar */
  const crown = new THREE.Group();
  crown.position.set(206, P.windPinion.y, 46.5);
  const body = new THREE.CylinderGeometry(13, 12, 10, 22);
  body.rotateZ(Math.PI / 2);
  crown.add(mesh(body, M.caseBlack, 0, 0, 0));
  const cap = new THREE.CylinderGeometry(9.5, 9.5, 2.4, 22);
  cap.rotateZ(Math.PI / 2);
  crown.add(mesh(cap, M.gilt, 5.8, 0, 0, false));
  const collar = new THREE.CylinderGeometry(13.6, 13.6, 2.2, 22);
  collar.rotateZ(Math.PI / 2);
  crown.add(mesh(collar, M.gilt2, -4.6, 0, 0, false));
  for (let k = 0; k < 14; k++) {
    const a = k * TAU / 14;
    const f = mesh(new THREE.BoxGeometry(9.6, 1.6, 1.2), M.gilt2,
      0, Math.cos(a) * 12.6, Math.sin(a) * 12.6, false);
    f.rotation.x = a;
    crown.add(f);
  }
  scene.add(crown);

  return { crownWheel, windPinion, crown };
}