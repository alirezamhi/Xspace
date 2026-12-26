"use client";

import { useEffect, useState } from "react";
import XLogo3D from "@/components/x-logo/XLogo3D";
import styles from "./Loader.module.css";

export default function Loader() {
  const [progress, setProgress] = useState(0);
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const startTime = Date.now();
    const minDuration = 1500;

    const interval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      const naturalProgress = Math.min((elapsed / minDuration) * 100, 100);

      setProgress(naturalProgress);

      if (naturalProgress >= 100) {
        clearInterval(interval);
        setTimeout(() => {
          setIsVisible(false);
        }, 400);
      }
    }, 30);

    return () => clearInterval(interval);
  }, []);

  if (!isVisible) return null;

  return (
    <div className={styles.loader}>
      <div className={styles.mark}>
        <XLogo3D className={styles.logo} instant />
      </div>

      <div className={styles.wordmark}>
        <span className={styles.name}>XSPACE</span>
        <span className={styles.tagline}>CAFE / CO-WORK / WORKSHOP</span>
      </div>

      <div className={styles.progressContainer}>
        <div className={styles.progressBar}>
          <div
            className={styles.progressFill}
            style={{ width: `${progress}%` }}
          />
        </div>
        <div className={styles.progressText}>{Math.round(progress)}%</div>
      </div>
    </div>
  );
}
