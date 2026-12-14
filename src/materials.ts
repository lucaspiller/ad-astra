import * as THREE from "three";

export function std(o: THREE.MeshStandardMaterialParameters) {
  return new THREE.MeshStandardMaterial(o);
}

export function canvasTex(w: number, h: number, paint: (g: CanvasRenderingContext2D, w: number, h: number) => void) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  paint(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  t.anisotropy = 8;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* extruded-cap UVs are raw world units; map a `span`-wide world square to 0..1 */
export function worldMap(t: THREE.Texture, span: number) {
  t.repeat.set(1 / span, 1 / span);
  t.offset.set(.5, .5);
  return t;
}

/* draw in world units, y up, inside a canvas */
function worldCtx(g: CanvasRenderingContext2D, w: number, span: number) {
  g.translate(w / 2, w / 2);
  g.scale(w / span, -w / span);
}

/* ghost metal: fresnel rim lifts the alpha at grazing angles so the
   shells read as x-ray steel instead of flat glass */
function fresnel(m: THREE.MeshStandardMaterial, op: number) {
  m.transparent = true;
  m.opacity = op;
  m.depthWrite = false;
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      "#include <dithering_fragment>",
      `#include <dithering_fragment>
       float fres = pow(1.0 - abs(dot(normalize(vViewPosition), normal)), 2.2);
       gl_FragColor.a = clamp(diffuseColor.a + fres * (1.0 - diffuseColor.a) * 1.15, 0.0, 1.0);`);
  };
  m.customProgramCacheKey = () => "fresnel-ghost";
  return m;
}

const TAU = Math.PI * 2;
const GOLD = "#d3ac2e", GOLD_HI = "#e8c65a", GOLD_LO = "#9a7a1c";

export const M = {
  gilt: std({ color: 0xd9b028, metalness: 1, roughness: .24 }),
  gilt2: std({ color: 0xb8901c, metalness: 1, roughness: .38 }),
  steel: std({ color: 0xbfc6d2, metalness: 1, roughness: .26 }),
  steel2: std({ color: 0x8d95a2, metalness: 1, roughness: .36, side: THREE.DoubleSide }),
  blued: std({ color: 0x27529c, metalness: 1, roughness: .28, side: THREE.DoubleSide }),
  ruby: new THREE.MeshPhysicalMaterial({ color: 0xc22740, metalness: .1, roughness: .16, clearcoat: 1 }),
  dark: std({ color: 0x14171e, metalness: .3, roughness: .6 }),
  caseBlack: std({ color: 0x0e1014, metalness: .55, roughness: .58, flatShading: true }),
  leather: std({ color: 0xffffff, metalness: 0, roughness: .9 }),
  plate: fresnel(std({ color: 0x191c22, metalness: 1, roughness: .45 }), .34),
  bridge: fresnel(std({ color: 0x14171c, metalness: 1, roughness: .4 }), .36),
  drum: fresnel(std({ color: 0xb8901c, metalness: 1, roughness: .4 }), .35),
  dialGold: std({ color: 0xc9a227, metalness: 1, roughness: .3 }),
  blackDial: fresnel(std({ color: 0xffffff, metalness: 0, roughness: .85 }), .48),
  ring: std({ color: 0x272c37, metalness: .9, roughness: .42 }),
  lume: std({ color: 0xbfe3cf, metalness: 0, roughness: .5, emissive: 0x27423a, emissiveIntensity: .5 }),
};

/* matte blacks must not drink the room environment */
M.blackDial.envMapIntensity = .2;
M.caseBlack.envMapIntensity = .5;
M.leather.envMapIntensity = .5;

/* ghost shells and their opacities; G toggles ghost ↔ solid */
export const GHOST_MATS: [THREE.MeshStandardMaterial, number][] = [
  [M.plate, .34], [M.bridge, .36], [M.drum, .35], [M.blackDial, .48],
];

