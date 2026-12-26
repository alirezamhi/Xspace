import { CSSProperties } from "react";
import styles from "./XLogo.module.css";

// Flat SVG twin of XLogo3D — same geometry as the mark (unit = blade width):
// rounded outer cap, straight sides, V-notched inner end leaving the cross gap.
const V = 0.1915;
const R = 0.5;
const CAP = 4.083;
const BLADE = `M ${V} 0 L ${V + R} ${R} L ${CAP} ${R} A ${R} ${R} 0 0 0 ${CAP} ${-R} L ${V + R} ${-R} Z`;

const BLADES = [
  { angle: -45, fill: "#BCE6FB" }, // top-right
  { angle: 45, fill: "#063852" }, // bottom-right
  { angle: 135, fill: "#063852" }, // bottom-left
  { angle: -135, fill: "#063852" }, // top-left
];

interface XLogoProps {
  className?: string;
  style?: CSSProperties;
  /** Paint all four blades with currentColor — for ghost marks on dark backgrounds. */
  mono?: boolean;
}

export default function XLogo({ className, style, mono }: XLogoProps) {
  return (
    <svg
      viewBox="-3.6 -3.6 7.2 7.2"
      className={`${styles.xlogo} ${className || ""}`}
      preserveAspectRatio="xMidYMid meet"
      style={style}
      aria-hidden="true"
    >
      {BLADES.map(({ angle, fill }) => (
        <path key={angle} d={BLADE} fill={mono ? "currentColor" : fill} transform={`rotate(${angle})`} />
      ))}
    </svg>
  );
}
