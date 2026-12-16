"use client";

import styles from "./Navigation.module.css";

export default function Navigation() {
  return (
    <nav className={styles.nav}>
      <div className={styles.brand}>XSpace</div>
      <ul className={styles.menu}>
        <li><a href="#cafe">Cafe</a></li>
        <li><a href="#cowork">Co-Work</a></li>
        <li><a href="#workshop">Workshop</a></li>
        <li><a href="#about">About</a></li>
      </ul>
    </nav>
  );
}
