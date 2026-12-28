"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bladeGeometry } from "@/components/x-logo/XLogo3D";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./SceneCafe.module.css";

gsap.registerPlugin(ScrollTrigger);

// Camera keys: p = 0 entrance → bar approach → bar close → tables → live wide →
// live close → books & canvas → whole room. Room is 16 x 12 m (x -8..8, z -6..6),
// 4.6 m high, open on the +z side.
const KEYS: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [6.9, 1.72, 5.4], look: [2.6, 1.35, -1.6] }, // walk in from the entrance
  { pos: [2.2, 1.6, 1.6], look: [-2.4, 1.35, -4.2] }, // bar approach
  { pos: [-1.6, 1.5, -1.4], look: [-4.4, 1.4, -4.0] }, // bar close
  { pos: [1.0, 1.7, 2.8], look: [4.6, 0.9, -0.4] }, // reception + tables
  { pos: [3.0, 1.7, -0.8], look: [6.4, 1.2, -4.9] }, // books & canvas
  { pos: [-2.0, 1.68, 5.95], look: [-5.6, 1.02, 3.7] }, // live corner wide
  { pos: [-4.25, 1.62, 4.2], look: [-6.32, 0.95, 3.05] }, // instruments close
  { pos: [7.2, 7.8, 14.6], look: [0.2, 0.8, -1.0] }, // whole room
];

const STOPS = [
  { no: "01", title: "The bar", text: "Espresso machine, shelves of cups and four stools under the lamps." },
  { no: "02", title: "The tables", text: "The reception desk and round tables by the windows, made for long conversations." },
  { no: "03", title: "Books & canvas", text: "A shelf of books beside an easel — read a page, start a painting." },
  { no: "04", title: "The live corner", text: "The house band's spot: an organ, an acoustic guitar, a mic and an amp." },
  { no: "05", title: "The whole room", text: "Cafe, co-work and workshop share one space." },
];

const NAVY_DARK = 0x06293d;
const ICE = 0xbce6fb;

type AddFn = (
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  x: number,
  y: number,
  z: number,
  rx?: number,
  ry?: number,
  rz?: number
) => THREE.Mesh;

function checkerTexture() {
  const size = 128;
  const c = document.createElement("canvas");
  c.width = c.height = size * 2;
  const g = c.getContext("2d")!;
  g.fillStyle = "#f7f3e9";
  g.fillRect(0, 0, size * 2, size * 2);
  g.fillStyle = "#1b2023";
  g.fillRect(size, 0, size, size);
  g.fillRect(0, size, size, size);
  g.strokeStyle = "#7c8388";
  g.lineWidth = 5;
  for (const p of [0, size, size * 2]) {
    g.beginPath();
    g.moveTo(p, 0);
    g.lineTo(p, size * 2);
    g.stroke();
    g.beginPath();
    g.moveTo(0, p);
    g.lineTo(size * 2, p);
    g.stroke();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(16, 12); // one texture tile = 1 m → 0.5 m floor tiles
  tex.anisotropy = 16;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function createMaterials() {
  return {
    floor: new THREE.MeshStandardMaterial({ map: checkerTexture(), roughness: 0.3, metalness: 0.08 }),
    iron: new THREE.MeshStandardMaterial({ color: 0x14181b, roughness: 0.5, metalness: 0.6 }),
    glass: new THREE.MeshStandardMaterial({
      color: 0xcfe9f7,
      transparent: true,
      opacity: 0.16,
      roughness: 0.08,
      metalness: 0.3,
      side: THREE.DoubleSide,
      depthWrite: false,
    }),
    ceil: new THREE.MeshStandardMaterial({ color: 0x031019, roughness: 1 }),
    counter: new THREE.MeshStandardMaterial({ color: 0x0d4a6a, roughness: 0.55, metalness: 0.15 }),
    top: new THREE.MeshStandardMaterial({ color: 0xcfe6f2, roughness: 0.35, metalness: 0.1 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x9a6a48, roughness: 0.65 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9fb9c6, roughness: 0.3, metalness: 0.8 }),
    dark: new THREE.MeshStandardMaterial({ color: NAVY_DARK, roughness: 0.8 }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xffe3b8 }),
    ice: new THREE.MeshStandardMaterial({ color: ICE, emissive: ICE, emissiveIntensity: 0.9, roughness: 0.35 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2e7f6b, roughness: 0.8 }),
    canvas: new THREE.MeshStandardMaterial({ color: 0xf1ead9, roughness: 0.9 }),
    warm: new THREE.MeshStandardMaterial({ color: 0xe8b27a, roughness: 0.7 }),
    // instruments
    spruce: new THREE.MeshStandardMaterial({ color: 0xd9bd93, roughness: 0.5 }),
    rosewood: new THREE.MeshStandardMaterial({ color: 0x2a1a14, roughness: 0.45 }),
    cream: new THREE.MeshStandardMaterial({ color: 0xf2ead9, roughness: 0.6 }),
    steel: new THREE.MeshStandardMaterial({ color: 0xd6dee4, roughness: 0.25, metalness: 0.9 }),
    black: new THREE.MeshStandardMaterial({ color: 0x081116, roughness: 0.7 }),
    keyWhite: new THREE.MeshStandardMaterial({ color: 0xf4f8fb, roughness: 0.35 }),
    keyBlack: new THREE.MeshStandardMaterial({ color: 0x0a141a, roughness: 0.4 }),
    organBody: new THREE.MeshStandardMaterial({ color: 0x0b2637, roughness: 0.5, metalness: 0.12 }),
    sidePanel: new THREE.MeshStandardMaterial({ color: 0x2c1b11, roughness: 0.6 }),
    screen: new THREE.MeshStandardMaterial({ color: 0x0e3d55, emissive: 0x59b8e0, emissiveIntensity: 0.55, roughness: 0.4 }),
    books: [0xbce6fb, 0xe8dcc8, 0xa9855f, 0x063852, 0x1d6a7a, 0xf2faff, 0x7e9aa8].map(
      (c) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.85 })
    ),
  };
}
type Mats = ReturnType<typeof createMaterials>;

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

