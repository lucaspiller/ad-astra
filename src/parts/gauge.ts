import * as THREE from "three";
import { P } from "../constants";
import { M, canvasTex } from "../materials";
import { mesh, cylZ } from "../geo/helpers";

export const GA0 = Math.PI * .78, GA1 = Math.PI * 2.22;

export function buildGauge(scene: THREE.Scene) {
  const needle = new THREE.Group();
  needle.position.set(P.gauge.x, P.gauge.y, 0);
  scene.add(needle);

  scene.add(mesh(cylZ(30, 30, 2.4, 48), M.dark, P.gauge.x, P.gauge.y, 1.2));
  const arc = mesh(new THREE.TorusGeometry(23, .9, 6, 48, GA1 - GA0), M.gilt2, P.gauge.x, P.gauge.y, 2.8, false);
  arc.rotation.z = GA0;
  scene.add(arc);

  needle.add(mesh(new THREE.BoxGeometry(24, 2, 1.2), M.gilt, 7, 0, 3, false));
  needle.add(mesh(cylZ(3, 3, 2, 16), M.gilt, 0, 0, 3.4, false));

  const txt = canvasTex(256, 64, (g, w, h) => {
    g.fillStyle = "rgba(190,200,215,.6)";
    g.font = "600 30px ui-monospace,Menlo,monospace";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("RÉSERVE", w / 2, h / 2);
  });
  const tm = new THREE.Mesh(new THREE.PlaneGeometry(26, 6.5),
    new THREE.MeshBasicMaterial({ map: txt, transparent: true }));
  tm.position.set(P.gauge.x, P.gauge.y + 15, 2.9);
  scene.add(tm);

  return { needle };
}