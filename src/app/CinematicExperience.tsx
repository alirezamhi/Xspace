"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import SceneAwakening from "@/components/scenes/SceneAwakening";
import SceneEnterSpace from "@/components/scenes/SceneEnterSpace";
import SceneExperiences from "@/components/scenes/SceneExperiences";
import SceneMoments from "@/components/scenes/SceneMoments";
import SceneJoinUs from "@/components/scenes/SceneJoinUs";
import styles from "./CinematicExperience.module.css";

gsap.registerPlugin(ScrollTrigger);

export default function CinematicExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<Lenis | null>(null);
  const [currentScene, setCurrentScene] = useState(0);

  useEffect(() => {
    if (!containerRef.current) return;

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.4,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.8,
      touchMultiplier: 1.5,
    });

    lenisRef.current = lenis;

    // Sync Lenis with ScrollTrigger
    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Track scene progress
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: containerRef.current,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const progress = self.progress;
          const sceneIndex = Math.floor(progress * 5);
          setCurrentScene(Math.min(sceneIndex, 4));
        },
      });
    }, containerRef);

    return () => {
      lenis.destroy();
      ctx.revert();
    };
  }, []);

  return (
    <div ref={containerRef} className={styles.container}>
      {/* Scene 1: Awakening */}
      <SceneAwakening active={currentScene === 0} />

      {/* Scene 2: Enter the Space */}
      <SceneEnterSpace active={currentScene === 1} />

      {/* Scene 3: Four Experiences */}
      <SceneExperiences active={currentScene === 2} />

      {/* Scene 4: Feel the Moment */}
      <SceneMoments active={currentScene === 3} />

      {/* Scene 5: Be Part of It */}
      <SceneJoinUs active={currentScene === 4} />

      {/* Progress indicator */}
      <div className={styles.progress}>
        <div
          className={styles.progressBar}
          style={{ height: `${((currentScene + 1) / 5) * 100}%` }}
        />
      </div>
    </div>
  );
}
