import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { P, TAU, lerp } from "./constants";
import { Sim } from "./sim";
import { GHOST_MATS } from "./materials";
import { buildPlate } from "./parts/plate";
import { buildBarrel } from "./parts/barrel";
import { buildTrain } from "./parts/train";
import { buildFork } from "./parts/fork";
import { buildBalance } from "./parts/balance";
import { buildBridges } from "./parts/bridges";
import { buildWinding } from "./parts/winding";
import { buildGauge, GA0, GA1 } from "./parts/gauge";
import { buildDial } from "./parts/dial";
import { buildHands } from "./parts/hands";
import { buildCase } from "./parts/case";

/* ---------- renderer / scene / camera ---------- */
const renderer = new THREE.WebGLRenderer({ antialias: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.setSize(innerWidth, innerHeight);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.0;
document.body.appendChild(renderer.domElement);

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x07090d);
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), .04).texture;
scene.environmentIntensity = .85;

const camera = new THREE.PerspectiveCamera(38, innerWidth / innerHeight, 1, 6000);
camera.position.set(135, -290, 515);
const controls = new OrbitControls(camera, renderer.domElement);
controls.target.set(0, 0, 18);
controls.enableDamping = true;
controls.dampingFactor = .08;
controls.minDistance = 90;
controls.maxDistance = 1800;
controls.autoRotate = true;
controls.autoRotateSpeed = .5;
addEventListener("pointerdown", () => { controls.autoRotate = false; }, { once: true });

const composer = new EffectComposer(renderer);
composer.addPass(new RenderPass(scene, camera));
composer.addPass(new UnrealBloomPass(
  new THREE.Vector2(innerWidth, innerHeight), .08, .4, 1.15));
composer.addPass(new OutputPass());

addEventListener("resize", () => {
  camera.aspect = innerWidth / innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(innerWidth, innerHeight);
  composer.setSize(innerWidth, innerHeight);
});

/* ---------- lights ---------- */
const key = new THREE.DirectionalLight(0xfff1dc, 2.7);
key.position.set(260, -340, 480);
key.castShadow = true;
key.shadow.mapSize.set(2048, 2048);
key.shadow.camera.left = key.shadow.camera.bottom = -280;
key.shadow.camera.right = key.shadow.camera.top = 280;
key.shadow.camera.near = 100;
key.shadow.camera.far = 1400;
key.shadow.bias = -0.0006;
scene.add(key);
const rim = new THREE.DirectionalLight(0x9fb4ff, .7);
rim.position.set(-320, 300, 240);
scene.add(rim);
const back = new THREE.DirectionalLight(0xbcd0ff, 1.2);   /* fills the case-back side */
back.position.set(-180, 240, -340);
scene.add(back);
scene.add(new THREE.HemisphereLight(0x8fa0c0, 0x1a1d26, .28));

/* ---------- movement ---------- */
buildPlate(scene);
const barrel = buildBarrel(scene);
const train = buildTrain(scene);
const fork = buildFork(scene);
const balance = buildBalance(scene);
buildBridges(scene);
const winding = buildWinding(scene);
const gauge = buildGauge(scene);
buildDial(scene);
buildCase(scene);
const hands = buildHands(scene);

/* ---------- inputs ---------- */
const sim = new Sim();
renderer.domElement.addEventListener("wheel", e => {
  controls.enableZoom = !e.shiftKey;
}, { capture: true });
addEventListener("wheel", e => {
  if (!e.shiftKey) return;
  e.preventDefault();
  e.stopPropagation();
  sim.addWind(-e.deltaY * .0004);
}, { capture: true, passive: false });
let ghost = true;
addEventListener("keydown", e => {
  if (e.key === "w" || e.key === "W") sim.windHeld = true;
  if (e.key === "1") sim.speed = 1;
  if (e.key === "2") sim.speed = 360;
  if (e.key === "3") sim.speed = 3600;
  if (e.key === "g" || e.key === "G") {
    ghost = !ghost;
    for (const [m, op] of GHOST_MATS) {
      m.transparent = ghost;
      m.opacity = ghost ? op : 1;
      m.depthWrite = !ghost;
      m.needsUpdate = true;
    }
  }
});
addEventListener("keyup", e => {
  if (e.key === "w" || e.key === "W") sim.windHeld = false;
});

/* ---------- loop ---------- */
const hud = document.getElementById("hud")!;
const forkRot = Math.atan2(P.escape.y - P.fork.y, P.escape.x - P.fork.x);
let lastFrame = performance.now(), fps = 60;

Object.assign(window as unknown as Record<string, unknown>,
  { camera, controls, scene, renderer, sim });

function frame(now: number) {
  const dt = Math.min((now - lastFrame) / 1000, .05);
  lastFrame = now;
  if (dt > 0) fps = lerp(fps, 1 / dt, .05);
  const dts = dt * sim.speed;
  if (sim.windHeld) sim.addWind(dt * .8);
  sim.simT += dts;
  const k = sim.step(dts);

  barrel.group.rotation.z = -(-k.aBarrel + sim.barrelWind) * TAU;
  barrel.setCoil(k.Rres);
  barrel.ratchet.rotation.z = sim.barrelWind * TAU;
  winding.crownWheel.rotation.z = -sim.barrelWind * TAU * 3;
  winding.windPinion.rotation.z = sim.barrelWind * TAU * 7;
  winding.crown.rotation.x = sim.barrelWind * TAU * .2;

  train.center.rotation.z = k.aCenter * TAU;
  train.fourth.rotation.z = -k.aFourth * TAU;
  train.third.rotation.z = k.aThird * TAU;
  train.escape.rotation.z = k.escAngle;
  fork.group.rotation.z = forkRot + k.forkPhi;
  balance.group.rotation.z = -k.balTheta;
  balance.setSpring(k.balTheta);
  gauge.needle.rotation.z = GA0 + (GA1 - GA0) * k.Rres;

  hands[0].rotation.z = -((10 + 9 / 60) / 12 + sim.simT / 43200) * TAU;
  hands[1].rotation.z = -(9 / 60 + sim.simT / 3600) * TAU;
  hands[2].rotation.z = -(31 / 60 + sim.simT / 60) * TAU;

  hud.innerHTML =
    `<b>28,800 vph</b> · 4 Hz · beat ${k.beatN.toLocaleString()} · ` +
    `amp ${(k.amp * 180 / Math.PI) | 0}° · R ${(k.Rres * 100) | 0}% · ` +
    `×${sim.speed} · ${fps | 0} fps`;

  controls.update();
  composer.render();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);