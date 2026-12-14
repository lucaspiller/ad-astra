import * as THREE from "three";
import { P, R, Z, lerp } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { spurShape, circleHole } from "../geo/shapes";
import { ribbon, spiralPts } from "../geo/ribbon";

const SPRING_N = 220;

export function buildBarrel(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.position.set(P.barrel.x, P.barrel.y, Z.barrel);
  scene.add(group);

  group.add(mesh(cylZ(R.barrel, R.barrel, 10, 72), M.drum, 0, 0, 5));
  group.add(mesh(cylZ(68, 68, 1.4, 64), M.dark, 0, 0, 10.4, false));
  group.add(mesh(cylZ(6, 6, 46, 24), M.steel, 0, 0, 23));

  let coilTurns = -1;
  const coil = mesh(ribbon(spiralPts(4.6, 13, 66, SPRING_N, 0, 0), 2.6, 1.2), M.gilt2, 0, 0, 11.2);
  group.add(coil);

  /* ratchet sits above the barrel bridge, turns only on winding */
  const rsh = spurShape(36, R.ratchet, R.ratchet - 6);
  circleHole(rsh, 0, 0, 6);
  const ratchet = mesh(ext(rsh, 3, .5), M.gilt, P.barrel.x, P.barrel.y, Z.ratchet);
  scene.add(ratchet);

  const setCoil = (Rres: number) => {
    const turns = lerp(3.2, 6.2, Rres);
    if (Math.abs(turns - coilTurns) < .04) return;
    coilTurns = turns;
    coil.geometry.dispose();
    coil.geometry = ribbon(spiralPts(turns, 13, 66, SPRING_N, 0, 0), 2.6, 1.2);
  };
  return { group, ratchet, setCoil };
}