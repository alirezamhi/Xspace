"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./SceneEnterSpace.module.css";

interface SceneEnterSpaceProps {
  active: boolean;
}

export default function SceneEnterSpace({ active }: SceneEnterSpaceProps) {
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

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!contentRef.current) return;

    gsap.set(contentRef.current, {
      opacity: animationProgress,
      y: 100 - (animationProgress * 100),
      scale: 0.9 + (animationProgress * 0.1),
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.overlay} />
      
      <div ref={contentRef} className={styles.content}>
        <h2 className={styles.heading}>Enter the Space</h2>
        <p className={styles.description}>
          A place where creativity, community, and coffee converge.
          <br />
          Where every corner tells a story.
        </p>
        
        <div className={styles.features}>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>☕</span>
            <span className={styles.featureText}>Premium Coffee</span>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>💻</span>
            <span className={styles.featureText}>Co-Working</span>
          </div>
          <div className={styles.feature}>
            <span className={styles.featureIcon}>🎨</span>
            <span className={styles.featureText}>Creative Space</span>
          </div>
        </div>
      </div>
    </section>
  );
}
