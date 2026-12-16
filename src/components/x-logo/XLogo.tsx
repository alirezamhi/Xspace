"use client";

import { forwardRef, CSSProperties } from "react";
import styles from "./XLogo.module.css";

interface XLogoProps {
  className?: string;
  style?: CSSProperties;
}

// Updated X Logo - blades connected at center, no gap
// Colors from actual logo:
// - Dark Navy: #063852 (blades 2, 3, 4)
// - Light Blue: #BCE6FB (blade 1 - top right)
const XLogo = forwardRef<SVGGElement, XLogoProps>(({ className, style }, ref) => {
  return (
    <svg
      viewBox="-500 -500 1000 1000"
      className={`${styles.xlogo} ${className || ""}`}
      preserveAspectRatio="xMidYMid meet"
    >
      <g ref={ref} className={styles.rotatable} style={style}>
        {/* Blade 1: top-right (LIGHT BLUE #BCE6FB) */}
        <g className={styles.blade}>
          <path
            d="M 0 0 L 450 -450 A 30 30 0 0 1 480 -420 L 30 30 A 30 30 0 0 1 0 0 Z"
            fill="#BCE6FB"
          />
        </g>
        {/* Blade 2: bottom-right (DARK NAVY #063852) */}
        <g className={styles.blade}>
          <path
            d="M 0 0 L 450 450 A 30 30 0 0 0 480 420 L 30 -30 A 30 30 0 0 0 0 0 Z"
            fill="#063852"
          />
        </g>
        {/* Blade 3: bottom-left (DARK NAVY #063852) */}
        <g className={styles.blade}>
          <path
            d="M 0 0 L -450 450 A 30 30 0 0 1 -480 420 L -30 -30 A 30 30 0 0 1 0 0 Z"
            fill="#063852"
          />
        </g>
        {/* Blade 4: top-left (DARK NAVY #063852) */}
        <g className={styles.blade}>
          <path
            d="M 0 0 L -450 -450 A 30 30 0 0 0 -480 -420 L -30 30 A 30 30 0 0 0 0 0 Z"
            fill="#063852"
          />
        </g>
      </g>
    </svg>
  );
});

XLogo.displayName = "XLogo";
export default XLogo;