const part = (
  parent: THREE.Object3D,
  geometry: THREE.BufferGeometry,
  material: THREE.Material | THREE.Material[],
  x: number,
  y: number,
  z: number,
  rx = 0,
  ry = 0,
  rz = 0
): THREE.Mesh => {
  const mesh = new THREE.Mesh(geometry, material);
  mesh.position.set(x, y, z);
  mesh.rotation.set(rx, ry, rz);
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
};

const rod = (
  parent: THREE.Object3D,
  a: [number, number, number],
  b: [number, number, number],
  r: number,
  material: THREE.Material
) => {
  const v1 = new THREE.Vector3(...a);
  const v2 = new THREE.Vector3(...b);
  const mesh = new THREE.Mesh(new THREE.CylinderGeometry(r, r, v1.distanceTo(v2), 6), material);
  mesh.position.copy(v1).add(v2).multiplyScalar(0.5);
  mesh.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), v2.clone().sub(v1).normalize());
  mesh.castShadow = true;
  parent.add(mesh);
  return mesh;
};

// Detailed acoustic guitar on a floor stand. Local origin = floor under the body,
// front face toward +z, upright, 1.1 m tall.
function buildGuitar(mat: Mats, add: AddFn) {
  const rig = new THREE.Group();

  // stand: floor rails, front cradle, rear post with neck yoke
  add(rig, new THREE.BoxGeometry(0.03, 0.02, 0.34), mat.metal, -0.16, 0.01, 0.02);
  add(rig, new THREE.BoxGeometry(0.03, 0.02, 0.34), mat.metal, 0.16, 0.01, 0.02);
  add(rig, new THREE.BoxGeometry(0.03, 0.12, 0.03), mat.metal, -0.16, 0.07, 0.16);
  add(rig, new THREE.BoxGeometry(0.03, 0.12, 0.03), mat.metal, 0.16, 0.07, 0.16);
  add(rig, new THREE.BoxGeometry(0.36, 0.035, 0.035), mat.metal, 0, 0.135, 0.16);
  add(rig, new THREE.BoxGeometry(0.035, 0.72, 0.035), mat.metal, 0, 0.36, -0.14, -0.2);
  add(rig, new THREE.BoxGeometry(0.17, 0.035, 0.035), mat.metal, 0, 0.7, -0.02, -0.2);
  add(rig, new THREE.BoxGeometry(0.13, 0.05, 0.05), mat.rosewood, 0, 0.7, -0.02, -0.2);

  const g = new THREE.Group();
  g.position.set(0, 0.1, 0.035);
  g.rotation.x = -0.16;
  rig.add(g);

  const BODY_H = 0.47;
  const DEPTH = 0.095;
  const FRONT = DEPTH / 2 + 0.013;

  // body: waist-shaped acoustic outline, light soundboard + dark ribs
  const s = new THREE.Shape();
  s.moveTo(0, 0);
  s.bezierCurveTo(0.11, 0, 0.2, 0.045, 0.2, 0.115);
  s.bezierCurveTo(0.2, 0.185, 0.132, 0.205, 0.132, 0.255);
  s.bezierCurveTo(0.132, 0.305, 0.152, 0.325, 0.152, 0.375);
  s.bezierCurveTo(0.152, 0.43, 0.08, BODY_H, 0, BODY_H);
  s.bezierCurveTo(-0.08, BODY_H, -0.152, 0.43, -0.152, 0.375);
  s.bezierCurveTo(-0.152, 0.325, -0.132, 0.305, -0.132, 0.255);
  s.bezierCurveTo(-0.132, 0.205, -0.2, 0.185, -0.2, 0.115);
  s.bezierCurveTo(-0.2, 0.045, -0.11, 0, 0, 0);
  const bodyGeo = new THREE.ExtrudeGeometry(s, {
    depth: DEPTH,
    bevelEnabled: true,
    bevelThickness: 0.012,
    bevelSize: 0.01,
    bevelSegments: 2,
    curveSegments: 20,
  });
  bodyGeo.translate(0, 0, -DEPTH / 2 - 0.006);
  add(g, bodyGeo, [mat.spruce, mat.rosewood], 0, 0, 0);

  // sound hole, rosette, pickguard
  add(g, new THREE.CircleGeometry(0.047, 26), mat.black, 0, 0.295, FRONT + 0.001);
  add(g, new THREE.RingGeometry(0.05, 0.06, 26), mat.rosewood, 0, 0.295, FRONT + 0.0015);
  add(g, new THREE.CircleGeometry(0.07, 18, -Math.PI * 0.55, Math.PI * 0.6), mat.rosewood, 0.03, 0.25, FRONT + 0.002);

  // bridge, saddle, pins
  add(g, new THREE.BoxGeometry(0.12, 0.032, 0.012), mat.rosewood, 0, 0.085, FRONT + 0.004);
  add(g, new THREE.BoxGeometry(0.084, 0.006, 0.006), mat.cream, 0, 0.094, FRONT + 0.012);
  for (let i = 0; i < 6; i++) {
    add(g, new THREE.SphereGeometry(0.005, 8, 6), mat.cream, -0.03 + i * 0.012, 0.077, FRONT + 0.011);
  }

  // neck + fretboard from body top to the nut
  const NUT_Y = 0.9;
  const FB_BOTTOM = 0.435;
  const FB_LEN = NUT_Y - FB_BOTTOM;
  const FB_Z = FRONT - 0.006;
  add(g, new THREE.BoxGeometry(0.048, FB_LEN, 0.034), mat.wood, 0, (FB_BOTTOM + NUT_Y) / 2, FB_Z - 0.024);
  add(g, new THREE.BoxGeometry(0.058, FB_LEN, 0.016), mat.rosewood, 0, (FB_BOTTOM + NUT_Y) / 2, FB_Z);

  // frets (12) — spacing follows 2^(-n/12)
  const scale = FB_LEN * 2;
  for (let n = 1; n <= 12; n++) {
    const y = NUT_Y - scale * (1 - Math.pow(2, -n / 12));
    add(g, new THREE.BoxGeometry(0.06, 0.0035, 0.006), mat.steel, 0, y, FB_Z + 0.009);
    if ([3, 5, 7, 9].includes(n)) add(g, new THREE.CircleGeometry(0.006, 10), mat.cream, 0, y + 0.016, FB_Z + 0.0075);
  }
  add(g, new THREE.CircleGeometry(0.006, 10), mat.cream, 0, NUT_Y - scale * (1 - Math.pow(2, -12 / 12)) + 0.024, FB_Z + 0.0075);

  // nut + headstock with six tuning pegs
  add(g, new THREE.BoxGeometry(0.058, 0.01, 0.02), mat.cream, 0, NUT_Y + 0.003, FB_Z);
  const head = new THREE.Group();
  head.position.set(0, NUT_Y + 0.01, FB_Z - 0.006);
  head.rotation.x = 0.24;
  add(head, new THREE.BoxGeometry(0.078, 0.17, 0.02), mat.rosewood, 0, 0.085, 0);
  add(head, new THREE.BoxGeometry(0.062, 0.05, 0.024), mat.rosewood, 0, 0.175, 0);
  for (const side of [-1, 1]) {
    for (let k = 0; k < 3; k++) {
      const y = 0.038 + k * 0.046;
      add(head, new THREE.CylinderGeometry(0.005, 0.005, 0.03, 8), mat.steel, side * 0.05, y, 0, 0, 0, Math.PI / 2);
      add(head, new THREE.CylinderGeometry(0.01, 0.01, 0.011, 12), mat.cream, side * 0.068, y, 0, 0, 0, Math.PI / 2);
    }
  }
  g.add(head);

  // six strings from the saddle to the nut
  for (let i = 0; i < 6; i++) {
    const bx = -0.03 + i * 0.012;
    const nx = -0.021 + i * 0.0084;
    rod(g, [bx, 0.096, FRONT + 0.015], [nx, NUT_Y + 0.004, FB_Z + 0.012], 0.0026, mat.steel);
  }

  return rig;
}

