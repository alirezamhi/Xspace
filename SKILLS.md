# XSpace Skills & Techniques

This document describes the skills, techniques, and best practices used in building the XSpace cinematic website.

## 1. Next.js 16 App Router

### Skill: Modern React Architecture
- **Server Components**: Default rendering mode for better performance
- **Client Components**: Used with `"use client"` directive for interactive elements
- **Dynamic Imports**: Lazy loading with `next/dynamic` for code splitting
- **Metadata API**: SEO optimization with proper metadata

### Best Practices
```typescript
// Client component for animations
"use client";
import { useEffect, useRef } from "react";

export default function AnimatedComponent() {
  const ref = useRef<HTMLDivElement>(null);
  
  useEffect(() => {
    // Animation logic here
  }, []);
  
  return <div ref={ref}>Content</div>;
}
```

---

## 2. GSAP Animation Engine

### Skill: Scroll-Driven Animations
- **ScrollTrigger**: Pin scenes and control animations with scroll
- **Timeline**: Orchestrate complex animation sequences
- **Scrub**: Smooth animation progress tied to scroll position
- **Context**: Proper cleanup and memory management

### Implementation Pattern
```typescript
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

useEffect(() => {
  const ctx = gsap.context(() => {
    const tl = gsap.timeline({
      scrollTrigger: {
        trigger: element,
        start: "top top",
        end: "+=100%",
        scrub: 1,
        pin: true,
      },
    });
    
    tl.to(element, { rotation: 360, duration: 2 });
  }, scope);
  
  return () => ctx.revert();
}, []);
```

### Key Concepts
- **Pin**: Keep element in viewport while animation plays
- **Scrub**: Link animation progress to scroll position
- **Ease**: Use appropriate easing functions (power2.out, power3.inOut)
- **Stagger**: Animate multiple elements with delay

---

## 3. Lenis Smooth Scroll

### Skill: Premium Scroll Experience
- **Smooth Scrolling**: Momentum-based scroll physics
- **Integration**: Sync with GSAP ScrollTrigger
- **Performance**: GPU-accelerated transforms
- **Touch Support**: Mobile-friendly touch handling

### Setup
```typescript
import Lenis from "lenis";

const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
  wheelMultiplier: 1,
  touchMultiplier: 2,
});

// Sync with GSAP
lenis.on("scroll", ScrollTrigger.update);

gsap.ticker.add((time) => {
  lenis.raf(time * 1000);
});
```

---

## 4. SVG Animation

### Skill: Vector Graphics Animation
- **Path Animation**: Animate SVG paths and shapes
- **Transform Origin**: Control rotation center point
- **Filter Effects**: Drop shadows and glows
- **Responsive SVG**: viewBox for scalability

### X Logo Implementation
```tsx
<svg viewBox="-500 -500 1000 1000" preserveAspectRatio="xMidYMid meet">
  {/* Blade 1: top-right (LIGHT BLUE) */}
  <path
    d="M 0 0 L 450 -450 A 30 30 0 0 1 480 -420 L 30 30 A 30 30 0 0 1 0 0 Z"
    fill="#BCE6FB"
  />
  {/* Other blades... */}
</svg>
```

### SVG Path Commands
- `M x y`: Move to point
- `L x y`: Line to point
- `A rx ry x-axis-rotation large-arc-flag sweep-flag x y`: Arc
- `Z`: Close path

---

## 5. CSS Modules

### Skill: Scoped Styling
- **Local Scope**: Prevent style conflicts
- **Composability**: Share styles between components
- **TypeScript Support**: Type-safe class names
- **Performance**: Critical CSS extraction

### Pattern
```typescript
import styles from "./Component.module.css";

export default function Component() {
  return (
    <div className={styles.container}>
      <h1 className={styles.title}>Title</h1>
    </div>
  );
}
```

```css
/* Component.module.css */
.container {
  position: relative;
  width: 100%;
}

.title {
  font-size: 2.5rem;
  color: #063852;
}
```

---

## 6. Scroll-Based State Management

### Skill: Progress-Driven UI
- **Scroll Progress**: Calculate 0-1 progress value
- **Section Detection**: Determine active section
- **Animation Triggers**: Fire animations at specific scroll points
- **Performance**: Throttle scroll events

