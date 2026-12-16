"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import styles from "./SceneExperiences.module.css";

const experiences = [
  { id: "cafe", title: "Cafe", subtitle: "Where Creativity Flows", description: "Premium coffee, artisan pastries, and a space designed for inspiration.", icon: "☕" },
  { id: "cowork", title: "Co-Working", subtitle: "Work Together, Grow Together", description: "Flexible workspaces, high-speed internet, and a vibrant community.", icon: "💻" },
  { id: "events", title: "Events", subtitle: "Learn. Create. Connect.", description: "Workshops, meetups, and creative gatherings that inspire.", icon: "🎨" },
  { id: "community", title: "Community", subtitle: "Be Part of Something", description: "Join a network of creators, innovators, and dreamers.", icon: "🤝" },
];

interface SceneExperiencesProps {
  active: boolean;
}

export default function SceneExperiences({ active }: SceneExperiencesProps) {
  const sceneRef = useRef<HTMLDivElement>(null);
  const xGroupRef = useRef<HTMLDivElement>(null);
  const [animationProgress, setAnimationProgress] = useState(0);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    const handleScroll = () => {
      if (!sceneRef.current) return;
      
      const rect = sceneRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate progress within this scene (0 to 1)
      const progress = Math.max(0, Math.min(1, -rect.top / viewportHeight));
      
      setAnimationProgress(progress);
      
      // Calculate active index (0 to 3)
      const index = Math.min(Math.floor(progress * experiences.length), experiences.length - 1);
      setActiveIndex(index);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    handleScroll();
    
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    if (!xGroupRef.current) return;

    gsap.set(xGroupRef.current, {
      rotation: animationProgress * 360,
    });
  }, [animationProgress]);

  return (
    <section ref={sceneRef} className={styles.scene}>
      <div className={styles.xWrapper}>
        <div ref={xGroupRef} className={styles.xGroup}>
          <svg viewBox="-500 -500 1000 1000" className={styles.xlogo} preserveAspectRatio="xMidYMid meet">
            <path d="M 0 0 L 450 -450 A 30 30 0 0 1 480 -420 L 30 30 A 30 30 0 0 1 0 0 Z" fill="#BCE6FB" opacity="0.3" />
            <path d="M 0 0 L 450 450 A 30 30 0 0 0 480 420 L 30 -30 A 30 30 0 0 0 0 0 Z" fill="#063852" opacity="0.3" />
            <path d="M 0 0 L -450 450 A 30 30 0 0 1 -480 420 L -30 -30 A 30 30 0 0 1 0 0 Z" fill="#063852" opacity="0.3" />
            <path d="M 0 0 L -450 -450 A 30 30 0 0 0 -480 -420 L -30 30 A 30 30 0 0 0 0 0 Z" fill="#063852" opacity="0.3" />
          </svg>
        </div>
      </div>

      <div className={styles.contentArea}>
        {experiences.map((exp, index) => (
          <div key={exp.id} className={`${styles.card} ${activeIndex === index ? styles.active : ""}`}>
            <div className={styles.cardIcon}>{exp.icon}</div>
            <h3 className={styles.cardTitle}>{exp.title}</h3>
            <p className={styles.cardSubtitle}>{exp.subtitle}</p>
            <p className={styles.cardDescription}>{exp.description}</p>
            <button className={styles.cardButton}>Explore</button>
          </div>
        ))}
      </div>

      <div className={styles.nav}>
        {experiences.map((_, index) => (
          <div key={index} className={`${styles.dot} ${activeIndex === index ? styles.activeDot : ""}`} />
        ))}
      </div>
    </section>
  );
}
