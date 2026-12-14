import * as THREE from "three";
import { P, R, Z, TAU } from "../constants";
import { M, canvasTex } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { dialRingShape, starShape, ringShape, bittenDisc, bittenRing } from "../geo/shapes";

export function buildDial(scene: THREE.Scene) {
  /* recessed black base ring + raised inner level, both bitten by the
     balance aperture; no overlap, so each region blends once under ghosting */
  const bite = [P.balance.x, P.balance.y, R.apertureR + 4] as const;
  scene.add(mesh(ext(bittenRing(R.chapterR0, ...bite, 104), 2, .4),
    M.blackDial, 0, 0, Z.dial - 4, false));
  scene.add(mesh(ext(bittenDisc(104, ...bite), 2, .4),
    M.blackDial, 0, 0, Z.dial - 2, false));

  /* gold chapter ring with Roman numerals */
  scene.add(mesh(ext(dialRingShape(), 3.5, .6), M.dialGold, 0, 0, Z.dial));

  /* concentric raised gold rings around the centre */
  scene.add(mesh(ext(ringShape(30, 33), 1.4, .3), M.gilt, 0, 0, Z.dial));
  scene.add(mesh(ext(ringShape(50, 53), 1.4, .3), M.gilt, 0, 0, Z.dial + .3));

  /* celestial star ring */
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + TAU / 16;
    scene.add(mesh(ext(starShape(8, 9, 3.6), 1.2, .3), M.gilt,
      Math.cos(a) * 156, Math.sin(a) * 156, Z.dial - 2));
  }

  /* the all-seeing eye at 12: gold triangle, almond, iris, black pupil */
  const ex = 0, ey = 118, ez = Z.dial;
  const tri = new THREE.Shape();
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + k * TAU / 3;
    k ? tri.lineTo(Math.cos(a) * 27, Math.sin(a) * 27) : tri.moveTo(Math.cos(a) * 27, Math.sin(a) * 27);
  }
  tri.closePath();
  const tin = new THREE.Path();
  for (let k = 0; k < 3; k++) {
    const a = Math.PI / 2 + k * TAU / 3;
    k ? tin.lineTo(Math.cos(a) * 21, Math.sin(a) * 21) : tin.moveTo(Math.cos(a) * 21, Math.sin(a) * 21);
  }
  tin.closePath();
  tri.holes.push(tin);
  const eye = new THREE.Group();
  eye.position.set(ex, ey, ez);
  eye.add(mesh(ext(tri, 1.8, .4), M.gilt, 0, 0, 0));
  const almond = new THREE.Shape();
  almond.moveTo(-15, 0);
  almond.quadraticCurveTo(0, 10, 15, 0);
  almond.quadraticCurveTo(0, -10, -15, 0);
  eye.add(mesh(ext(almond, 1.4, .3), M.gilt, 0, 0, 1.2));
  eye.add(mesh(cylZ(6.4, 6.4, 1.6, 28), M.gilt, 0, 0, 2, false));
  eye.add(mesh(cylZ(3, 3, 1.8, 24), M.dark, 0, 0, 2.4, false));
  scene.add(eye);

  /* gold aperture bezel */
  scene.add(mesh(new THREE.TorusGeometry(R.apertureR + 1.4, 1.5, 8, 64), M.gilt,
    P.balance.x, P.balance.y, Z.dial + 3.6, false));

  /* brand */
  const brand = canvasTex(1024, 160, (g, w) => {
    g.textAlign = "center"; g.textBaseline = "middle";
    g.fillStyle = "#d9b028";
    g.font = '600 58px Georgia, "Times New Roman", serif';
    g.fillText("A D   A S T R A", w / 2, 56);
    g.fillStyle = "#a8861f";
    g.font = '400 26px Georgia, "Times New Roman", serif';
    g.fillText("· OCCULTUM · MANUFACTURE ·", w / 2, 118);
  });
  const bp = new THREE.Mesh(new THREE.PlaneGeometry(150, 23.4),
    new THREE.MeshBasicMaterial({ map: brand, transparent: true }));
  bp.position.set(0, 62, Z.dial + 1.2);   /* ext() tops out at z+h+bev */
  scene.add(bp);
}