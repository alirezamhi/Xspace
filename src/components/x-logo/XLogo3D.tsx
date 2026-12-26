"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { gsap } from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

// Exact geometry of the XSpace mark, measured from the logo (unit = blade width).
// Four blades on the diagonals: rounded outer cap, straight sides, V-notched inner
// end that leaves the cross-shaped gap at the centre.
const W = 1;
const R = W / 2;
const TIP = 4.583; // centre → outer tip along the diagonal
const CAP = TIP - R; // centre of the outer cap
const V = 0.1915; // inner V vertex, from centre along the diagonal

const FOV = 32;
const TAN = Math.tan(((FOV / 2) * Math.PI) / 180);
const FRAME = 4.01; // visible half-height (or half-width on portrait) at the default framing
const FRAME_DRIVEN = 5.0; // slightly wider framing when the logo is scroll-driven full-screen

const NAVY = 0x063852;
const ICE = 0xbce6fb;

// blade angles around Z (three.js: +Y is up, so top-right is -45°)
const BLADES: { angle: number; color: number }[] = [
  { angle: -Math.PI / 4, color: ICE }, // top-right
  { angle: -Math.PI * 0.75, color: NAVY }, // bottom-right
  { angle: Math.PI * 0.75, color: NAVY }, // bottom-left
  { angle: Math.PI / 4, color: NAVY }, // top-left
];

export interface LogoDrive {
  /** 0 = assembled logo, 1 = blades pulled apart toward the screen corners. */
  spread: number;
  /** Highlighted blade index (0..3), or -1 for none. */
  active: number;
}

export function bladeGeometry() {
  const shape = new THREE.Shape();
  shape.moveTo(0, V);
  shape.lineTo(R, V + R);
  shape.lineTo(R, CAP);
  shape.absarc(0, CAP, R, 0, Math.PI, false);
  shape.lineTo(-R, V + R);
  shape.closePath();

  const depth = 0.42;
  const g = new THREE.ExtrudeGeometry(shape, {
    depth,
    curveSegments: 32,
    bevelEnabled: true,
    bevelThickness: 0.06,
    bevelSize: 0.055,
    bevelSegments: 4,
  });
  g.translate(0, 0, -depth / 2);
  g.computeVertexNormals();
  return g;
}

function bladeMaterial(color: number) {
  return new THREE.MeshPhysicalMaterial({
    color,
    roughness: 0.26,
    metalness: 0.35,
    clearcoat: 0.85,
    clearcoatRoughness: 0.12,
    envMapIntensity: 1.15,
    emissive: color,
    emissiveIntensity: color === ICE ? 0.14 : 0.2,
    transparent: true,
    opacity: 0,
  });
}

interface XLogo3DProps {
  className?: string;
  /** Scroll driver. Without it the logo plays its own intro + idle motion. */
  drive?: { current: LogoDrive };
  /** Skip the assemble intro: the mark is fully visible from the first frame. */
  instant?: boolean;
}

