"use client";

import { useEffect, useRef, useState } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { bladeGeometry } from "@/components/x-logo/XLogo3D";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import styles from "./SceneCafe.module.css";

gsap.registerPlugin(ScrollTrigger);

// Camera keys: p = 0 entrance → bar approach → bar close → tables → whole room.
// Room is 16 x 12 m (x -8..8, z -6..6), 4.6 m high, open on the +z side.
const KEYS: { pos: [number, number, number]; look: [number, number, number] }[] = [
  { pos: [6.9, 1.72, 5.4], look: [2.6, 1.35, -1.6] },
  { pos: [2.2, 1.6, 1.6], look: [-2.4, 1.35, -4.2] },
  { pos: [-1.6, 1.5, -1.4], look: [-4.4, 1.4, -4.0] },
  { pos: [1.0, 1.7, 2.8], look: [4.6, 0.9, -0.4] },
  { pos: [7.2, 7.8, 14.6], look: [0.2, 0.8, -1.0] },
];

const STOPS = [
  { no: "01", title: "The reception", text: "A welcome desk, the wall mark, and the first smell of coffee." },
  { no: "02", title: "The bar", text: "Espresso machine, shelves of cups and four stools under the lamps." },
  { no: "03", title: "The tables", text: "Round tables by the windows, made for long conversations." },
  { no: "04", title: "The whole room", text: "Cafe, co-work and workshop share one space." },
];

const NAVY = 0x0a3f5c;
const NAVY_DARK = 0x06293d;
const ICE = 0xbce6fb;

function smooth(t: number) {
  return t * t * (3 - 2 * t);
}

function buildCafe() {
  const group = new THREE.Group();

  const mat = {
    wall: new THREE.MeshStandardMaterial({ color: NAVY, roughness: 0.9 }),
    floor: new THREE.MeshStandardMaterial({ color: 0x072330, roughness: 0.55, metalness: 0.1 }),
    ceil: new THREE.MeshStandardMaterial({ color: 0x031019, roughness: 1 }),
    counter: new THREE.MeshStandardMaterial({ color: 0x0d4a6a, roughness: 0.55, metalness: 0.15 }),
    top: new THREE.MeshStandardMaterial({ color: 0xcfe6f2, roughness: 0.35, metalness: 0.1 }),
    wood: new THREE.MeshStandardMaterial({ color: 0x9a6a48, roughness: 0.65 }),
    metal: new THREE.MeshStandardMaterial({ color: 0x9fb9c6, roughness: 0.3, metalness: 0.8 }),
    dark: new THREE.MeshStandardMaterial({ color: NAVY_DARK, roughness: 0.8 }),
    glass: new THREE.MeshBasicMaterial({ color: 0xdff4ff }),
    bulb: new THREE.MeshBasicMaterial({ color: 0xffe3b8 }),
    ice: new THREE.MeshStandardMaterial({ color: ICE, emissive: ICE, emissiveIntensity: 0.9, roughness: 0.35 }),
    leaf: new THREE.MeshStandardMaterial({ color: 0x2e7f6b, roughness: 0.8 }),
  };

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

  tile(16, 4.6, 0.2, mat.wall, 0, 0, -6.1, false); // back wall
  tile(0.2, 4.6, 12, mat.wall, -8.1, 0, 0, false); // left wall
  tile(0.2, 4.6, 12, mat.wall, 8.1, 0, 0, false); // right wall
  const ceiling = tile(16, 0.2, 12, mat.ceil, 0, 4.6, 0, false); // hidden in the dollhouse view

  // windows on the right wall
  for (const z of [-3.2, 0, 3.2]) {
    const pane = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 3.1), mat.glass);
    pane.rotation.y = -Math.PI / 2;
    pane.position.set(7.97, 2.45, z);
    group.add(pane);
    tile(0.1, 3.3, 0.09, mat.dark, 7.95, 0.8, z - 1.02, false);
    tile(0.1, 3.3, 0.09, mat.dark, 7.95, 0.8, z + 1.02, false);
  }
  tile(0.12, 0.12, 9, mat.dark, 7.95, 3.9, 0, false);

  // bar counter along the back wall
  tile(8, 1.1, 0.62, mat.counter, -2, 0, -3.9);
  tile(8.3, 0.08, 0.82, mat.top, -2, 1.1, -3.9);
  // facing slats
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

  // seating: 4 round tables, 2 chairs each
  const tables: [number, number][] = [
    [1.6, -1.6],
    [4.6, -1.6],
    [2.2, 1.0],
    [5.6, 0.9],
  ];
  for (const [tx, tz] of tables) {
    cyl(0.06, 0.06, 0.72, mat.metal, tx, 0, tz);
    cyl(0.26, 0.26, 0.04, mat.dark, tx, 0, tz);
    cyl(0.46, 0.46, 0.05, mat.wood, tx, 0.72, tz);
    for (const side of [-1, 1]) {
      const cx = tx + side * 0.78;
      tile(0.42, 0.06, 0.42, mat.wood, cx, 0.44, tz);
      tile(0.06, 0.44, 0.06, mat.metal, cx, 0, tz);
      tile(0.06, 0.46, 0.42, mat.counter, cx + side * 0.2, 0.5, tz);
    }
    cyl(0.05, 0.045, 0.1, mat.top, tx, 0.77, tz);
  }

  // a couple of planters
  for (const [px, pz] of [[-6.6, 3.6], [7.0, -4.9]] as [number, number][]) {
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
      sun.shadow.bias = -0.0008;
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
          const next = p < 0.2 ? 0 : p < 0.62 ? 1 : p < 0.85 ? 2 : 3;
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
