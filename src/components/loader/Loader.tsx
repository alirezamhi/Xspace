"use client";

import { useEffect, useState } from "react";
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
      <div className={styles.logo}>
        <svg width="100" height="100" viewBox="0 0 200 200">
          <g transform="translate(100, 100)">
            <g className={styles.blade1}>
              <path
                d="M 0 0 L 80 -80 A 8 8 0 0 1 88 -72 L 8 8 A 8 8 0 0 1 0 0 Z"
                fill="#BCE6FB"
              />
            </g>
            <g className={styles.blade2}>
              <path
                d="M 0 0 L 80 80 A 8 8 0 0 0 88 72 L 8 -8 A 8 8 0 0 0 0 0 Z"
                fill="#063852"
              />
            </g>
            <g className={styles.blade3}>
              <path
                d="M 0 0 L -80 80 A 8 8 0 0 1 -88 72 L -8 -8 A 8 8 0 0 1 0 0 Z"
                fill="#063852"
              />
            </g>
            <g className={styles.blade4}>
              <path
                d="M 0 0 L -80 -80 A 8 8 0 0 0 -88 -72 L -8 8 A 8 8 0 0 0 0 0 Z"
                fill="#063852"
              />
            </g>
          </g>
        </svg>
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