// Stage organ / keyboard on an X-stand with a bench. Local origin = floor,
// keys facing +z, 1.3 m wide.
function buildOrgan(mat: Mats, add: AddFn) {
  const g = new THREE.Group();

  // X-stand (two crossed frames + top rails + cross tube)
  for (const x of [-0.42, 0.42]) {
    add(g, new THREE.BoxGeometry(0.045, 0.95, 0.045), mat.metal, x, 0.42, 0.045, 0, 0, 0.62);
    add(g, new THREE.BoxGeometry(0.045, 0.95, 0.045), mat.metal, x, 0.42, -0.045, 0, 0, -0.62);
    add(g, new THREE.BoxGeometry(0.07, 0.04, 0.52), mat.dark, x, 0.795, 0);
  }
  add(g, new THREE.CylinderGeometry(0.022, 0.022, 0.84, 10), mat.metal, 0, 0.42, 0, 0, 0, Math.PI / 2);

  // cabinet
  const TOP = 0.815;
  add(g, new THREE.BoxGeometry(1.3, 0.12, 0.36), mat.organBody, 0, TOP + 0.06, 0);
  add(g, new THREE.BoxGeometry(0.05, 0.16, 0.4), mat.sidePanel, -0.655, TOP + 0.08, 0);
  add(g, new THREE.BoxGeometry(0.05, 0.16, 0.4), mat.sidePanel, 0.655, TOP + 0.08, 0);
  add(g, new THREE.BoxGeometry(1.2, 0.055, 0.13), mat.organBody, 0, TOP + 0.148, -0.115);

  // control panel: knobs, buttons, little screen
  for (let i = 0; i < 5; i++) {
    const x = -0.52 + i * 0.085;
    add(g, new THREE.CylinderGeometry(0.016, 0.018, 0.022, 12), mat.dark, x, TOP + 0.185, -0.115);
    add(g, new THREE.BoxGeometry(0.005, 0.02, 0.022), mat.ice, x, TOP + 0.196, -0.115);
  }
  for (let i = 0; i < 4; i++) {
    add(g, new THREE.BoxGeometry(0.036, 0.012, 0.036), mat.sidePanel, -0.12 + i * 0.06, TOP + 0.18, -0.115);
  }
  add(g, new THREE.BoxGeometry(0.15, 0.01, 0.06), mat.screen, 0.3, TOP + 0.178, -0.115);
  for (let i = 0; i < 3; i++) {
    add(g, new THREE.BoxGeometry(0.03, 0.012, 0.03), mat.sidePanel, 0.5 + i * 0.045, TOP + 0.18, -0.115);
  }

  // music rest with a sheet on it
  const rest = new THREE.Group();
  rest.position.set(0, TOP + 0.21, -0.2);
  rest.rotation.x = -0.32;
  add(rest, new THREE.BoxGeometry(0.68, 0.24, 0.012), mat.sidePanel, 0, 0, 0);
  add(rest, new THREE.BoxGeometry(0.4, 0.3, 0.004), mat.canvas, 0, 0.02, 0.014);
  // staff lines and a few notes on the sheet
  for (let i = 0; i < 5; i++) {
    add(rest, new THREE.BoxGeometry(0.32, 0.0022, 0.0016), mat.dark, 0, -0.06 + i * 0.026, 0.0175);
  }
  for (const [nx, ny] of [[-0.09, 0.0], [-0.03, -0.035], [0.03, 0.012], [0.1, -0.02], [0.14, 0.03]] as [number, number][]) {
    add(rest, new THREE.CircleGeometry(0.008, 10), mat.dark, nx, ny, 0.018);
  }
  g.add(rest);

  // keybed: 22 white keys + black keys in the proper C-D-E-F-G-A-B pattern
  const WHITES = 22;
  const KEY_W = 1.06 / WHITES;
  const KEY_TOP = TOP + 0.12; // top surface of the cabinet body
  const whiteX: number[] = [];
  for (let i = 0; i < WHITES; i++) {
    const x = -0.53 + KEY_W * (i + 0.5);
    whiteX.push(x);
    add(g, new THREE.BoxGeometry(KEY_W - 0.0035, 0.022, 0.15), mat.keyWhite, x, KEY_TOP + 0.011, 0.07);
  }
  for (let i = 0; i < WHITES - 1; i++) {
    const pc = i % 7;
    if ([0, 1, 3, 4, 5].includes(pc)) {
      add(g, new THREE.BoxGeometry(0.026, 0.02, 0.095), mat.keyBlack, whiteX[i] + KEY_W / 2, KEY_TOP + 0.036, 0.045);
    }
  }
  // front rail and end cheeks of the keybed
  add(g, new THREE.BoxGeometry(1.06, 0.03, 0.02), mat.sidePanel, 0, KEY_TOP + 0.004, 0.152);
  add(g, new THREE.BoxGeometry(0.035, 0.05, 0.19), mat.sidePanel, -0.625, KEY_TOP + 0.012, 0.082);
  add(g, new THREE.BoxGeometry(0.035, 0.05, 0.19), mat.sidePanel, 0.625, KEY_TOP + 0.012, 0.082);

  // sustain pedal on the floor
  add(g, new THREE.BoxGeometry(0.14, 0.028, 0.1), mat.metal, 0, 0.02, 0.42, 0.08, 0, 0);

  // piano bench in front
  const bench = new THREE.Group();
  bench.position.set(0, 0, 0.72);
  add(bench, new THREE.BoxGeometry(0.48, 0.06, 0.3), mat.wood, 0, 0.46, 0);
  for (const bx of [-0.19, 0.19]) {
    for (const bz of [-0.11, 0.11]) {
      add(bench, new THREE.BoxGeometry(0.04, 0.44, 0.04), mat.metal, bx, 0.22, bz);
    }
  }
  g.add(bench);

  return g;
}

