"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./SceneMoments.module.css";

const MOMENTS = ["Morning Coffee", "Creative Sessions", "Community Events"];

export default function SceneMoments() {
  const sceneRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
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
    if (!contentRef.current) return;

    gsap.set(contentRef.current, {
      opacity: animationProgress,
      scale: 0.95 + animationProgress * 0.05,
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.overlay} />

      <div ref={contentRef} className={styles.content}>
        <span className={styles.eyebrow}>03 — Moments</span>
        <h2 className={styles.heading}>Feel the Moment</h2>
        <p className={styles.description}>
          Every space tells a story. Every corner holds a memory.
          <br />
          This is where moments become experiences.
        </p>

        <div className={styles.gallery}>
          {MOMENTS.map((moment, index) => (
            <div key={moment} className={styles.galleryItem}>
              <span className={styles.galleryIndex}>{String(index + 1).padStart(2, "0")}</span>
              <span className={styles.galleryLabel}>{moment}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
