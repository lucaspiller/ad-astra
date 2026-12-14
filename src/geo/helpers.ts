import * as THREE from "three";

/* extrude a shape along +Z with a small bevel; base sits at z=0 */
export function ext(shape: THREE.Shape, h: number, bev = .5, curveSeg = 20): THREE.ExtrudeGeometry {
  const g = new THREE.ExtrudeGeometry(shape, {
    depth: h, bevelEnabled: bev > 0, bevelThickness: bev, bevelSize: bev,
    bevelSegments: 2, curveSegments: curveSeg,
  });
  g.translate(0, 0, bev);
  return g;
}

export function mesh(g: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0, shadow = true): THREE.Mesh {
  const o = new THREE.Mesh(g, m);
  o.position.set(x, y, z);
  o.castShadow = shadow;
  o.receiveShadow = shadow;
  return o;
}

/* cylinder with its axis on Z */
export function cylZ(rTop: number, rBot: number, h: number, seg = 24): THREE.CylinderGeometry {
  const g = new THREE.CylinderGeometry(rTop, rBot, h, seg);
  g.rotateX(Math.PI / 2);
  return g;
}