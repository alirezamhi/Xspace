"use client";

import { useEffect, useRef, useState } from "react";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import XLogo3D, { LogoDrive } from "@/components/x-logo/XLogo3D";
import styles from "./SceneExperiences.module.css";

gsap.registerPlugin(ScrollTrigger);

// One piece of content per blade, in blade order:
// 0 = top-right (ice), 1 = bottom-right, 2 = bottom-left, 3 = top-left.
const experiences = [
  { id: "cafe", title: "Cafe", subtitle: "Where creativity flows", description: "Premium coffee, artisan pastries, and a space designed for inspiration." },
  { id: "cowork", title: "Co-Working", subtitle: "Work together, grow together", description: "Flexible workspaces, high-speed internet, and a vibrant community." },
  { id: "events", title: "Events", subtitle: "Learn. Create. Connect.", description: "Workshops, meetups, and creative gatherings that inspire." },
  { id: "community", title: "Community", subtitle: "Be part of something", description: "Join a network of creators, innovators, and dreamers." },
];

const SEPARATE = 0.16; // section progress where the blades are fully apart
const REJOIN = 0.84; // section progress where the blades start closing again
const SETTLED = 0.93; // blades back together, logo reads as the mark again

export default function SceneExperiences() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const driveRef = useRef<LogoDrive>({ spread: 0, active: -1 });
  const phaseRef = useRef(-1);
  const [phase, setPhase] = useState(-1); // -1 neutral, 0..3 content, -2 closing, -3 logo settled

  useEffect(() => {
    const section = sectionRef.current;
    if (!section) return;

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section,
        start: "top top",
        end: "bottom bottom",
        onUpdate: (self) => {
          const p = self.progress;
          driveRef.current.spread =
            p < SEPARATE ? p / SEPARATE : p > REJOIN ? (1 - p) / (1 - REJOIN) : 1;

          const step = Math.min(
            experiences.length - 1,
            Math.max(0, Math.floor(((p - SEPARATE) / (REJOIN - SEPARATE)) * experiences.length))
          );
          const next = p < SEPARATE ? -1 : p >= SETTLED ? -3 : p >= REJOIN ? -2 : step;
          driveRef.current.active = next >= 0 ? next : -1;

          if (phaseRef.current !== next) {
            phaseRef.current = next;
            setPhase(next);
          }
        },
      });
    }, section);

    return () => ctx.revert();
  }, []);

  return (
    <section ref={sectionRef} className={styles.scene}>
      <div className={styles.stage}>
        <XLogo3D drive={driveRef} className={styles.canvas} />

        <span className={styles.eyebrow}>02 — Four spaces</span>

        <div className={styles.panels}>
          {experiences.map((exp, index) => (
            <article
              key={exp.id}
              className={`${styles.panel} ${phase === index ? styles.panelActive : ""}`}
            >
              <span className={styles.panelIndex}>
                {String(index + 1).padStart(2, "0")} / 04
              </span>
              <h3 className={styles.panelTitle}>{exp.title}</h3>
              <p className={styles.panelSubtitle}>{exp.subtitle}</p>
              <p className={styles.panelDescription}>{exp.description}</p>
              <button className={styles.panelButton}>Explore</button>
            </article>
          ))}
        </div>

        <p className={`${styles.finale} ${phase === -3 ? styles.finaleOn : ""}`}>
          All spaces intersect
        </p>

        <div className={`${styles.nav} ${phase >= 0 ? styles.navOn : ""}`}>
          {experiences.map((_, index) => (
            <div
              key={index}
              className={`${styles.dot} ${phase === index ? styles.activeDot : ""}`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
