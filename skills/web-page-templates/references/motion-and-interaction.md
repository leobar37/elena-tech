# Motion and interaction

Motion is an enhancement, never a requirement. Every animation must have a
reduced-motion path, and reach for the standard libraries only.

| Library | Version | Use for |
| --- | --- | --- |
| `gsap` + `ScrollTrigger` | `^3.15.0` | Scroll-triggered reveals, timelines, parallax |
| `@gsap/react` (`useGSAP`) | `^2.1.2` | Themed GSAP hooks in React |
| `framer-motion` | `^12.38.0` | Component mount/exit, layout, micro-interactions |

Reference: `apps/stuff/elite-coffee` (`package.json`, `src/hooks/useScrollReveal.ts`,
`src/utils/motion.ts`, `src/pages/Home.tsx`, `src/index.css`).

## The reduced-motion gate (mandatory)

`apps/stuff/elite-coffee/src/utils/motion.ts` — SSR-safe, no `window` access on
the server:

```ts
export const prefersReducedMotion = () =>
  typeof window !== 'undefined' &&
  typeof window.matchMedia === 'function' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches;
```

Guard **every** JS animation with it. Reveal the element in its final state
instead of animating:

```ts
if (!el) return;
if (prefersReducedMotion()) {
  gsap.set(targets, { opacity: 1, x: 0, y: 0, scale: 1 });
  return;
}
```

Inline GSAP calls do the same (`apps/stuff/elite-coffee/src/pages/Home.tsx`) —
`useGSAP(() => { if (!sectionRef.current || prefersReducedMotion()) return; }, { scope: sectionRef })`.
Framer-motion needs no JS gate; it is covered by the global CSS below.

## Global CSS fallback (mandatory)

`apps/stuff/elite-coffee/src/index.css` neutralizes CSS animations, transitions,
and smooth scroll for users who opt out:

```css
@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

Tailwind v4 reference does the equivalent in `@layer base` of
`apps/avileo/site-template/src/styles/index.css`.

## Reusable hooks contract

`apps/stuff/elite-coffee/src/hooks/useScrollReveal.ts` exports two hooks that
encapsulate the gate + cleanup, so sections stay declarative.

`useScrollReveal<T>(options)` returns a `Ref` for the container:

| Option | Default | Meaning |
| --- | --- | --- |
| `childSelector` | — | CSS selector; animate children with stagger instead of the container |
| `start` | `'top 80%'` | ScrollTrigger start position |
| `duration` | `0.8` | Seconds |
| `stagger` | `0.1` | Seconds between children |
| `y` / `x` | `40` / `0` | Offset to animate from |
| `scale` | `1` | Initial scale |
| `ease` | `'power2.out'` | Ease string |
| `delay` | `0` | Seconds before start |
| `scrub` | `false` | Tie progress to scroll instead of triggering |
| `once` | `true` | Play once vs. every pass |

The hook registers `ScrollTrigger`, kills its tween and owned triggers on
unmount, and skips animation when `prefersReducedMotion()`:

```ts
gsap.registerPlugin(ScrollTrigger);

export function useScrollReveal<T extends HTMLElement = HTMLDivElement>(options = {}) {
  // ...defaults resolved above
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const targets = childSelector ? el.querySelectorAll(childSelector) : el;
    if (prefersReducedMotion()) {
      gsap.set(targets, { opacity: 1, x: 0, y: 0, scale: 1 });
      return;
    }
    const tween = gsap.fromTo(targets,
      { opacity: 0, y, x, scale },
      { opacity: 1, y: 0, x: 0, scale: 1, duration, ease, delay,
        stagger: childSelector ? stagger : 0,
        scrollTrigger: { trigger: el, start, scrub, once } });
    return () => { tween.kill(); /* kill owned ScrollTriggers */ };
  }, [/* all options */]);
  return ref;
}
```

`useParallax<T>(speed = -10)` returns a `Ref` for one element; it animates
`yPercent` with `scrub: true` between `'top bottom'` and `'bottom top'`, and
returns early (no tween) under reduced motion.

## Micro-interactions (framer-motion)

Use `motion` + `AnimatePresence` for enter/exit of overlays, toasts, and layout
indicators — keep them short and subtle. Example from
`apps/stuff/elite-coffee/src/components/Toast.tsx`:

```tsx
<motion.div
  initial={{ opacity: 0, x: 14, scale: 0.96 }}
  animate={{ opacity: 1, x: 0, scale: 1 }}
  exit={{ opacity: 0, x: 10, scale: 0.96 }}
  transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
/>
```

Shared-element highlight with `layoutId` (see
`apps/stuff/elite-coffee/src/components/CategoryFilter.tsx`):

```tsx
<motion.span layoutId="active-category" transition={{ type: 'spring', stiffness: 300, damping: 30 }} />
```

Guidelines: 150–300 ms for UI feedback, spring for layout, `whileInView` +
`viewport={{ once: true }}` for one-shot reveals; never block interaction.

## Do / Don't

| Do | Don't |
| --- | --- |
| Gate JS animation with `prefersReducedMotion()` | Animate with no reduced-motion fallback |
| Keep the global reduced-motion CSS block | Rely on JS alone for the opt-out |
| Use GSAP `useGSAP` with a `scope`; clean up tweens | Leak timelines/ScrollTriggers across route changes |
| Keep `once: true` for reveals unless a scrub is intentional | Re-trigger repeatedly for no reason |
| Animate `transform`/`opacity` only | Animate layout properties that reflow |
| Stay on GSAP + framer-motion | Add extra animation libraries (lottie, anime.js, AOS…) |
| Provide hover/active/focus feedback on every interactive control | Rely on motion alone to convey state |
