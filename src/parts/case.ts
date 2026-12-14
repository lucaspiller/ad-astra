import * as THREE from "three";
import { M, leatherTex } from "../materials";
import { mesh, ext, cylZ } from "../geo/helpers";
import { ringShape } from "../geo/shapes";

/* lathe around Z from a (radius, z) profile */
function lathe(pts: [number, number][], seg = 120) {
  const g = new THREE.LatheGeometry(pts.map(([r, z]) => new THREE.Vector2(r, z)), seg);
  g.rotateX(Math.PI / 2);
  return g;
}
function poly(pts: [number, number][]) {
  const s = new THREE.Shape();
  pts.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
  s.closePath();
  return s;
}

export function buildCase(scene: THREE.Scene) {
  /* stepped black mid-case */
  scene.add(mesh(lathe([
    [150, -36], [214, -36], [222, -28], [222, 6], [230, 10],
    [230, 26], [238, 30], [238, 44], [246, 48], [246, 58],
  ]), M.caseBlack));
  /* polished gold bezel chamfer + inner flange */
  scene.add(mesh(lathe([[246, 58], [234, 72], [214, 78], [212, 52]]), M.gilt));

  /* skeleton case-back: black annulus, gold engraving ring,
     three spokes carrying the centre boss so the movement shows through */
  scene.add(mesh(ext(ringShape(150, 216), 3, .4), M.caseBlack, 0, 0, -38));
  scene.add(mesh(ext(ringShape(188, 206), 1.6, .3), M.gilt, 0, 0, -40.5));
  for (let k = 0; k < 3; k++) {
    const sp = mesh(new THREE.BoxGeometry(7.5, 300, 2.5), M.gilt2, 0, 0, -40.5, false);
    sp.rotation.z = k * Math.PI / 3;
    scene.add(sp);
  }
  scene.add(mesh(cylZ(20, 20, 2, 32), M.gilt, 0, 0, -40.5));

  /* angular lugs */
  const lug = poly([[-30, 0], [30, 0], [40, 64], [-40, 64]]);
  for (const sx of [-1, 1]) for (const sy of [-1, 1]) {
    const m = mesh(ext(lug, 26, 3), M.caseBlack, sx * 46, sy * 212, -26);
    if (sy < 0) m.rotation.z = Math.PI;
    scene.add(m);
  }

  /* strap: tapered leather slabs, gold buckle + keepers */
  const up = poly([[-38, 262], [38, 262], [31, 462], [-31, 462]]);
  const lo = poly([[-38, -262], [38, -262], [31, -462], [-31, -462]]);
  scene.add(mesh(ext(up, 9, 2), M.leather, 0, 0, -16));
  const loTex = leatherTex.clone();
  loTex.needsUpdate = true;
  loTex.offset.set(.5, 1.31);
  const loMat = M.leather.clone();
  loMat.map = loTex;
  scene.add(mesh(ext(lo, 9, 2), loMat, 0, 0, -16));

  const buckle = poly([[-40, 455], [40, 455], [40, 502], [-40, 502]]);
  const bhole = new THREE.Path();
  bhole.moveTo(-32, 463); bhole.lineTo(32, 463); bhole.lineTo(32, 494); bhole.lineTo(-32, 494);
  bhole.closePath();
  buckle.holes.push(bhole);
  scene.add(mesh(ext(buckle, 7, 1), M.gilt, 0, 0, -15.5));
  scene.add(mesh(new THREE.BoxGeometry(2.6, 26, 2.6), M.gilt, 0, 476, -10.5, false));
  for (const y of [318, 356])
    scene.add(mesh(new THREE.BoxGeometry(72, 13, 12), M.gilt2, 0, y, -13.5, false));

}