/* ---- blackened plate, gold perlage ---- */
M.plate.map = canvasTex(1024, 1024, (g, w) => {
  const s = w / 452;
  const gr = g.createRadialGradient(w / 2, w / 2, w * .1, w / 2, w / 2, w * .62);
  gr.addColorStop(0, "#1d2027"); gr.addColorStop(.75, "#14161b"); gr.addColorStop(1, "#0b0c0f");
  g.fillStyle = gr; g.fillRect(0, 0, w, w);
  g.strokeStyle = "rgba(214,178,60,.14)"; g.lineWidth = 1.4 * s;
  for (let gy = -210; gy <= 210; gy += 26)
    for (let gx = -210; gx <= 210; gx += 26) {
      const px = gx + ((gy / 26) % 2) * 13;
      if (px * px + gy * gy > 200 * 200) continue;
      g.beginPath(); g.arc(w / 2 + px * s, w / 2 + gy * s, 15 * s, 0, TAU); g.stroke();
    }
});

/* ---- baroque scroll engraving ---- */
function scrollPair(g: CanvasRenderingContext2D, s: number, mir: number) {
  g.save(); g.scale(mir, 1);
  g.beginPath();
  g.moveTo(0, 0);
  g.bezierCurveTo(s * .9, -s * .2, s * 1.3, s * .5, s * .9, s * .95);
  g.bezierCurveTo(s * .6, s * 1.3, s * .1, s * 1.1, s * .25, s * .7);
  g.stroke();
  g.beginPath();
  g.moveTo(s * .9, s * .95);
  g.bezierCurveTo(s * 1.5, s * 1.0, s * 1.7, s * .55, s * 1.45, s * .35);
  g.bezierCurveTo(s * 1.25, s * .5, s * 1.15, s * .75, s * .9, s * .95);
  g.fill();
  g.restore();
}

/* ---- bridges: black with gold filigree ---- */
M.bridge.map = worldMap(canvasTex(1024, 1024, (g, w) => {
  worldCtx(g, w, 360);
  g.fillStyle = "#101318"; g.fillRect(-180, -180, 360, 360);
  g.strokeStyle = "rgba(211,172,46,.30)"; g.fillStyle = "rgba(211,172,46,.22)";
  g.lineWidth = 1.6;
  g.beginPath(); g.moveTo(0, -170); g.lineTo(0, 170); g.stroke();
  for (let y = -150; y <= 150; y += 50) {
    g.save(); g.translate(0, y);
    scrollPair(g, 15, 1); scrollPair(g, 15, -1);
    g.restore();
  }
}), 360);

