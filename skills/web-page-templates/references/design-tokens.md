# Design tokens

Tokens-first: every color, font, radius, shadow, and spacing value lives in one
token layer. Components consume tokens through Tailwind utilities or CSS vars —
**never** a hardcoded `#hex`, `rgb()`, `px` radius, or font family. One edit to
the token block must re-theme the whole site.

| Belongs in tokens | Never in components |
| --- | --- |
| Brand / surface / ink colors | `bg-[#2C5F4F]`, `text-[#1A1A1A]` |
| Font families | `style={{ fontFamily: 'Georgia' }}` |
| Radii, shadows | `rounded-[7px]`, inline `boxShadow` |
| Focus ring color | hardcoded `outline-color` |

Two valid strategies: Tailwind v4 `@theme` (preferred for new builds) or a v4
`@config` bridge to a v3-style `tailwind.config.cjs`.

## Strategy A — Tailwind v4 `@theme` with oklch

`apps/avileo/site-template/src/styles/index.css`. `@tailwindcss/vite` v4 reads
the `@theme` block and generates utilities (`bg-surface`, `text-ink`,
`rounded-card`) directly from these vars.

```css
@import 'tailwindcss';

@theme {
  --font-sans: ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif;

  /* Tinted neutrals — never pure black / pure white. */
  --color-surface: oklch(0.98 0.006 80);
  --color-surface-raised: oklch(0.995 0.004 85);
  --color-surface-muted: oklch(0.95 0.008 78);
  --color-ink: oklch(0.28 0.02 60);
  --color-ink-soft: oklch(0.52 0.02 62);
  --color-line: oklch(0.9 0.01 78);

  /* Brand — warm terracotta. Swap these first. */
  --color-brand: oklch(0.58 0.14 42);
  --color-brand-strong: oklch(0.5 0.15 40);
  --color-brand-ink: oklch(0.98 0.01 60);
  --color-brand-soft: oklch(0.93 0.04 50);

  --radius-card: 1rem;
  --radius-control: 0.7rem;
}
```

Base styles reference the vars, not literals:

```css
body {
  background-color: var(--color-surface);
  color: var(--color-ink);
  font-family: var(--font-sans);
}
:where(a, button, input, select, textarea, [tabindex]):focus-visible {
  outline: 2px solid var(--color-brand);
  outline-offset: 2px;
}
```

Keep `--color-brand-ink` for text on brand fills and a `*-soft` tint for
surfaces; status tokens (`--color-positive`, `--color-danger`) follow the same
pattern.

## Strategy B — v4 bridge to a v3 config + HSL vars

`apps/stuff/elite-coffee/src/index.css` line 1 bridges Tailwind v4 to a legacy
config, then defines shadcn-style HSL channel vars:

```css
@config "../tailwind.config.cjs";
@import 'tailwindcss';

@layer base {
  :root {
    --background: 0 0% 100%;
    --foreground: 0 0% 10%;
    --primary: 156 36% 28%;
    --border: 30 6% 90%;
    --ring: 156 36% 28%;
    --radius: 0px;
    --font-serif: 'Cormorant Garamond', serif;
    --font-sans: 'Inter', sans-serif;
  }
  .dark { --background: 0 0% 6%; --primary: 156 36% 35%; }
}
```

`tailwind.config.cjs` maps HSL vars to utilities and adds brand colors and font
families. Brand hexes live **only** here, never in components:

```js
colors: {
  primary: { DEFAULT: "hsl(var(--primary))", foreground: "hsl(var(--primary-foreground))" },
  "primary-green": "#2C5F4F", "rose-accent": "#C4959A", "gold": "#C4A96B",
  "cream": "#F5F0E8", "charcoal": "#1A1A1A",
},
fontFamily: { serif: ['Cormorant Garamond', 'serif'], sans: ['Inter', 'sans-serif'] },
borderRadius: { lg: "var(--radius)", md: "calc(var(--radius) - 2px)", pill: "9999px" },
```

CSS vars + `hsl(var(--x))` scale with `<alpha-value>`; hex values do not. Prefer
vars for anything that needs opacity modifiers.

## Self-hosted fonts

Never link Google Fonts. Install `@fontsource/*` and import explicit weights
once, at the client entry. `apps/stuff/elite-coffee/app/client.tsx`:

```ts
import '@fontsource/cormorant-garamond/300.css';
import '@fontsource/cormorant-garamond/400.css';
import '@fontsource/cormorant-garamond/500.css';
import '@fontsource/cormorant-garamond/600.css';
import '@fontsource/cormorant-garamond/700.css';
import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
```

Pair one serif for display headings with one sans for body/UI. Expose them as
`--font-serif` / `--font-sans` (Strategy B) or `--font-sans` (Strategy A).

## Typography, radii, spacing

| Concern | Rule | Reference |
| --- | --- | --- |
| Body | `line-height: 1.7`, sans, antialiased | `apps/stuff/elite-coffee/src/index.css` |
| Headings | serif, weight 400, `line-height: 1.2` | `apps/stuff/elite-coffee/src/index.css` |
| Display scale | `clamp()` classes, no fixed px | `.events-hero-title` in `src/index.css` |
| Radii | named tokens (`--radius-card`), never per-component px | `apps/avileo/site-template/src/styles/index.css` |
| Shadows | tokenized (`--shadow-card`, `shadow-card`) | both references |

```css
.events-hero-title { font-size: clamp(3.4rem, 8vw, 5.375rem); line-height: 0.95; }
.events-section-title { font-size: clamp(2.4rem, 5vw, 3rem); line-height: 1.05; }
```

## Anti-patterns (observed)

| Anti-pattern | Why it hurts | Fix |
| --- | --- | --- |
| Declared-but-unused token (`--radius` set but never consumed) | Drifts from reality; readers trust a lie | Delete it or wire it into the config |
| Hardcoded focus color (`#b64217` in CSS) | Breaks when brand changes; fails contrast audits | `outline: 2px solid var(--color-brand)` |
| Loose neutral hexes (`#eee`, `#fafafa`) sprinkled inline | No single re-theme point; inconsistent greys | Add `surface`/`line`/`ink` tokens |
| Hex colors in JSX/Tailwind arbitrary values | Defeats tokens-first | Use the token utility |
