"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./SceneMoments.module.css";

interface SceneMomentsProps {
  active: boolean;
}

export default function SceneMoments({ active }: SceneMomentsProps) {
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
      scale: 0.95 + (animationProgress * 0.05),
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.overlay} />
      
      <div ref={contentRef} className={styles.content}>
        <h2 className={styles.heading}>Feel the Moment</h2>
        <p className={styles.description}>
          Every space tells a story. Every corner holds a memory.
          <br />
          This is where moments become experiences.
        </p>
        
        <div className={styles.gallery}>
          <div className={styles.galleryItem}>
            <div className={styles.galleryIcon}>🌅</div>
            <span>Morning Coffee</span>
          </div>
          <div className={styles.galleryItem}>
            <div className={styles.galleryIcon}>💡</div>
            <span>Creative Sessions</span>
          </div>
          <div className={styles.galleryItem}>
            <div className={styles.galleryIcon}>🎉</div>
            <span>Community Events</span>
          </div>
        </div>
      </div>
    </section>
  );
}
