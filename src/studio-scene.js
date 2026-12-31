import {
  ACESFilmicToneMapping, AmbientLight, Color, DirectionalLight, Group, Mesh,
  MeshPhysicalMaterial, PerspectiveCamera, PMREMGenerator, Scene, SRGBColorSpace,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";

const pixels = [
  [-2, 2], [-2, 1], [-2, 0], [-2, -1], [-2, -2],
  [-1, 1], [0, 0], [1, -1],
  [2, 2], [2, 1], [2, 0], [2, -1], [2, -2],
];

export function mountStudioScene(canvas, onContextLost) {
  const renderer = new WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
    powerPreference: "low-power",
  });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.06;

  const scene = new Scene();
  const room = new RoomEnvironment();
  const pmrem = new PMREMGenerator(renderer);
  const reflection = pmrem.fromScene(room, 0.025);
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.9;
  room.dispose();
  pmrem.dispose();

  const camera = new PerspectiveCamera(31, 1, 0.1, 100);
  const mark = new Group();
  scene.add(mark);

  const graphite = new MeshPhysicalMaterial({
    color: 0x30343b, metalness: 0.77, roughness: 0.31, clearcoat: 0.4,
  });
  const steel = new MeshPhysicalMaterial({
    color: 0xc5cbd2, metalness: 0.91, roughness: 0.28, clearcoat: 0.38,
  });
  const copper = new MeshPhysicalMaterial({
    color: 0xff6418, metalness: 0.58, roughness: 0.24, clearcoat: 0.7,
    emissive: new Color(0x9a2508), emissiveIntensity: 0.21,
  });
  const baseGeometry = new RoundedBoxGeometry(0.74, 0.74, 0.7, 3, 0.075);
  const faceGeometry = new RoundedBoxGeometry(0.68, 0.68, 0.16, 3, 0.046);

  for (const [column, row] of [...pixels, [0, 2.65]]) {
    const isNorth = row === 2.65;
    const isDiagonal = column === -row && Math.abs(column) <= 1;
    const depth = isNorth ? 0.47 : Math.abs(column) === 2 ? 0 : 0.22;
    const pixel = new Group();
    pixel.position.set(column * 0.8, row * 0.8 - 0.14, depth);
    const base = new Mesh(baseGeometry, graphite);
    const face = new Mesh(faceGeometry, isNorth || isDiagonal ? copper : steel);
    face.position.z = 0.35;
    pixel.add(base, face);
    mark.add(pixel);
  }

  for (const [color, intensity, position] of [
    [0xffc29c, 3.0, [-3, 5, 4]],
    [0x8ab9ff, 3.2, [4, 1, -3]],
    [0xff581b, 2.8, [4, -3, 2]],
  ]) {
    const light = new DirectionalLight(color, intensity);
    light.position.set(...position);
    scene.add(light);
  }
  scene.add(new AmbientLight(0xaab2bf, 0.38));

  function render(yaw, pitch) {
    mark.rotation.set(pitch, yaw, -0.13);
    renderer.render(scene, camera);
  }

  function resize(width, height) {
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.position.set(0, 0.12, 11.2 / Math.min(1, camera.aspect));
    camera.lookAt(0, -0.12, 0);
    camera.updateProjectionMatrix();
  }

  function dispose() {
    canvas.removeEventListener("webglcontextlost", onContextLost);
    baseGeometry.dispose();
    faceGeometry.dispose();
    graphite.dispose();
    steel.dispose();
    copper.dispose();
    reflection.dispose();
    renderer.dispose();
  }

  canvas.addEventListener("webglcontextlost", onContextLost);
  return { render, resize, dispose };
}
