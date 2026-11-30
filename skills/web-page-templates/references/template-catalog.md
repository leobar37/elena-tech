# Template catalog

Three reference families cover every public page we build. Pick exactly one,
then follow the family's composition rules. **Reuse the architecture, never the
identity** — branding, business data, copy, and secrets are per-project.

> Internal dashboards, admin panels, forms, and data tables are **out of scope**.
> Use the `elena-frontend` skill. This skill is only for public-facing pages.

## Decision tree

```text
Is it a public-facing page?
├── No  → elena-frontend (internal React app) · avileo-catalog (private catalog admin)
└── Yes → Who owns the visual identity?
    ├── Platform-generated, one build serving many businesses
    │    → A. apps/avileo/site-template  (runtime config, capabilities)
    ├── A single brand with a designed look and hand-authored sections
    │    → B. apps/stuff/elite-coffee    (typed config.ts, GSAP, shadcn)
    └── A review prototype / editorial exploration, not the production path
         → C. external Deex Store repo   (plain CSS tokens, phased plan)
```

## Choose

| Job | Family | Canonical path | Why |
| --- | --- | --- | --- |
| Avileo site generated for one business, `storefront` or `generic` | A | `apps/avileo/site-template` | One portable build; runtime config decides capabilities |
| Conversion-focused brand landing with custom motion/art direction | B | `apps/stuff/elite-coffee` | Typed content, shadcn/Radix, GSAP ScrollTrigger |
| Internal dashboard, form, table | — | `elena-frontend` | Not a public page |
| Private catalog/inventory management | — | `avileo-catalog` | Admin credential boundary |
| Editorial prototype for a design review | C | external Deex Store repo | Layered logic + phased plan with human gates |

## Family A — Avileo generated site

- **When**: a business gets an Avileo-hosted site from a generated build. The
  same `dist/` serves local, preview, and production by swapping
  `__avileo/config.json` — no rebuild.
- **Stack**: Vite 7 + React 19 + Tailwind v4 `@theme` oklch tokens +
  `@tarileo/avileo-sdk`; no SSR server, no wrangler worker.
- **Compose**: shell `src/app/experience-shell.tsx` + `src/components/layout.tsx`;
  sections in `src/features/**` (`catalog-section.tsx`, `cart-section.tsx`,
  `contact-section.tsx`, `session-section.tsx`); entry picks
  `app/storefront-template.tsx` or `app/generic-template.tsx` from `config.template`.
- **Reuse**: `src/runtime/config.ts` loader + `SiteConfigProvider`; capability
  gating in `src/runtime/capabilities.ts`; `useBranding()` fallback pattern in
  `src/features/business/branding.ts`; the `@theme` token block in
  `src/styles/index.css`; the dev runtime-config plugin in `vite.config.ts`.
- **Restyle**: the warm-terracotta brand tokens and `--font-sans` are defaults,
  not a brand. Swap them first.
- **Never copy**: the dev-only key `avileo_pk_dev_local_only`, `businessName`
  "Negocio de prueba", or any generated business copy.

Composition rules: `apps/avileo/spec/layout-and-branding.md` and
`apps/avileo/spec/responsive-contextual-flows.md`.

## Family B — Custom brand storefront / landing

- **When**: one brand needs a designed storefront or landing with bespoke
  sections, motion, and shadcn/Radix components.
- **Stack**: TanStack Start SSR + React 19 + Vite 7 + Tailwind v4 bridged to a
  v3 config (`@config "../tailwind.config.cjs"`); fonts via `@fontsource/*`;
  assets in R2; deploy on Cloudflare Workers.
- **Compose**: pure section functions in `src/pages/Home.tsx`
  (`HeroSection`, `OriginSection`, …); typed content in `src/config.ts`
  (`siteConfig`, `menuLinks`, `paymentMethods`, `socialLinks`); motion via
  `src/hooks/useScrollReveal.ts` (`useScrollReveal`, `useParallax`) gated by
  `src/utils/motion.ts:prefersReducedMotion()`.
- **Reuse**: the `src/config.ts` shape; the section-function pattern; the motion
  hooks; `src/lib/assets.ts` (`assetUrl()`) + `assets-r2.manifest.json` + the
  `elena stuff assets push` workflow; the fontource imports in `app/client.tsx`;
  the `stuff.config.json` / `wrangler.jsonc` deploy shape.
- **Never copy**: Café Élite's palette (green `#2C5F4F`, gold `#C4A96B`, cream
  `#F5F0E8`, rose `#C4959A`, charcoal `#1A1A1A`), product catalogue, page copy
  (`defaultSiteTexts`), payment methods (Yape/QR + phone), social links,
  `customDomain`, `dopplerProject`, or any client key.

> **Stale spec warning**: `apps/stuff/elite-coffee/info.md` (the "Shibumi
> Template" spec) advertises **DM Serif Display / Libre Franklin** and a brown
> `#8b6d4b`. It is outdated. The live build uses **Cormorant Garamond / Inter**
> and the palette above. Read `README.md`, `tailwind.config.cjs`, and
> `src/index.css` instead of `info.md`.

## Family C — External editorial prototype

- **When**: a review prototype or editorial exploration, never the production
  path. It lives outside this monorepo (`deex-store`), so it is a *pattern
  reference*, not a path to clone.
- **Stack**: TanStack Start + plain CSS design tokens (`--deex-*` in
  `src/styles.css`), no Tailwind.
- **Reuse**: the layering — pure logic in `src/lib/*-core.ts` (`cart-core.ts`,
  `checkout-core.ts`), integration in `src/lib/*`, UI in `src/features/**`,
  thin file-based `src/routes/**`; the fail-closed real mode (no mock fallback)
  with explicit `VITE_DEEX_DEMO`; the phased plan with human gates.
- **Never copy**: the `--deex-*` palette or Arial font stack; the
  declared-but-unused `--radius` token; the hardcoded focus color `#b64217`;
  loose neutral hexes (`#eee`, `#fafafa`).
