import * as THREE from "three";
import { P, R, Z, TAU } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { ribbon, spiralPts } from "../geo/ribbon";

const SPRING_N = 200;

export function buildBalance(scene: THREE.Scene) {
  const group = new THREE.Group();
  group.position.set(P.balance.x, P.balance.y, Z.balance);
  scene.add(group);

  const rim = new THREE.Shape();
  rim.absarc(0, 0, R.balance, 0, TAU, false);
  const hole = new THREE.Path();
  hole.absarc(0, 0, 47, 0, TAU, true);
  rim.holes.push(hole);
  group.add(mesh(ext(rim, 5, .6), M.gilt, 0, 0, 0));

  for (const a of [0, Math.PI / 2]) {
    const c = mesh(new THREE.BoxGeometry(94, 8, 4), M.gilt, 0, 0, 2.5);
    c.rotation.z = a;
    group.add(c);
  }
  for (let i = 0; i < 8; i++) {
    const g = new THREE.Group();
    g.rotation.z = i * TAU / 8;
    const sc = new THREE.CylinderGeometry(2.6, 2.6, 6, 12);
    sc.rotateZ(Math.PI / 2);
    g.add(mesh(sc, M.gilt2, 52.5, 0, 2.5));
    group.add(g);
  }
  group.add(mesh(cylZ(11, 11, 3, 24), M.steel2, 0, 0, -4));          // roller
  group.add(mesh(cylZ(2.5, 2.5, 14, 16), M.steel2, 0, 0, 1));        // staff
  group.add(mesh(cylZ(4, 4, 2, 16), M.steel2, 0, 0, 8));             // collet

  const jewelA = Math.atan2(P.fork.y - P.balance.y, P.fork.x - P.balance.x);
  const rollerJewel = mesh(new THREE.BoxGeometry(2.2, 3.2, 3.4), M.ruby, 0, 0, -4);
  rollerJewel.position.set(Math.cos(jewelA) * 11, Math.sin(jewelA) * 11, -4);
  rollerJewel.rotation.z = jewelA;
  group.add(rollerJewel);

  /* hairspring rebuilt each frame (breathing) */
  const springMesh = mesh(
    ribbon(spiralPts(5.5, 4, 33.6, SPRING_N, 0, 0), 1.6, .8),
    M.blued, P.balance.x, P.balance.y, Z.spring, false,
  );
  scene.add(springMesh);
  scene.add(mesh(new THREE.BoxGeometry(3, 3, 4), M.steel2, P.balance.x + 33.6, P.balance.y, Z.spring));

  const setSpring = (th: number) => {
    springMesh.geometry.dispose();
    springMesh.geometry = ribbon(spiralPts(5.5, 4, 33.6, SPRING_N, -th * .5, 0), 1.6, .8);
  };
  return { group, setSpring };
}