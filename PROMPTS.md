# XSpace Development Prompts

This document contains all the prompts used during the development of the XSpace cinematic website.

## Prompt 1: Initial Project Setup

```
پروژه XSpace را در مسیر E:\XSpace بساز

ویژگی‌های مورد نیاز:
- Next.js 16 با App Router
- TypeScript
- Tailwind CSS 4
- لوگوی X با 4 پره (2 آبی روشن #BCE6FB و 2 آبی تیره #063852)
- مرکز لوگو در سمت چپ صفحه
- انیمیشن چرخش با اسکرول
- 4 بخش محتوا: Cafe, Co-Working, Workshop, About
- Loading screen با progress bar
- Responsive design
```

## Prompt 2: Logo Geometry Fix

```
لوگو باید دقیقاً مطابق تصویر مرجع باشد:
- پره‌ها به هم چسبیده باشند (بدون gap)
- مرکز X در لبه چپ صفحه قرار بگیرد
- محتوا بین دو پره قرار بگیرد
- با چرخش X، محتوا هم بچرخد
- هر 90 درجه چرخش = یک section جدید
```

## Prompt 3: Technical Audit

```
# XSPACE — Professional Technical & Visual Audit

نقش: Senior Creative Frontend Engineer و Motion Design Specialist

بررسی کن:
1. معماری Next.js 16 و App Router
2. صحت هندسه لوگوی X
3. کیفیت Animation و Scroll
4. Loading Screen
5. تست واقعی در browser (Desktop, Laptop, Tablet, Mobile)

خروجی: گزارش دقیق با اولویت‌بندی Critical, High, Medium, Low
```

## Prompt 4: Cinematic Experience

```
# XSPACE — CINEMATIC EXPERIENCE IMPLEMENTATION

Transform the existing XSpace website into a cinematic, immersive, scroll-driven experience.

Creative direction: ENTER THE X — A Cinematic Journey

## Core Concept
The XSpace logo is the gateway into the experience.
The visitor should feel that they are entering a physical space through a digital portal.

## Scene 1 — Awakening
- Dark cinematic opening
- Reveal the original XSpace logo
- Animate the four blades with independent, coordinated motion
- Use subtle lighting, depth, blur and scale
- Create a camera push-in through the center of the X

## Scene 2 — Enter the Space
- Transition from the X logo into a full-screen cafe environment
- Animate the camera moving through the space
- Reveal large editorial typography
- Use layered parallax and depth

## Scene 3 — Four Experiences
Build four cinematic chapters:
1. Cafe
2. Events
3. Community
4. Experiences

Each chapter must have its own visual identity and transition.
The four blades of the X logo must remain the primary navigation metaphor.

## Scene 4 — Feel the Moment
- Full-screen video sequences
- Scroll-controlled video or image sequences
- Cinematic typography
- Smooth image masking and transitions

## Scene 5 — Be Part of It
- Reveal upcoming events
- Create an immersive event showcase
- Add clear event registration interactions
- End with a strong call to action

## Animation Direction
Use cinematic camera movement, scroll scrubbing, pinned scenes, seamless scene transitions, controlled motion blur, depth and lighting.

## Technical Execution
1. Use GSAP timelines and ScrollTrigger for scene choreography
2. Use Lenis for smooth scrolling
3. Keep the text and navigation accessible
4. Optimize for mobile performance
5. Test all transitions in both scroll directions
```

## Prompt 5: GitHub Repository

```
یک ریپازیتوری GitHub بساز و کدهای پروژه XSpace را push کن.
شامل:
- تمام کدهای source
- مستندات کامل
- PROMPTS.md (تمام پرامپت‌های استفاده شده)
- SKILLS.md (skill های استفاده شده)
- README.md با توضیحات کامل
```

---

## Development Timeline

1. **Initial Setup** - Next.js project structure
2. **Logo Implementation** - SVG geometry and positioning
3. **Scroll Animation** - Basic rotation with scroll
4. **Content Positioning** - Cards between blades
5. **Technical Audit** - Performance and quality review
6. **Cinematic Redesign** - 5-scene immersive experience
7. **Final Polish** - Responsive design and optimization

---

## Key Decisions

- **GSAP over Framer Motion**: Better control for scroll-driven animations
- **Lenis for Smooth Scroll**: Premium feel and better UX
- **CSS Modules**: Scoped styles and better maintainability
- **5-Scene Structure**: Cinematic narrative flow
- **Dark Theme**: Premium, immersive atmosphere
