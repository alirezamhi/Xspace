"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import XLogo3D from "@/components/x-logo/XLogo3D";
import styles from "./SceneAwakening.module.css";

export default function SceneAwakening() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const xGroupRef = useRef<HTMLDivElement>(null);
  const glowRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);
  const [animationProgress, setAnimationProgress] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!sceneRef.current) return;

      const rect = sceneRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      const progress = Math.max(0, Math.min(1, (viewportHeight - rect.top) / viewportHeight));

      setAnimationProgress(progress);
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    if (!xGroupRef.current || !glowRef.current || !titleRef.current) return;

    gsap.set(xGroupRef.current, {
      scale: 0.3 + animationProgress * 0.7,
      opacity: animationProgress,
      rotation: -180 + animationProgress * 180,
    });

    gsap.set(glowRef.current, {
      scale: animationProgress * 1.5,
      opacity: animationProgress * 0.6,
    });

    gsap.set(titleRef.current, {
      y: 60 - animationProgress * 60,
      opacity: animationProgress,
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.glow} ref={glowRef} />

      <div className={styles.xContainer}>
        <div ref={xGroupRef} className={styles.xGroup}>
          <XLogo3D className={styles.xlogo} />
        </div>
      </div>

      <h1 ref={titleRef} className={styles.title}>
        XSPACE
      </h1>
      <p className={styles.tagline}>CAFE / CO-WORK / WORKSHOP</p>
      <p className={styles.subtitle}>Where spaces intersect</p>
    </section>
  );
}
