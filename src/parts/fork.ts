import * as THREE from "three";
import { P, Z } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";

/* local +Y points at the escape wheel; rotation.z = forkRot + forkPhi */
export function buildFork(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.position.set(P.fork.x, P.fork.y, Z.fork);
  scene.add(group);

  const s = new THREE.Shape();
  const pts: [number, number][] = [
    [-4.5, -20], [4.5, -20], [4.5, -14], [7, 13], [4.5, 15.5],
    [-4.5, 15.5], [-7, 13], [-4.5, -14],
  ];
  s.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length; i++) s.lineTo(pts[i][0], pts[i][1]);
  s.closePath();
  const slot = new THREE.Path();
  slot.moveTo(-1.6, -18); slot.lineTo(1.6, -18); slot.lineTo(1.6, -11); slot.lineTo(-1.6, -11);
  slot.closePath();
  s.holes.push(slot);
  group.add(mesh(ext(s, 3, .4), M.steel2, 0, 0, 0));
  group.add(mesh(cylZ(5.5, 5.5, 4.5, 20), M.steel2, 0, 0, 1));

  for (const sx of [-1, 1]) {
    const st = mesh(new THREE.BoxGeometry(2.6, 5, 3), M.ruby, sx * 5.5, 12.5, 1);
    st.rotation.z = sx * .45;
    group.add(st);
  }
  return { group };
}