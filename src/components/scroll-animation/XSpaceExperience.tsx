"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import styles from "./XSpaceExperience.module.css";

gsap.registerPlugin(ScrollTrigger);

const sections = [
  { id: "cafe", title: "XSpace Cafe", subtitle: "Where Creativity Flows", description: "A modern café designed for inspiration and connection. Enjoy specialty coffee in a space that sparks creativity." },
  { id: "cowork", title: "Co-Working", subtitle: "Work Together, Grow Together", description: "Flexible workspaces for teams and individuals. High-speed internet, meeting rooms, and a vibrant community." },
  { id: "workshop", title: "Workshop", subtitle: "Learn. Create. Innovate.", description: "Regular workshops and events covering technology, design, and entrepreneurship. Expand your skills." },
  { id: "about", title: "About XSpace", subtitle: "Our Philosophy", description: "XSpace is more than a place—it's a movement. We believe in the power of shared spaces to transform ideas into reality." },
];

export default function XSpaceExperience() {
  const containerRef = useRef<HTMLDivElement>(null);
  const xGroupRef = useRef<HTMLDivElement>(null);
  const [activeSection, setActiveSection] = useState(0);

  useEffect(() => {
    if (!containerRef.current || !xGroupRef.current) return;

    // Initialize Lenis smooth scroll
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 2,
    });

    lenis.on("scroll", ScrollTrigger.update);

    gsap.ticker.add((time) => {
      lenis.raf(time * 1000);
    });

    gsap.ticker.lagSmoothing(0);

    // Create scroll-triggered rotation
    const ctx = gsap.context(() => {
      gsap.to(xGroupRef.current, {
        rotation: 360,
        ease: "none",
        scrollTrigger: {
          trigger: containerRef.current,
          start: "top top",
          end: "bottom bottom",
          scrub: 1,
          onUpdate: (self) => {
            const progress = self.progress;
            const sectionIndex = Math.floor(progress * sections.length);
            setActiveSection(Math.min(sectionIndex, sections.length - 1));
          },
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
      <div className={styles.scrollSpacer} />

      {/* Fixed X logo - center at left edge */}
      <div className={styles.xWrapper}>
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

      {/* Content area - positioned between blades */}
      <div className={styles.contentArea}>
        {sections.map((section, index) => (
          <div
            key={section.id}
            data-section={index}
            className={`${styles.section} ${activeSection === index ? styles.active : ""}`}
          >
            <div className={styles.sectionContent}>
              <h2 className={styles.title}>{section.title}</h2>
              <p className={styles.subtitle}>{section.subtitle}</p>
              <p className={styles.description}>{section.description}</p>
              <button className={styles.cta}>Explore More</button>
            </div>
          </div>
        ))}
      </div>

      {/* Progress indicator */}
      <div className={styles.progress}>
        <div
          className={styles.progressBar}
          style={{ height: `${((activeSection + 1) / sections.length) * 100}%` }}
        />
      </div>
    </div>
  );
}