function buildCafe() {
  const group = new THREE.Group();
  const mat = createMaterials();
  const add = part;

  // tile: box placed by its bottom-centre
  const tile = (
    w: number,
    h: number,
    d: number,
    material: THREE.Material,
    x: number,
    y: number,
    z: number,
    cast = true
  ) => {
    const mesh = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = cast;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  const cyl = (rt: number, rb: number, h: number, material: THREE.Material, x: number, y: number, z: number) => {
    const mesh = new THREE.Mesh(new THREE.CylinderGeometry(rt, rb, h, 20), material);
    mesh.position.set(x, y + h / 2, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };

  // shell
  const floor = new THREE.Mesh(new THREE.BoxGeometry(16, 0.2, 12), mat.floor);
  floor.position.set(0, -0.1, 0);
  floor.receiveShadow = true;
  group.add(floor);

  // perimeter: black iron frame with large glass panes (curtain wall on all four sides)
  const H = 4.6;
  const curtain = (len: number, x: number, z: number, ry: number) => {
    const w = new THREE.Group();
    w.position.set(x, 0, z);
    w.rotation.y = ry;
    const bays = Math.round(len / 2);
    const bay = len / bays;
    for (let i = 0; i <= bays; i++) {
      add(w, new THREE.BoxGeometry(0.1, H, 0.1), mat.iron, -len / 2 + i * bay, H / 2, 0);
    }
    for (const y of [0.1, 2.45, H - 0.06]) {
      add(w, new THREE.BoxGeometry(len, 0.09, 0.08), mat.iron, 0, y, 0);
    }
    for (let i = 0; i < bays; i++) {
      const pane = new THREE.Mesh(new THREE.PlaneGeometry(bay - 0.1, H - 0.26), mat.glass);
      pane.position.set(-len / 2 + (i + 0.5) * bay, H / 2 + 0.02, 0);
      w.add(pane);
    }
    group.add(w);
  };
  curtain(16, 0, -6, 0);
  curtain(12, -8, 0, Math.PI / 2);
  curtain(12, 8, 0, Math.PI / 2);
  curtain(16, 0, 6, 0);
  const ceiling = tile(16, 0.2, 12, mat.ceil, 0, 4.6, 0, false); // hidden in the dollhouse view

  // bar counter along the back wall
  tile(8, 1.1, 0.62, mat.counter, -2, 0, -3.9);
  tile(8.3, 0.08, 0.82, mat.top, -2, 1.1, -3.9);
  for (let i = 0; i < 9; i++) tile(0.09, 1.0, 0.05, mat.dark, -5.6 + i * 0.9, 0.05, -3.56, false);

  // back bar shelves + cups + bottles
  tile(8, 2.5, 0.35, mat.counter, -2, 0, -5.8, false);
  for (const y of [1.35, 1.85, 2.35]) tile(8, 0.05, 0.42, mat.top, -2, y, -5.72, false);
  for (let i = 0; i < 14; i++) {
    const x = -5.4 + i * 0.52;
    if (i % 3 === 0) cyl(0.06, 0.07, 0.3, mat.metal, x, 1.9, -5.68);
    else cyl(0.075, 0.06, 0.16, mat.top, x, 1.4, -5.68);
  }
  // espresso machine on the counter
  tile(1.0, 0.5, 0.55, mat.metal, -4.2, 1.18, -3.95);
  tile(0.9, 0.12, 0.5, mat.dark, -4.2, 1.68, -3.95, false);
  cyl(0.06, 0.06, 0.12, mat.metal, -4.45, 1.6, -3.66);
  cyl(0.06, 0.06, 0.12, mat.metal, -3.95, 1.6, -3.66);
  tile(0.5, 0.03, 0.2, mat.metal, -4.2, 1.2, -3.6, false);
  // grinder + jars
  cyl(0.09, 0.11, 0.34, mat.dark, -2.9, 1.18, -3.95);
  cyl(0.07, 0.07, 0.1, mat.ice, -2.9, 1.52, -3.95);
  for (let i = 0; i < 4; i++) cyl(0.07, 0.07, 0.18, mat.top, -0.6 - i * 0.28, 1.18, -4.0);

  // stools
  for (let i = 0; i < 4; i++) {
    const x = -5.1 + i * 1.3;
    cyl(0.04, 0.04, 0.66, mat.metal, x, 0, -3.05);
    cyl(0.2, 0.2, 0.07, mat.wood, x, 0.66, -3.05);
  }

  // pendant lamps over the bar
  for (let i = 0; i < 4; i++) {
    const x = -5.1 + i * 1.6;
    cyl(0.012, 0.012, 1.2, mat.dark, x, 2.75, -3.9);
    const shade = new THREE.Mesh(new THREE.ConeGeometry(0.3, 0.28, 24, 1, true), mat.counter);
    shade.position.set(x, 2.62, -3.9);
    group.add(shade);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.07, 16, 12), mat.bulb);
    bulb.position.set(x, 2.55, -3.9);
    group.add(bulb);
    const light = new THREE.PointLight(0xffd2a0, 9, 7, 2);
    light.position.set(x, 2.45, -3.9);
    group.add(light);
  }

  // reception desk + wall mark
  tile(3.0, 1.05, 0.75, mat.counter, 5.0, 0, 2.2);
  tile(3.2, 0.07, 0.9, mat.top, 5.0, 1.05, 2.2);
  tile(0.06, 0.5, 0.9, mat.dark, 3.5, 0, 2.2, false);
  const blade = bladeGeometry();
  for (const angle of [-Math.PI / 4, Math.PI / 4, (Math.PI * 3) / 4, -Math.PI * 0.75]) {
    const m = new THREE.Mesh(blade, mat.ice);
    m.rotation.z = angle;
    m.scale.setScalar(0.3);
    m.position.set(4.6, 2.9, -5.95);
    group.add(m);
  }
  const markLight = new THREE.PointLight(ICE, 5, 6, 2);
  markLight.position.set(4.6, 2.6, -4.9);
  group.add(markLight);

  // seating: 4 round cafe tables with cast-iron pedestals, 2 chairs each
  const tables: [number, number][] = [
    [1.6, -1.6],
    [4.6, -1.6],
    [2.2, 1.0],
    [5.6, 0.9],
  ];
  for (const [tx, tz] of tables) {
    cyl(0.3, 0.32, 0.035, mat.iron, tx, 0, tz); // base plate
    cyl(0.045, 0.055, 0.66, mat.iron, tx, 0.035, tz); // column
    const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.1, 0.05, 16), mat.iron);
    collar.position.set(tx, 0.7, tz);
    collar.castShadow = true;
    group.add(collar);
    cyl(0.44, 0.44, 0.045, mat.wood, tx, 0.725, tz); // round top
    const rim = new THREE.Mesh(new THREE.TorusGeometry(0.442, 0.012, 8, 40), mat.iron);
    rim.rotation.x = Math.PI / 2;
    rim.position.set(tx, 0.748, tz);
    rim.castShadow = true;
    group.add(rim);
    cyl(0.07, 0.07, 0.008, mat.top, tx + 0.16, 0.77, tz + 0.08); // saucer
    cyl(0.042, 0.034, 0.055, mat.top, tx + 0.16, 0.778, tz + 0.08); // cup
    for (const side of [-1, 1]) {
      const cx = tx + side * 0.78;
      for (const lx of [-0.17, 0.17]) {
        for (const lz of [-0.17, 0.17]) tile(0.035, 0.44, 0.035, mat.iron, cx + lx, 0, tz + lz);
      }
      tile(0.42, 0.05, 0.42, mat.wood, cx, 0.44, tz); // seat
      const bxr = cx + side * 0.19;
      tile(0.035, 0.47, 0.035, mat.iron, bxr, 0.44, tz - 0.17);
      tile(0.035, 0.47, 0.035, mat.iron, bxr, 0.44, tz + 0.17);
      tile(0.035, 0.13, 0.38, mat.wood, bxr, 0.78, tz); // top rail
      tile(0.035, 0.07, 0.38, mat.wood, bxr, 0.63, tz); // lower slat
    }
  }

  // one planter left by the bar's end
  {
    const px = -7.0;
    const pz = -1.6;
    cyl(0.32, 0.26, 0.5, mat.dark, px, 0, pz);
    for (let i = 0; i < 5; i++) {
      const leaf = new THREE.Mesh(new THREE.ConeGeometry(0.14, 1.1, 8), mat.leaf);
      leaf.position.set(px + Math.cos(i * 1.3) * 0.14, 1.05, pz + Math.sin(i * 1.3) * 0.14);
      leaf.rotation.z = Math.cos(i * 1.3) * 0.3;
      leaf.rotation.x = Math.sin(i * 1.3) * 0.3;
      leaf.castShadow = true;
      group.add(leaf);
    }
  }

  // ---- live music corner (left-front): stage, band props ----
  const sx = -5.8;
  const sz = 3.6;
  cyl(1.72, 1.78, 0.1, mat.dark, sx, 0, sz); // low round stage
  cyl(1.52, 1.52, 0.02, mat.counter, sx, 0.1, sz);

  // lead mic + singer's stool
  cyl(0.15, 0.19, 0.03, mat.dark, -4.35, 0.12, 4.6);
  cyl(0.018, 0.018, 1.34, mat.metal, -4.35, 0.15, 4.6);
  add(group, new THREE.SphereGeometry(0.055, 16, 12), mat.dark, -4.32, 1.55, 4.55, 0.5, 0, 0.3);
  cyl(0.04, 0.04, 0.5, mat.metal, -5.05, 0.12, 4.75);
  cyl(0.21, 0.21, 0.07, mat.wood, -5.05, 0.62, 4.75);

  // organ on its X-stand with bench (back of the stage)
  const organ = buildOrgan(mat, add);
  organ.position.set(-5.7, 0.12, 2.42);
  organ.rotation.y = 0.12;
  group.add(organ);

  // acoustic guitar on its stand (left of the stage)
  const guitar = buildGuitar(mat, add);
  guitar.position.set(-6.72, 0.12, 3.62);
  guitar.rotation.y = 0.62;
  group.add(guitar);

  // guitar amp facing the room + cajon drum
  const amp = new THREE.Group();
  amp.position.set(-7.1, 0.12, 4.75);
  amp.rotation.y = 2.2;
  add(amp, new THREE.BoxGeometry(0.62, 0.56, 0.36), mat.dark, 0, 0.28, 0);
  add(amp, new THREE.BoxGeometry(0.48, 0.4, 0.02), mat.metal, 0, 0.3, 0.185);
  add(amp, new THREE.BoxGeometry(0.56, 0.05, 0.32), mat.counter, 0, 0.58, 0);
  for (let i = 0; i < 3; i++) add(amp, new THREE.CylinderGeometry(0.014, 0.014, 0.02, 10), mat.cream, 0.3 + i * 0.06, 0.2, 0.19, Math.PI / 2);
  group.add(amp);
  const cajon = new THREE.Group();
  cajon.position.set(-6.25, 0.12, 4.65);
  cajon.rotation.y = 0.65;
  add(cajon, new THREE.BoxGeometry(0.34, 0.48, 0.32), mat.wood, 0, 0.24, 0);
  add(cajon, new THREE.BoxGeometry(0.3, 0.4, 0.02), mat.dark, 0, 0.26, 0.17);
  group.add(cajon);

  // warm string lights along the left wall above the stage
  for (let i = 0; i < 7; i++) {
    add(group, new THREE.SphereGeometry(0.05, 12, 10), mat.bulb, -7.85, 2.9 - i * 0.12, 1.4 + i * 0.62);
  }
  const stageLight = new THREE.PointLight(0xffd2a0, 9, 9, 2);
  stageLight.position.set(-5.9, 2.6, 3.8);
  group.add(stageLight);

  // ---- bookshelf + painting easel (right-back) ----
  const bx = 6.9;
  const bz = -5.72;
  tile(0.05, 2.28, 0.34, mat.counter, bx - 0.97, 0, bz);
  tile(0.05, 2.28, 0.34, mat.counter, bx + 0.97, 0, bz);
  tile(1.99, 2.28, 0.03, mat.dark, bx, 0, bz - 0.17, false);
  const shelfY = [0.06, 0.63, 1.2, 1.77, 2.28];
  for (const y of shelfY) tile(1.94, 0.05, 0.34, mat.counter, bx, y, bz, false);
  for (let s = 0; s < 4; s++) {
    let x = bx - 0.88;
    const base = shelfY[s] + 0.05;
    for (let i = 0; x < bx + 0.86; i++) {
      if ((i * 5 + s * 3) % 11 === 0) {
        x += 0.16;
        continue;
      }
      const w = 0.045 + ((i * 7 + s) % 4) * 0.012;
      const h = 0.24 + ((i * 3 + s * 2) % 5) * 0.022;
      tile(w, h, 0.2, mat.books[(i * 5 + s * 3) % mat.books.length], x + w / 2, base, bz + 0.02);
      x += w + 0.008;
    }
  }
  tile(0.36, 0.05, 0.24, mat.books[2], bx - 0.5, 2.33, bz, false);
  tile(0.3, 0.045, 0.22, mat.books[4], bx - 0.48, 2.38, bz, false);

  const easel = new THREE.Group();
  easel.position.set(5.35, 0, -4.1);
  easel.rotation.y = 0.4;
  add(easel, new THREE.BoxGeometry(0.045, 1.8, 0.045), mat.wood, -0.34, 0.9, 0, 0, 0, 0.09);
  add(easel, new THREE.BoxGeometry(0.045, 1.8, 0.045), mat.wood, 0.34, 0.9, 0, 0, 0, -0.09);
  add(easel, new THREE.BoxGeometry(0.045, 1.8, 0.045), mat.wood, 0, 0.9, -0.42, 0.3);
  add(easel, new THREE.BoxGeometry(0.8, 0.05, 0.07), mat.wood, 0, 0.66, 0.03);
  const board = new THREE.Group();
  board.position.set(0, 1.08, 0.06);
  board.rotation.x = -0.1;
  add(board, new THREE.BoxGeometry(0.94, 1.14, 0.035), mat.canvas, 0, 0, 0);
  add(board, new THREE.BoxGeometry(0.9, 0.3, 0.012), mat.counter, 0, -0.4, 0.022);
  add(board, new THREE.BoxGeometry(0.09, 0.6, 0.012), mat.counter, 0, 0.1, 0.026, 0, 0, 0.78);
  add(board, new THREE.BoxGeometry(0.09, 0.6, 0.012), mat.ice, 0, 0.1, 0.03, 0, 0, -0.78);
  add(board, new THREE.CylinderGeometry(0.1, 0.1, 0.012, 20), mat.warm, 0.3, 0.35, 0.024, Math.PI / 2);
  easel.add(board);
  group.add(easel);
  add(group, new THREE.BoxGeometry(0.6, 0.75, 0.03), mat.canvas, 7.35, 0.38, -5.35, -0.16, 0.15, 0);

  return { group, ceiling };
}

