---
name: web-page-templates
description: >
  Build public marketing sites, landings, brand pages, and Avileo storefronts
  from the standard Elena/Avileo templates while keeping one consistent visual
  and engineering standard (stack, design tokens, section composition, motion,
  assets, accessibility, SEO, and quality gates). Use when creating or changing
  a public website, landing page, or storefront, or when choosing between the
  `site-template`, `elite-coffee`, and Deex Store references. Not for internal
  dashboards (use `elena-frontend`). Keywords: web, website, landing, page, site,
  storefront, tienda web, catálogo web, plantilla, template, sections, hero,
  design tokens, Tailwind, TanStack Start, Cloudflare, R2 assets, brand site.
license: MIT
metadata:
  version: '0.1.0'
---

# Web page templates

The single standard for every public web page we build. Read this before
scaffolding a site, a landing, or a storefront. Pick a template family, then
follow the referenced rules instead of inventing a new stack or visual language.

This skill is about **public-facing pages**. For internal React apps
(dashboards, forms, data tables, Eden Treaty clients) use `elena-frontend`. For
private catalog administration use `avileo-catalog`. For the public SDK
credential model see `avileo-storefront`.

## Pick a template family

| Family | Canonical path | Use it for |
| --- | --- | --- |
| **A. Avileo generated site** | `apps/avileo/site-template` | One build that serves any business: runtime config, capability-driven sections, `storefront` or `generic`. The default for generated sites. |
| **B. Custom brand storefront / landing** | `apps/stuff/elite-coffee` | A designed brand experience: typed `config.ts`, hand-authored sections, GSAP/framer motion, shadcn components. |
| **C. Editorial prototype** | external Deex Store repo | A review prototype with plain CSS tokens, layered logic, fail-closed real mode, and a phased plan with human gates. |

Details, decision tree, and per-family reuse boundaries:
[template catalog](references/template-catalog.md).

## The standard (non-negotiable)

1. **Stack**: Vite 7 + React 19 + TypeScript + TanStack Start/Router + Tailwind
   CSS v4 + `@tarileo/avileo-sdk` + Cloudflare Workers + Bun. See
   [stack and scaffold](references/stack-and-scaffold.md).
2. **Tokens first.** Never hardcode color, font, or radius in a component. One
   token block (`@theme` on v4, or `:root` vars bridged via `@config`) re-themes
   the whole site. See [design tokens](references/design-tokens.md).
3. **Self-hosted fonts** via `@fontsource/*`. Serif for headings, sans for body.
   No Google Fonts CDN.
4. **Sections are pure, null-safe functions.** The page is a thin orchestrator;
   the shell owns Header / Nav / Footer / Cart. See
   [page composition](references/page-composition.md).
5. **Content lives in typed config**, not in JSX. `config.ts` (family B) or
   runtime config (family A); never scatter copy through components.
6. **Motion is always gated** by `prefersReducedMotion()`. Reuse `useScrollReveal`
   / `useParallax`; do not add another animation library. See
   [motion and interaction](references/motion-and-interaction.md).
7. **States are mandatory**: Loading, Error, Empty. Real mode is fail-closed —
   it must never silently fall back to demo data or mocks; demo mode is explicit.
8. **Accessibility**: skip-link, visible `:focus-visible`, tap targets >= 44px,
   semantic headings, reduced-motion CSS.
9. **SEO**: route `head()` with title/description/OG/twitter, `lang`,
   theme-color, plus `robots.txt` and a sitemap.
10. **Assets live in R2** via `assetUrl()` + `assets-r2.manifest.json`; webp with
    desktop/mobile crops; never commit images. See
    [assets, SEO, a11y](references/assets-seo-a11y.md).
11. **Secrets**: only the publishable `avileo_pk_` Client Key reaches the browser,
    through env or runtime config. Never ship `avileo_sk_`, `sak_`, or an API
    origin inside the build.

## Workflow

1. Choose a family with the table above and
   [template-catalog.md](references/template-catalog.md).
2. Scaffold and wire config: [stack-and-scaffold.md](references/stack-and-scaffold.md).
3. Define tokens and typography before writing sections:
   [design-tokens.md](references/design-tokens.md).
4. Compose the shell and sections, including states:
   [page-composition.md](references/page-composition.md).
5. Add motion, then assets/SEO/a11y:
   [motion-and-interaction.md](references/motion-and-interaction.md),
   [assets-seo-a11y.md](references/assets-seo-a11y.md).
6. Run the gates and preview before reporting done:
   [quality-gates.md](references/quality-gates.md).
7. Close with [checklists/new-site.md](checklists/new-site.md).

## Starters

Copy a template instead of hand-scaffolding:

- `templates/config.site.ts` — typed site config starter.
- `templates/section.tsx` — null-safe section skeleton.
- `templates/theme.css` — Tailwind v4 `@theme` token block.
- `templates/tailwind.config.cjs` — v3-style bridge config.

For a lean public Avileo storefront, the official starter is
`starters/avileo-storefront` (documented in the public repo README).

## Anti-patterns

- Hardcoding colors, fonts, or radii — or declaring tokens that nothing uses.
- Committing images or shipping an API URL / secret in `dist/`.
- Animating without a reduced-motion fallback.
- Real mode that quietly shows demo data when config is missing.
- Copying branding, business data, copy, or secrets from a template — reuse the
  architecture, never the identity.
- Trusting `apps/stuff/elite-coffee/info.md`: it is a **stale** spec (old fonts
  and palette). Use `README.md`, `tailwind.config.cjs`, and `src/index.css`.
- Sharing `localhost`/`127.0.0.1` preview links; preview over Tailscale instead.

## Related

- `avileo-storefront` — SDK, Client Keys, TanStack Start contract.
- `avileo-catalog` — private catalog data and Client Key provisioning.
- `elena-frontend` — internal React app conventions (not public pages).
- `apps/avileo/spec/layout-and-branding.md`,
  `apps/avileo/spec/responsive-contextual-flows.md` — composition specs.
