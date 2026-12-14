import * as THREE from "three";

export type Pt3 = [number, number, number];

/* rectangle-section strip along a polyline (hairspring, barrel coil) */
export function ribbon(points: Pt3[], w: number, h: number): THREE.BufferGeometry {
  const n = points.length;
  const pos = new Float32Array(n * 4 * 3), idx: number[] = [];
  for (let i = 0; i < n; i++) {
    const p = points[i], q = points[Math.min(i + 1, n - 1)], r = points[Math.max(i - 1, 0)];
    let dx = q[0] - r[0], dy = q[1] - r[1];
    const L = Math.hypot(dx, dy) || 1;
    dx /= L; dy /= L;
    const nx = -dy * w / 2, ny = dx * w / 2;
    const c: Pt3[] = [
      [p[0] + nx, p[1] + ny, p[2] + h],
      [p[0] - nx, p[1] - ny, p[2] + h],
      [p[0] + nx, p[1] + ny, p[2]],
      [p[0] - nx, p[1] - ny, p[2]],
    ];
    for (let k = 0; k < 4; k++) {
      pos[(i * 4 + k) * 3] = c[k][0];
      pos[(i * 4 + k) * 3 + 1] = c[k][1];
      pos[(i * 4 + k) * 3 + 2] = c[k][2];
    }
  }
  for (let i = 0; i < n - 1; i++) {
    const b = i * 4;
    const quad = (a0: number, b0: number, a1: number, b1: number) =>
      idx.push(a0, b0, b1, a0, b1, a1);
    quad(b + 0, b + 4, b + 2, b + 6);
    quad(b + 1, b + 3, b + 5, b + 7);
    quad(b + 2, b + 3, b + 6, b + 7);
    quad(b + 3, b + 0, b + 7, b + 4);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* Archimedean spiral; `twist` winds the inner end (hairspring breathing) */
export function spiralPts(turns: number, r0: number, r1: number, n: number, twist: number, z: number): Pt3[] {
  const pts: Pt3[] = [];
  const th = turns * Math.PI * 2;
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), an = t * th;
    const r = r0 + (r1 - r0) * t;
    const a = an + twist * Math.pow(1 - t, 1.5);
    pts.push([Math.cos(a) * r, Math.sin(a) * r, z]);
  }
  return pts;
}