export default function SceneCafe() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const hostRef = useRef<HTMLDivElement>(null);
  const stopRef = useRef(-1);
  const [stop, setStop] = useState(0);
  const reduced = useReducedMotion();

  useEffect(() => {
    const section = sectionRef.current;
    const host = hostRef.current;
    if (!section || !host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: false, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x04161f, 1);
    renderer.toneMapping = THREE.NeutralToneMapping;
    const mobile = window.innerWidth < 768;
    renderer.shadowMap.enabled = !mobile;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    scene.fog = new THREE.Fog(0x04161f, 24, 58);
    const { group: cafe, ceiling } = buildCafe();
    scene.add(cafe);

    scene.add(new THREE.HemisphereLight(0x9fd4f0, 0x04161f, 0.85));
    const sun = new THREE.DirectionalLight(0xdff3ff, 2.6);
    sun.position.set(14, 9, 2);
    sun.target.position.set(0, 1, 0);
    if (!mobile) {
      sun.castShadow = true;
      sun.shadow.mapSize.set(1024, 1024);
      sun.shadow.camera.left = -12;
      sun.shadow.camera.right = 12;
      sun.shadow.camera.top = 10;
      sun.shadow.camera.bottom = -10;
      sun.shadow.camera.far = 40;
      sun.shadow.bias = -0.0012;
      sun.shadow.normalBias = 0.02;
    }
    scene.add(sun, sun.target);

    const camera = new THREE.PerspectiveCamera(46, 1, 0.1, 80);
    const keyPos = KEYS.map((k) => new THREE.Vector3(...k.pos));
    const keyLook = KEYS.map((k) => new THREE.Vector3(...k.look));
    const pos = new THREE.Vector3();
    const look = new THREE.Vector3();
    let progress = 0;

    const fitCamera = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      const aspect = w / h;
      camera.aspect = aspect;
      camera.fov = aspect < 1 ? 66 : 46; // wide lens on portrait so the room still reads
      camera.updateProjectionMatrix();
    };
    fitCamera();
    const ro = new ResizeObserver(fitCamera);
    ro.observe(host);

    const applyCamera = (p: number) => {
      const t = p * (KEYS.length - 1);
      const i = Math.min(KEYS.length - 2, Math.max(0, Math.floor(t)));
      const f = reduced ? (t - i < 0.5 ? 0 : 1) : smooth(t - i);
      pos.copy(keyPos[i]).lerp(keyPos[i + 1], f);
      look.copy(keyLook[i]).lerp(keyLook[i + 1], f);
      camera.position.copy(pos);
      camera.lookAt(look);
    };

    let visible = false;
    const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting), { threshold: 0.01 });
    io.observe(host);

    const tick = () => {
      if (!visible) return;
      ceiling.visible = progress < 0.86; // open-top dollhouse for the overview
      applyCamera(progress);
      renderer.render(scene, camera);
    };

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          progress = p;
          const next = p < 0.357 ? 0 : p < 0.5 ? 1 : p < 0.643 ? 2 : p < 0.929 ? 3 : 4;
          if (stopRef.current !== next) {
            stopRef.current = next;
            setStop(next);
          }
        },
      });
    }, section);

    gsap.ticker.add(tick);
    tick();

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
      io.disconnect();
      ro.disconnect();
      renderer.dispose();
      renderer.domElement.remove();
      host.innerHTML = "";
    };
  }, [reduced]);

  return (
    <section ref={sectionRef} className={styles.scene}>
      <div className={styles.stage}>
        <div ref={hostRef} className={styles.canvas} aria-hidden="true" />
        <div className={styles.vignette} />

        <span className={styles.eyebrow}>03 — Inside the cafe</span>

        <div className={styles.captions}>
          {STOPS.map((s, i) => (
            <article key={s.no} className={`${styles.caption} ${stop === i ? styles.captionOn : ""}`}>
              <span className={styles.captionNo}>{s.no}</span>
              <h3 className={styles.captionTitle}>{s.title}</h3>
              <p className={styles.captionText}>{s.text}</p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
