"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import XLogo from "@/components/x-logo/XLogo";
import styles from "./SceneJoinUs.module.css";

export default function SceneJoinUs() {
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
      y: 50 - animationProgress * 50,
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.overlay} />

      <div ref={contentRef} className={styles.content}>
        <XLogo mono className={styles.mark} />
        <span className={styles.eyebrow}>04 — Join us</span>
        <h2 className={styles.heading}>Be Part of It</h2>
        <p className={styles.description}>
          Join our community of creators, innovators, and dreamers.
          <br />
          Your story starts here.
        </p>

        <div className={styles.ctaGroup}>
          <button className={styles.ctaButton}>Join XSpace</button>
          <button className={styles.ctaButtonSecondary}>Learn More</button>
        </div>

        <div className={styles.stats}>
          <div className={styles.stat}>
            <span className={styles.statNumber}>500+</span>
            <span className={styles.statLabel}>Members</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNumber}>50+</span>
            <span className={styles.statLabel}>Events</span>
          </div>
          <div className={styles.stat}>
            <span className={styles.statNumber}>∞</span>
            <span className={styles.statLabel}>Possibilities</span>
          </div>
        </div>
      </div>
    </section>
  );
}
