"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./SceneAwakening.module.css";

interface SceneAwakeningProps {
  active: boolean;
}

export default function SceneAwakening({ active }: SceneAwakeningProps) {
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

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!xGroupRef.current || !glowRef.current || !titleRef.current) return;

    // Animate based on progress
    const scale = 0.3 + (animationProgress * 0.7);
    const opacity = animationProgress;
    const rotation = -180 + (animationProgress * 180);
    
    gsap.set(xGroupRef.current, {
      scale,
      opacity,
      rotation,
    });

    gsap.set(glowRef.current, {
      scale: animationProgress * 1.5,
      opacity: animationProgress * 0.6,
    });

    gsap.set(titleRef.current, {
      y: 100 - (animationProgress * 100),
      opacity: animationProgress,
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.bgGlow} ref={glowRef} />
      
      <div className={styles.xContainer}>
        <div ref={xGroupRef} className={styles.xGroup}>
          <svg
            viewBox="-500 -500 1000 1000"
            className={styles.xlogo}
            preserveAspectRatio="xMidYMid meet"
          >
            <path d="M 0 0 L 450 -450 A 30 30 0 0 1 480 -420 L 30 30 A 30 30 0 0 1 0 0 Z" fill="#BCE6FB" />
            <path d="M 0 0 L 450 450 A 30 30 0 0 0 480 420 L 30 -30 A 30 30 0 0 0 0 0 Z" fill="#063852" />
            <path d="M 0 0 L -450 450 A 30 30 0 0 1 -480 420 L -30 -30 A 30 30 0 0 1 0 0 Z" fill="#063852" />
            <path d="M 0 0 L -450 -450 A 30 30 0 0 0 -480 -420 L -30 30 A 30 30 0 0 0 0 0 Z" fill="#063852" />
          </svg>
        </div>
      </div>

      <h1 ref={titleRef} className={styles.title}>
        XSPACE
      </h1>
      
      <p className={styles.subtitle}>
        Where Spaces Intersect
      </p>
    </section>
  );
}
