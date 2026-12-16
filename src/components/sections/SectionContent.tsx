"use client";

import styles from "./SectionContent.module.css";

interface Section {
  id: string;
  title: string;
  subtitle: string;
  description: string;
}

interface SectionContentProps {
  section: Section;
  index: number;
  isActive: boolean;
}

export default function SectionContent({ section, index, isActive }: SectionContentProps) {
  return (
    <div
      data-section={index}
      className={`${styles.section} ${isActive ? styles.active : ""}`}
    >
      <div className={styles.content}>
        <h2 className={styles.title}>{section.title}</h2>
        <p className={styles.subtitle}>{section.subtitle}</p>
        <p className={styles.description}>{section.description}</p>
        <button className={styles.cta}>Explore More</button>
      </div>
    </div>
  );
}
