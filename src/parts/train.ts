import * as THREE from "three";
import { P, R, Z } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { spurShape, circleHole, spokeHoles, escapeShape } from "../geo/shapes";

function trainWheel(teeth: number, rTip: number, rRoot: number,
                    spokes: number, rHub: number, rRim: number, spokeW: number,
                    pinR: number, pinZ: number, mat: THREE.Material) {
  const grp = new THREE.Group();
  const sh = spurShape(teeth, rTip, rRoot);
  circleHole(sh, 0, 0, 5);
  if (spokes) spokeHoles(sh, spokes, rHub, rRim, spokeW);
  grp.add(mesh(ext(sh, 3, .5), mat, 0, 0, 0));
  grp.add(mesh(cylZ(pinR, pinR, pinZ, 20), M.steel, 0, 0, -pinZ));
  return grp;
}

export function buildTrain(scene: THREE.Scene) {
  const center = trainWheel(70, R.center, 58, 4, 12, 50, 7, 9, 4, M.gilt);
  center.position.set(P.center.x, P.center.y, Z.center);
  const fourth = trainWheel(72, R.fourth, 45, 3, 10, 40, 8, 8, 4, M.gilt);
  fourth.position.set(P.fourth.x, P.fourth.y, Z.fourth);
  const third = trainWheel(60, R.third, 33, 3, 9, 30, 7, 8, 4, M.gilt);
  third.position.set(P.third.x, P.third.y, Z.third);

  const escape = new THREE.Group();
  escape.position.set(P.escape.x, P.escape.y, Z.escape);
  escape.add(mesh(ext(escapeShape(R.escape), 2.6, .4), M.gilt, 0, 0, 0));
  escape.add(mesh(cylZ(6, 6, 4, 16), M.steel, 0, 0, -4));

  scene.add(center, fourth, third, escape);
  return { center, fourth, third, escape };
}