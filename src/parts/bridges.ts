import * as THREE from "three";
import { P, Z } from "../constants";
import { M } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { circleHole } from "../geo/shapes";

type Hole = [number, number, number];

function discShape(x: number, y: number, r: number, holes: Hole[] = []): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(x, y, r, 0, Math.PI * 2, false);
  for (const [hx, hy, hr] of holes) circleHole(s, hx, hy, hr);
  return s;
}
/* capsule: round-capped bar from A to B */
function capShape(ax: number, ay: number, bx: number, by: number, r: number, holes: Hole[] = []): THREE.Shape {
  const s = new THREE.Shape();
  const a = Math.atan2(by - ay, bx - ax);
  s.absarc(ax, ay, r, a + Math.PI / 2, a - Math.PI / 2, false);
  s.absarc(bx, by, r, a - Math.PI / 2, a + Math.PI / 2, false);
  s.closePath();
  for (const [hx, hy, hr] of holes) circleHole(s, hx, hy, hr);
  return s;
}
/* overlapping pieces staggered 0.02 apart: union without booleans,
   no coplanar caps to z-fight */
function bridge(scene: THREE.Scene, pieces: { shape: THREE.Shape; z: number }[]) {
  pieces.forEach((p, i) =>
    scene.add(mesh(ext(p.shape, 6, .8), M.bridge, 0, 0, p.z + i * .02)));
}

function addJewels(scene: THREE.Scene, x: number, y: number, z: number, r: number) {
  scene.add(mesh(cylZ(r, r, 1.4, 24), M.gilt, x, y, z));
  scene.add(mesh(cylZ(r * .52, r * .52, 2, 20), M.ruby, x, y, z + .4, false));
}
function addScrew(scene: THREE.Scene, x: number, y: number, z: number, r: number, a: number) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  g.rotation.z = a;
  const c = new THREE.CylinderGeometry(r, r, 2.2, 18);
  c.rotateX(Math.PI / 2);
  g.add(mesh(c, M.gilt2, 0, 0, 0));
  g.add(mesh(new THREE.BoxGeometry(r * 1.5, r * .5, .8), M.dark, 0, 0, 2.2, false));
  scene.add(g);
}
function addBoss(scene: THREE.Scene, x: number, y: number, len: number, w: number, ang: number, z: number) {
  const b = mesh(new THREE.BoxGeometry(len, w, 2.5), M.bridge, x, y, z);
  b.rotation.z = ang;
  scene.add(b);
}

export function buildBridges(scene: THREE.Scene) {
  const bh = Z.bridgeHi, bt = Z.bridge;
  const B = P.barrel, C = P.center, T = P.third, E = P.escape, L = P.balance;

  /* barrel bridge, raised above the train bridge */
  bridge(scene, [
    { shape: discShape(B.x, B.y, 94, [[B.x, B.y, 78]]), z: bh },
    { shape: capShape(B.x, B.y, -158, 54, 20, [[B.x, B.y, 78]]), z: bh },
  ]);

  /* train bridge: centre–third–escape chain + one arm to the rim */
  bridge(scene, [
    { shape: discShape(C.x, C.y, 58, [[C.x, C.y, 36]]), z: bt },
    { shape: discShape(T.x, T.y, 46, [[T.x, T.y, 26]]), z: bt },
    { shape: discShape(E.x, E.y, 30, [[E.x, E.y, 19]]), z: bt },
    { shape: capShape(C.x, C.y, T.x, T.y, 13, [[C.x, C.y, 36], [T.x, T.y, 26]]), z: bt },
    { shape: capShape(T.x, T.y, E.x, E.y, 11, [[T.x, T.y, 26], [E.x, E.y, 19]]), z: bt },
    { shape: capShape(T.x, T.y, 134, 100, 14, [[T.x, T.y, 26]]), z: bt },
  ]);

  /* balance cock */
  bridge(scene, [
    { shape: discShape(L.x, L.y, 19), z: bh },
    { shape: capShape(L.x, L.y, 108, -118, 14), z: bh },
  ]);

  /* boss fingers carrying the jewels */
  const bz = bt + 7.2;
  addBoss(scene, C.x, C.y, 116, 15, .6, bz);
  addBoss(scene, T.x, T.y, 92, 13, 1.9, bz);
  addBoss(scene, E.x, E.y, 60, 11, 1.2, bz);
  addJewels(scene, C.x, C.y, bz + 1.4, 13);
  addJewels(scene, T.x, T.y, bz + 1.4, 10);
  addJewels(scene, E.x, E.y, bz + 1.4, 8);
  addJewels(scene, L.x, L.y, bh + 6, 15);
  addScrew(scene, -158, 54, bh + 6, 7, 2.1);
  addScrew(scene, 134, 100, bt + 6, 7, .7);
  addScrew(scene, 108, -118, bh + 6, 6.5, 1.4);
}