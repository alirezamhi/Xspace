# 🎬 XSpace — Cinematic Web Experience

<div align="center">

**A premium, immersive, scroll-driven website experience built with Next.js 16, GSAP, and Lenis**

[Live Demo](http://localhost:3000) · [Documentation](#documentation) · [Prompts](./PROMPTS.md) · [Skills](./SKILLS.md)

</div>

---

## ✨ Overview

XSpace is not just a website—it's a **cinematic journey**. Built around a custom X logo with four geometric blades, the entire experience revolves around scroll-driven animations that create a sense of entering a physical space through a digital portal.

### 🎯 Key Features

- 🌀 **5 Cinematic Scenes** — Awakening, Enter the Space, Four Experiences, Feel the Moment, Be Part of It
- 🎨 **Custom 3D X Logo** — 4-blade geometric design extruded in Three.js with beveled edges, precise color matching (#063852, #BCE6FB), GSAP intro/idle motion
- 🎬 **Scroll-Driven Animations** — GSAP ScrollTrigger with pinned scenes and smooth transitions
- 🌊 **Smooth Scrolling** — Lenis integration for premium scroll physics
- 📱 **Fully Responsive** — Optimized for desktop, tablet, and mobile
- ⚡ **Performance Optimized** — GPU-accelerated animations, lazy loading, code splitting
- ♿ **Accessible** — Keyboard navigation, screen reader support, reduced motion support

---

## 🚀 Quick Start

### Prerequisites

- Node.js 18+ 
- npm or yarn

### Installation

```bash
# Clone the repository
git clone https://github.com/alirezamhi/xspace.git
cd xspace

# Install dependencies
npm install

# Run development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Build for Production

```bash
npm run build
npm start
```

---

## 🎨 Design System

### Color Palette

| Color | Hex | Usage |
|-------|-----|-------|
| Dark Navy | `#063852` | Primary brand color, text, buttons |
| Light Blue | `#BCE6FB` | Accent color, highlights |
| Darker Navy | `#042a3d` | Hover states, shadows |
| Black | `#000000` | Background |
| White | `#FFFFFF` | Text on dark backgrounds |

### Typography

- **Headings**: System sans-serif, bold, tight letter-spacing
- **Body**: System sans-serif, regular weight
- **Scale**: 4rem → 2.5rem → 1.25rem → 1rem → 0.875rem

### X Logo Geometry

The X logo consists of 4 blades arranged around a center point:
- **Blade 1** (top-right): Light Blue `#BCE6FB`
- **Blade 2** (bottom-right): Dark Navy `#063852`
- **Blade 3** (bottom-left): Dark Navy `#063852`
- **Blade 4** (top-left): Dark Navy `#063852`

Each blade is a rounded parallelogram shape, connected at the center with no gap.

---

## 🏗️ Architecture

### Project Structure

```
xspace/
├── src/
│   ├── app/
│   │   ├── CinematicExperience.tsx      # Main experience component
│   │   ├── CinematicExperience.module.css
│   │   ├── globals.css                  # Global styles + Lenis
│   │   ├── layout.tsx                   # Root layout
│   │   └── page.tsx                     # Home page
│   ├── components/
│   │   ├── loader/
│   │   │   ├── Loader.tsx              # Loading screen
│   │   │   └── Loader.module.css
│   │   └── scenes/
│   │       ├── SceneAwakening.tsx       # Scene 1
│   │       ├── SceneAwakening.module.css
│   │       ├── SceneEnterSpace.tsx      # Scene 2
│   │       ├── SceneEnterSpace.module.css
│   │       ├── SceneExperiences.tsx     # Scene 3
│   │       ├── SceneExperiences.module.css
│   │       ├── SceneMoments.tsx         # Scene 4
│   │       ├── SceneMoments.module.css
│   │       ├── SceneJoinUs.tsx          # Scene 5
│   │       └── SceneJoinUs.module.css
├── PROMPTS.md                           # Development prompts
├── SKILLS.md                            # Skills & techniques
├── AUDIT_REPORT.md                      # Technical audit
└── README.md                            # This file
```

---

## 🎬 Scene Breakdown

### Scene 1: Awakening (0-20%)
- Dark cinematic opening with radial gradient
- X logo emerges from center (scale 0.3 → 1, rotation -180° → 0°)
- Glow effect for depth
- Title "XSPACE" fades in
- Tagline: "Where Spaces Intersect"

### Scene 2: Enter the Space (20-40%)
- Gradient background (navy → teal)
- Large heading: "Enter the Space"
- Description text with fade-in animation
- 3 feature cards: Premium Coffee ☕, Co-Working 💻, Creative Space 🎨

### Scene 3: Four Experiences (40-60%)
- X logo rotates 360° in background
- 4 content cards with transitions:
  1. **Cafe** — Where Creativity Flows
  2. **Co-Working** — Work Together, Grow Together
  3. **Events** — Learn. Create. Connect.
  4. **Community** — Be Part of Something
- Navigation dots for progress indication

### Scene 4: Feel the Moment (60-80%)
- Gradient background with overlay
- Heading: "Feel the Moment"
- Description: "Every space tells a story..."
- 3 gallery items: Morning Coffee 🌅, Creative Sessions 💡, Community Events 🎉

### Scene 5: Be Part of It (80-100%)
- Multi-layer gradient background
- Heading: "Be Part of It"
- 2 CTA buttons: "Join XSpace" and "Learn More"
- 3 statistics: 500+ Members, 50+ Events, ∞ Possibilities

---

## 🛠️ Technologies

| Technology | Version | Purpose |
|------------|---------|---------|
| Next.js | 16.x | React framework with App Router |
| TypeScript | 5.x | Type safety |
| Tailwind CSS | 4.x | Utility-first CSS |
| Three.js | 0.188 | 3D X logo (extruded blades, PBR materials, env lighting) |
| GSAP | 3.x | Animation engine |
| Lenis | Latest | Smooth scroll library |
| CSS Modules | Built-in | Scoped styling |

---

## 📚 Documentation

- **[PROMPTS.md](./PROMPTS.md)** — All prompts used during development
- **[SKILLS.md](./SKILLS.md)** — Skills, techniques, and best practices
- **[AUDIT_REPORT.md](./AUDIT_REPORT.md)** — Technical audit report

---

## ⚡ Performance

### Optimizations
- **GPU Acceleration**: Using `transform` and `opacity` only
- **Lazy Loading**: Components loaded on demand
- **Code Splitting**: Separate bundles per scene
- **Will-Change**: Hints for browser optimization
- **Reduced Motion**: Respects user preferences

---

## ♿ Accessibility

- ✅ Keyboard navigation support
- ✅ Screen reader compatible
- ✅ Color contrast WCAG AA compliant
- ✅ Reduced motion support
- ✅ Semantic HTML structure
- ✅ Focus indicators visible

---

## 📄 License

MIT License - feel free to use this code for your own projects.

---

## 📞 Contact

Created by **Alireza** — Frontend Developer

- GitHub: [@alirezamhi](https://github.com/alirezamhi)

---

<div align="center">

**Built with ❤️ using Next.js, GSAP, and Lenis**

</div>