### Implementation
```typescript
const [activeIndex, setActiveIndex] = useState(0);

useEffect(() => {
  const handleScroll = () => {
    const rect = sceneRef.current.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const progress = Math.max(0, Math.min(1, -rect.top / viewportHeight));
    
    const index = Math.floor(progress * totalSections);
    setActiveIndex(Math.min(index, totalSections - 1));
  };
  
  window.addEventListener('scroll', handleScroll, { passive: true });
  return () => window.removeEventListener('scroll', handleScroll);
}, []);
```

---

## 7. Cinematic Design Principles

### Skill: Visual Storytelling
- **Scene Structure**: Clear narrative flow (Awakening → Enter → Explore → Feel → Join)
- **Pacing**: Control timing with scroll distance
- **Focus**: Guide user attention with contrast and motion
- **Atmosphere**: Use color, lighting, and depth

### Color Palette
```css
--primary: #063852;      /* Dark Navy - Primary */
--accent-light: #BCE6FB; /* Light Blue - Accent */
--accent-dark: #042a3d;  /* Darker Navy - Hover */
--background: #000000;   /* Black - Background */
```

### Typography Hierarchy
- **Scene Titles**: 4rem, bold, white
- **Section Headings**: 2.5rem, bold
- **Body Text**: 1rem, regular, grey
- **Captions**: 0.875rem, light

---

## 8. Performance Optimization

### Skill: Smooth 60fps Animations
- **GPU Acceleration**: Use `transform` and `opacity`
- **Will-Change**: Hint browser about animations
- **Lazy Loading**: Load components on demand
- **Code Splitting**: Separate bundles per route

### Best Practices
```css
/* GPU-accelerated properties only */
.animated {
  will-change: transform;
  transform: translate3d(0, 0, 0);
}

/* Avoid layout thrashing */
.avoid {
  /* Don't animate width, height, top, left */
  /* Use transform: scale() instead */
}
```

---

## 9. Responsive Design

### Skill: Adaptive Layouts
- **Breakpoints**: Mobile (480px), Tablet (768px), Desktop (1024px+)
- **Fluid Typography**: Scale with viewport
- **Touch Targets**: Minimum 44px for mobile
- **Reduced Motion**: Respect user preferences

### Implementation
```css
@media (max-width: 768px) {
  .title {
    font-size: 2rem;
  }
  
  .container {
    padding: 1rem;
  }
}

@media (prefers-reduced-motion: reduce) {
  * {
    animation-duration: 0.01ms !important;
    transition-duration: 0.01ms !important;
  }
}
```

---

## 10. Accessibility

### Skill: Inclusive Design
- **Keyboard Navigation**: All interactive elements focusable
- **Screen Readers**: Proper ARIA labels
- **Color Contrast**: WCAG AA compliance
- **Reduced Motion**: Alternative for motion sensitivity

### Checklist
- [ ] All buttons have accessible labels
- [ ] Focus indicators visible
- [ ] Color contrast ratio ≥ 4.5:1
- [ ] Animations respect `prefers-reduced-motion`
- [ ] Semantic HTML structure

---

## Tools & Libraries

| Tool | Purpose | Version |
|------|---------|---------|
| Next.js | React framework | 16.x |
| TypeScript | Type safety | 5.x |
| Tailwind CSS | Utility-first CSS | 4.x |
| GSAP | Animation engine | 3.x |
| Lenis | Smooth scroll | Latest |
| CSS Modules | Scoped styles | Built-in |

---

## Learning Resources

- [GSAP Documentation](https://gsap.com/docs/)
- [Lenis GitHub](https://github.com/darkroomengineering/lenis)
- [Next.js App Router](https://nextjs.org/docs/app)
- [SVG Path Commands](https://developer.mozilla.org/en-US/docs/Web/SVG/Tutorial/Paths)
- [CSS Modules](https://github.com/css-modules/css-modules)

---

## Conclusion

Building XSpace required combining multiple skills:
1. **Technical**: Next.js, GSAP, Lenis, SVG
2. **Design**: Cinematic storytelling, color theory, typography
3. **Performance**: GPU acceleration, code splitting, lazy loading
4. **UX**: Smooth interactions, responsive design, accessibility

The result is a premium, immersive web experience that feels like navigating through a cinematic film.