/* ---- chapter ring: gold, Roman numerals, minute track, chevrons ---- */
M.dialGold.map = worldMap(canvasTex(2048, 2048, (g, w) => {
  worldCtx(g, w, 424);
  const gr = g.createRadialGradient(0, 0, 150, 0, 0, 212);
  gr.addColorStop(0, GOLD); gr.addColorStop(.6, GOLD_HI); gr.addColorStop(1, GOLD_LO);
  g.fillStyle = gr; g.fillRect(-212, -212, 424, 424);
  /* chevron band at the outer edge */
  g.fillStyle = "#0b0c0e";
  for (let k = 0; k < 72; k++) {
    const a0 = k * TAU / 72, a1 = a0 + TAU / 144, a2 = a0 + TAU / 72;
    g.beginPath();
    g.moveTo(Math.cos(a0) * 204, Math.sin(a0) * 204);
    g.lineTo(Math.cos(a1) * 211, Math.sin(a1) * 211);
    g.lineTo(Math.cos(a2) * 204, Math.sin(a2) * 204);
    g.closePath(); g.fill();
  }
  /* minute track */
  g.strokeStyle = "#101114";
  for (let m = 0; m < 60; m++) {
    const th = Math.PI / 2 - m * TAU / 60;
    const r0 = 169, r1 = m % 5 === 0 ? 184 : 177;
    g.lineWidth = m % 5 === 0 ? 2.6 : 1.2;
    g.beginPath();
    g.moveTo(Math.cos(th) * r0, Math.sin(th) * r0);
    g.lineTo(Math.cos(th) * r1, Math.sin(th) * r1);
    g.stroke();
  }
  /* Roman numerals, upright */
  const ROM = ["XII", "I", "II", "III", "IIII", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
  g.fillStyle = "#101114";
  g.textAlign = "center"; g.textBaseline = "middle";
  ROM.forEach((n, h) => {
    const th = Math.PI / 2 - h * TAU / 12;
    g.save();
    g.translate(Math.cos(th) * 190, Math.sin(th) * 190);
    g.scale(1, -1);
    g.font = `600 ${n.length > 3 ? 24 : 28}px Georgia, "Times New Roman", serif`;
    g.fillText(n, 0, 0);
    g.restore();
  });
  g.strokeStyle = "#101114"; g.lineWidth = 1.2;
  for (const r of [168.5, 211]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
}), 424);

/* ---- recessed black dial: sunburst, eye rays, filigree, hairlines ---- */
M.blackDial.map = worldMap(canvasTex(2048, 2048, (g, w) => {
  worldCtx(g, w, 424);
  g.fillStyle = "#0a0b0d"; g.fillRect(-212, -212, 424, 424);
  /* sunburst */
  for (let k = 0; k < 240; k++) {
    const th = k * TAU / 240;
    g.strokeStyle = `rgba(211,172,46,${k % 2 ? .05 : .09})`;
    g.lineWidth = 1.6;
    g.beginPath();
    g.moveTo(Math.cos(th) * 72, Math.sin(th) * 72);
    g.lineTo(Math.cos(th) * 166, Math.sin(th) * 166);
    g.stroke();
  }
  /* radiating lines from the all-seeing eye */
  g.strokeStyle = "rgba(211,172,46,.45)"; g.lineWidth = 2;
  for (let k = 0; k < 36; k++) {
    const th = k * TAU / 36;
    g.beginPath();
    g.moveTo(0 + Math.cos(th) * 34, 118 + Math.sin(th) * 34);
    g.lineTo(Math.cos(th) * 80, 118 + Math.sin(th) * 80);
    g.stroke();
  }
  /* baroque filigree cartouches */
  g.strokeStyle = "rgba(211,172,46,.30)"; g.fillStyle = "rgba(211,172,46,.22)";
  g.lineWidth = 1.1;
  for (let k = 0; k < 12; k++) {
    const a = k * TAU / 12 + TAU / 24;
    g.save();
    g.translate(Math.cos(a) * 122, Math.sin(a) * 122);
    g.rotate(a + Math.PI / 2);
    scrollPair(g, 12, 1); scrollPair(g, 12, -1);
    g.restore();
  }
  /* sparkle stars between the filigree */
  g.fillStyle = "rgba(232,198,90,.55)";
  for (let k = 0; k < 8; k++) {
    const a = k * TAU / 8 + TAU / 16;
    const x = Math.cos(a) * 106, y = Math.sin(a) * 106;
    g.save(); g.translate(x, y);
    g.beginPath();
    for (let q = 0; q < 4; q++) {
      const t = q * Math.PI / 2;
      g.lineTo(Math.cos(t) * 5, Math.sin(t) * 5);
      g.lineTo(Math.cos(t + Math.PI / 4) * 1.4, Math.sin(t + Math.PI / 4) * 1.4);
    }
    g.closePath(); g.fill();
    g.restore();
  }
  g.strokeStyle = "rgba(211,172,46,.30)"; g.lineWidth = 1.2;
  for (const r of [96, 148, 166]) { g.beginPath(); g.arc(0, 0, r, 0, TAU); g.stroke(); }
}), 424);

/* ---- black leather with gold stitching ---- */
export const leatherTex = canvasTex(512, 512, (g, w) => {
  g.fillStyle = "#0c0d0f"; g.fillRect(0, 0, w, w);
  g.fillStyle = "rgba(255,255,255,.03)";
  for (let k = 0; k < 2600; k++)
    g.fillRect(Math.random() * w, Math.random() * w, 1.6, 1.6);
  const k = w / 200;
  g.strokeStyle = "rgba(211,172,46,.8)"; g.lineWidth = 2.6;
  g.setLineDash([6, 5]);
  for (const sx of [-30, 30]) {
    g.beginPath();
    g.moveTo(w / 2 + sx * k, 0);
    g.lineTo(w / 2 + sx * k, w);
    g.stroke();
  }
});
leatherTex.repeat.set(1 / 200, 1 / 200);
leatherTex.offset.set(.5, -1.31);
M.leather.map = leatherTex;