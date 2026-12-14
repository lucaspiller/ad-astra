import * as THREE from "three";
import { TAU, ESC_TEETH, P, R } from "../constants";

/* spur gear outline */
export function spurShape(teeth: number, rTip: number, rRoot: number): THREE.Shape {
  const s = new THREE.Shape(), w = TAU / teeth;
  for (let i = 0; i < teeth; i++) {
    const a = i * w;
    const pt = (r: number, an: number) =>
      (i === 0 && r === rRoot && an === a
        ? s.moveTo(r * Math.cos(an), r * Math.sin(an))
        : s.lineTo(r * Math.cos(an), r * Math.sin(an)));
    pt(rRoot, a); pt(rTip, a + w * .10); pt(rTip, a + w * .42); pt(rRoot, a + w * .52);
  }
  s.closePath();
  return s;
}

export function circleHole(shape: THREE.Shape, x: number, y: number, r: number) {
  const p = new THREE.Path();
  p.absarc(x, y, r, 0, TAU, true);
  shape.holes.push(p);
}

/* spoke openings between hub and rim */
export function spokeHoles(shape: THREE.Shape, n: number, rHub: number, rRim: number, spokeW: number) {
  const step = TAU / n, half = spokeW / (2 * ((rHub + rRim) / 2));
  for (let i = 0; i < n; i++) {
    const g0 = i * step + half, g1 = (i + 1) * step - half;
    const p = new THREE.Path();
    p.absarc(0, 0, rRim, g0, g1, false);
    p.absarc(0, 0, rHub, g1, g0, true);
    p.closePath();
    shape.holes.push(p);
  }
}

/* club-tooth escape wheel */
export function escapeShape(r: number): THREE.Shape {
  const s = new THREE.Shape(), w = TAU / ESC_TEETH;
  const pt = (rr: number, an: number, first = false) =>
    first ? s.moveTo(rr * Math.cos(an), rr * Math.sin(an))
          : s.lineTo(rr * Math.cos(an), rr * Math.sin(an));
  for (let i = 0; i < ESC_TEETH; i++) {
    const a = i * w;
    pt(r, a, i === 0);
    pt(r, a + w * .34);
    pt(r * .80, a + w * .46);
    pt(r * .72, a + w * .70);
    pt(r * .72, a + w * .96);
  }
  s.closePath();
  for (let i = 0; i < 3; i++) {
    const a = i * TAU / 3 + .5;
    circleHole(s, Math.cos(a) * r * .42, Math.sin(a) * r * .42, r * .26);
  }
  circleHole(s, 0, 0, r * .14);
  return s;
}

/* disc of radius r with a circular bite at (bx,by). The bite circle may
   cross the outline, so the hole lives in the outline itself (one loop,
   earcut-safe) instead of Shape.holes */
export function bittenDisc(r: number, bx: number, by: number, br: number): THREE.Shape {
  const d = Math.hypot(bx, by), ub = Math.atan2(by, bx);
  const phi = Math.acos(Math.min(1, Math.max(-1, (d * d + r * r - br * br) / (2 * d * r))));
  const theta = Math.acos(Math.min(1, Math.max(-1, (d * d + br * br - r * r) / (2 * d * br))));
  const ia = ub + phi, ib = ub - phi;
  const pa = [Math.cos(ia) * r, Math.sin(ia) * r];
  const aA = Math.atan2(pa[1] - by, pa[0] - bx);
  const aBt = 2 * ub - aA;                     /* mirror of aA about the centre line */
  const s = new THREE.Shape();
  s.moveTo(pa[0], pa[1]);
  s.absarc(0, 0, r, ia, ib, false);            /* long way round, away from the bite */
  s.absarc(bx, by, br, aBt, aA, aBt < aA);     /* back along the bite circle, O side */
  s.closePath();
  return s;
}

/* bittenDisc with a plain centre hole (hole stays inside the outline) */
export function bittenRing(r: number, bx: number, by: number, br: number, ri: number): THREE.Shape {
  const s = bittenDisc(r, bx, by, br);
  circleHole(s, 0, 0, ri);
  return s;
}

/* n-point star */
export function starShape(n: number, ro: number, ri: number): THREE.Shape {
  const s = new THREE.Shape();
  for (let k = 0; k < n * 2; k++) {
    const r = k % 2 ? ri : ro, a = Math.PI / 2 + k * Math.PI / n;
    k ? s.lineTo(Math.cos(a) * r, Math.sin(a) * r) : s.moveTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  s.closePath();
  return s;
}

/* flat annulus */
export function ringShape(r0: number, r1: number): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(0, 0, r1, 0, TAU, false);
  circleHole(s, 0, 0, r0);
  return s;
}

/* chapter ring: disc minus (inner circle ∪ aperture circle) as one hole loop */
export function dialRingShape(): THREE.Shape {
  const s = new THREE.Shape();
  s.absarc(0, 0, R.dialR, 0, TAU, false);
  const A = { x: 0, y: 0, r: R.chapterR0 };
  const B = { x: P.balance.x, y: P.balance.y, r: R.apertureR };
  const d = Math.hypot(B.x - A.x, B.y - A.y);
  const a = (A.r * A.r - B.r * B.r + d * d) / (2 * d);
  const h = Math.sqrt(A.r * A.r - a * a);
  const ux = (B.x - A.x) / d, uy = (B.y - A.y) / d;
  const mx = A.x + ux * a, my = A.y + uy * a;
  const i1 = [mx + uy * h, my - ux * h], i2 = [mx - uy * h, my + ux * h];
  const p = new THREE.Path();
  const tA1 = Math.atan2(i1[1] - A.y, i1[0] - A.x), tA2 = Math.atan2(i2[1] - A.y, i2[0] - A.x);
  const tB1 = Math.atan2(i1[1] - B.y, i1[0] - B.x), tB2 = Math.atan2(i2[1] - B.y, i2[0] - B.x);
  p.absarc(A.x, A.y, A.r, tA1, tA2, true);
  p.absarc(B.x, B.y, B.r, tB2, tB1, true);
  p.closePath();
  s.holes.push(p);
  return s;
}

/* syringe hand pointing +Y (12 o'clock) */
export function handShape(len: number, tail: number, wBody: number, wTip: number): THREE.Shape {
  const s = new THREE.Shape();
  s.moveTo(-wBody, -tail);
  s.lineTo(-wBody, len - 26);
  s.lineTo(-wTip, len - 26);
  s.lineTo(0, len);
  s.lineTo(wTip, len - 26);
  s.lineTo(wBody, len - 26);
  s.lineTo(wBody, -tail);
  s.closePath();
  return s;
}