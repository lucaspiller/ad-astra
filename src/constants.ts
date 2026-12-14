export const TAU = Math.PI * 2;
export const clamp = (v: number, a: number, b: number) => (v < a ? a : v > b ? b : v);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

export const BPH = 28800;
export const BEAT_HZ = BPH / 3600;            // 8 beats/s
export const ESC_TEETH = 20;
export const HALF_PITCH = TAU / ESC_TEETH / 2; // 9° per beat

/* layout, y-down canvas coordinates (flipped to y-up at load) */
export const P: Record<string, { x: number; y: number }> = {
  barrel: { x: -72, y: -58 },
  center: { x: 0, y: 0 },
  fourth: { x: 0, y: 0 },
  third: { x: 34, y: -34 },
  escape: { x: 42, y: 42 },
  fork: { x: 59, y: 63 },
  balance: { x: 88, y: 96 },
  crownWheel: { x: -18, y: -89 },
  windPinion: { x: 0, y: -65 },
  gauge: { x: -106, y: 80 },
};
for (const k in P) P[k].y *= -1;

export const R = {
  barrel: 82, ratchet: 42, center: 66, fourth: 52, third: 40, escape: 24,
  thirdPinionR: 8, balance: 56, dialR: 212, chapterR0: 168, apertureR: 62,
};

/* z stack, dial side up (+Z toward viewer) */
export const Z = {
  plateTop: 0, barrel: 2, center: 6, fourth: 10, third: 14, escape: 16,
  fork: 20, roller: 22, balance: 26, spring: 34, bridge: 38, bridgeHi: 38.6,
  ratchet: 45, crownWheel: 45, dial: 52, hour: 58, minute: 60, second: 62,
};