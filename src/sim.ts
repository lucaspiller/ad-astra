import { TAU, BEAT_HZ, HALF_PITCH, clamp } from "./constants";

export const RESERVE_H = 42 * 3600;
export const R0 = .82;
export const W0 = TAU * 4;                    // balance 4 Hz
export const BANK = .30, KAPPA = .86;         // fork banking, pin coupling
const KIMP = 210, CDMP = .45;                 // impulse strength, drag

export interface Kin {
  Rres: number; tauRel: number;
  escAngle: number; forkPhi: number; balTheta: number;
  beatN: number; amp: number;
  aCenter: number; aFourth: number; aThird: number; aBarrel: number;
}

function impBump(q: number): number {
  const u = q < .14 ? q + 1 : q, a = Math.abs(u - 1);
  return a < .14 ? Math.cos(Math.PI * a / .28) ** 2 : 0;
}

/* coupled balance ODE + fork + escape wheel, substepped */
export class Sim {
  simT = 0;
  barrelWind = 0; speed = 1; windHeld = false;
  private th = 4.2; private om = 0; private escB = 0; private ampTrack = 4.2;

  addWind(d: number) {
    const head = Math.max(0, 1 - R0 + this.simT / RESERVE_H);
    this.barrelWind = clamp(this.barrelWind + d, -this.simT / RESERVE_H, head);
  }

  step(dts: number): Kin {
    const Rres = clamp(R0 + this.barrelWind - this.simT / RESERVE_H, 0, 1);
    const tauRel = Math.pow(clamp(Rres * 4, 0, 1), .6);
    const h = 1 / 240;
    const nsub = Math.max(1, Math.min(60000, Math.ceil(dts / h)));
    const hs = dts / nsub;
    for (let i = 0; i < nsub; i++) {
      const bump = impBump(this.escB % 1);
      const sgn = this.om >= 0 ? 1 : -1;
      const thp = this.th, s0 = this.om >= 0;
      this.om += (-W0 * W0 * this.th + KIMP * tauRel * bump * sgn - CDMP * this.om) * hs;
      this.th += this.om * hs;
      if ((this.om >= 0) !== s0) this.ampTrack = Math.abs(thp);
      this.escB += hs * BEAT_HZ;
    }
    const q = this.escB % 1, u = q < .14 ? q + 1 : q;
    let S = (u - .86) / .28; S = S < 0 ? 0 : S > 1 ? 1 : S; S = S * S * (3 - 2 * S);
    const rv = u - .81, rb = Math.abs(rv) < .05 ? Math.cos(Math.PI * rv / .1) ** 2 : 0;
    const escAngle = (Math.floor(this.escB) + S - .035 * rb) * HALF_PITCH;
    const forkPhi = clamp(KAPPA * this.th + (this.om >= 0 ? 1 : -1) * BANK * (.25 + .75 * S), -BANK, BANK);
    const aFourth = escAngle / 12, aThird = aFourth / 6,
          aCenter = aThird / 10, aBarrel = aCenter / 7;
    return {
      Rres, tauRel, escAngle, forkPhi, balTheta: this.th,
      beatN: Math.floor(this.escB), amp: this.ampTrack,
      aCenter, aFourth, aThird, aBarrel,
    };
  }
}