export default function XLogo3D({ className, drive, instant }: XLogo3DProps) {
  const hostRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const driven = !!drive;

  useEffect(() => {
    const host = hostRef.current;
    if (!host) return;

    const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: "high-performance" });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = THREE.NeutralToneMapping;
    host.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envRT = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envRT.texture;
    scene.environmentIntensity = 0.55;

    const camera = new THREE.PerspectiveCamera(FOV, 1, 0.1, 200);
    camera.position.set(0, 0, FRAME / TAN);

    scene.add(new THREE.AmbientLight(0x9fd4f0, 0.3));
    const key = new THREE.DirectionalLight(0xffffff, 1.3);
    key.position.set(5, 8, 10);
    scene.add(key);
    const rim = new THREE.DirectionalLight(ICE, 1.5);
    rim.position.set(-7, -3, -5);
    scene.add(rim);
    const fill = new THREE.PointLight(ICE, 14, 30);
    fill.position.set(-6, 6, 6);
    scene.add(fill);

    // world = pointer tilt · spinner = idle sway / spread scale
    const world = new THREE.Group();
    const spinner = new THREE.Group();
    world.add(spinner);
    scene.add(world);

    const geo = bladeGeometry();
    const blades = BLADES.map(({ angle, color }) => {
      const mat = bladeMaterial(color);
      const pivot = new THREE.Group();
      pivot.rotation.z = angle;
      const slider = new THREE.Group();
      const drift = new THREE.Group();
      slider.add(new THREE.Mesh(geo, mat));
      pivot.add(slider);
      drift.add(pivot);
      spinner.add(drift);
      // blade axis in the spinner plane (rotation of local +Y by `angle`)
      const dir = { x: -Math.sin(angle), y: Math.cos(angle) };
      return {
        mat,
        pivot,
        slider,
        drift,
        dir,
        capLocal: { x: dir.x * CAP, y: dir.y * CAP },
        baseEmissive: mat.emissiveIntensity,
      };
    });
    const materials = blades.map((b) => b.mat);

    const resize = () => {
      const w = Math.max(1, host.clientWidth);
      const h = Math.max(1, host.clientHeight);
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      const aspect = w / h;
      const frame = driven ? FRAME_DRIVEN : FRAME;
      camera.aspect = aspect;
      // landscape: frame by height · portrait: frame by width, so the mark never crops
      camera.position.z = aspect < 1 ? frame / (aspect * TAN) : frame / TAN;
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(host);

    const tick = () => {
      if (drive && !reduced) {
        const { spread, active } = drive.current;
        const halfH = camera.position.z * TAN;
        const halfW = halfH * camera.aspect;
        const s = 1 - 0.2 * spread;
        spinner.scale.setScalar(s);
        for (let i = 0; i < blades.length; i++) {
          const b = blades[i];
          const tx = b.dir.x * 0.8 * halfW;
          const ty = b.dir.y * 0.88 * halfH;
          const cx = THREE.MathUtils.lerp(b.capLocal.x, tx, spread);
          const cy = THREE.MathUtils.lerp(b.capLocal.y, ty, spread);
          b.drift.position.set(cx / s - b.capLocal.x, cy / s - b.capLocal.y, 0);
          const on = active === i;
          b.mat.opacity = on || spread < 0.02 ? 1 : 1 - 0.55 * spread;
          b.mat.emissiveIntensity = on ? b.baseEmissive + 0.5 * spread : b.baseEmissive;
        }
      }
      renderer.render(scene, camera);
    };

    const ctx = gsap.context(() => {
      if (reduced || driven) {
        materials.forEach((m) => (m.opacity = 1));
        return;
      }

      if (instant) {
        materials.forEach((m) => (m.opacity = 1));
      } else {
        gsap.timeline()
          .to(materials, { opacity: 1, duration: 0.5, ease: "power2.out" }, 0)
          .fromTo(
            blades.map((b) => b.slider.position),
            { y: 4.2 },
            { y: 0, duration: 1.1, ease: "power3.out", stagger: 0.09 },
            0
          )
          .fromTo(
            blades.map((b) => b.pivot.rotation),
            { z: (i: number) => BLADES[i].angle + Math.PI / 2 },
            { z: (i: number) => BLADES[i].angle, duration: 1.1, ease: "power3.out", stagger: 0.09 },
            0
          )
          .fromTo(world.scale, { x: 0.72, y: 0.72, z: 0.72 }, { x: 1, y: 1, z: 1, duration: 1.1, ease: "power3.out" }, 0);
      }

      // slow specular sweep across the bevels
      gsap.to(key.position, { x: -6, duration: 6, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.2 });

      // idle: slow breathing sway
      gsap.to(spinner.rotation, { y: 0.42, duration: 7, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.2 });
      gsap.to(spinner.rotation, { x: 0.16, duration: 5.5, yoyo: true, repeat: -1, ease: "sine.inOut", delay: 1.2 });

      // pointer parallax
      const tiltX = gsap.quickTo(world.rotation, "x", { duration: 0.9, ease: "power3" });
      const tiltY = gsap.quickTo(world.rotation, "y", { duration: 0.9, ease: "power3" });
      const onMove = (e: PointerEvent) => {
        const nx = e.clientX / window.innerWidth - 0.5;
        const ny = e.clientY / window.innerHeight - 0.5;
        tiltY(nx * 0.5);
        tiltX(ny * 0.35);
      };
      window.addEventListener("pointermove", onMove, { passive: true });
      return () => window.removeEventListener("pointermove", onMove);
    });

    gsap.ticker.add(tick);
    tick();

    return () => {
      gsap.ticker.remove(tick);
      ctx.revert();
      ro.disconnect();
      geo.dispose();
      materials.forEach((m) => m.dispose());
      envRT.dispose();
      pmrem.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [reduced, drive, driven, instant]);

  return <div ref={hostRef} className={className} aria-hidden="true" />;
}
