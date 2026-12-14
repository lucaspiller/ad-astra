import * as THREE from "three";
import { M } from "../materials";
import { mesh, cylZ } from "../geo/helpers";

export function buildPlate(scene: THREE.Scene) {
  const plate = mesh(cylZ(226, 226, 14, 96), M.plate, 0, 0, -7);
  scene.add(plate);
  return plate;
}