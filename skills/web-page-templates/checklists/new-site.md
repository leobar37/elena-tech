# New site checklist

Run top to bottom. Each box is verifiable; do not tick by intuition. Reference
files live under `skills/web-page-templates/`.

## 1. Choose a family

- [ ] Pick a family from `references/template-catalog.md`:
      **A** `apps/avileo/site-template` (generated, runtime config),
      **B** `apps/stuff/elite-coffee` (custom brand), or
      **C** external editorial prototype.
- [ ] Confirm scope is a **public** page (internal apps → `elena-frontend`).

## 2. Scaffold

- [ ] Copy the starter, don't hand-scaffold (`references/stack-and-scaffold.md`).
- [ ] Stack matches: Vite 7 + React 19 + TS + TanStack Start/Router +
      Tailwind v4 + `@tarileo/avileo-sdk` + Cloudflare Workers + Bun.
- [ ] `typecheck`, `test`, `build` scripts exist and run.

## 3. Tokens

- [ ] One token block: `@theme` (v4) or `:root` vars bridged by `@config` (v3).
      Start from `templates/theme.css`.
- [ ] surface / ink / line / brand / positive / danger + radius + shadow defined.
- [ ] No hardcoded color, font, or radius anywhere in components.
- [ ] No declared-but-unused tokens.

## 4. Config & sections

- [ ] Content typed in `config.ts` or runtime config (`templates/config.site.ts`);
      no copy hardcoded in JSX.
- [ ] Sections are pure, null-safe functions (`templates/section.tsx`) that
      return `null` on empty config.
- [ ] Page is a thin orchestrator; shell owns Header / Nav / Footer / Cart.
- [ ] Semantic heading order (`h1` → `h2` → `h3`), one `h1` per page.

## 5. States

- [ ] Loading, Error, and Empty states implemented and reachable.
- [ ] Real mode is **fail-closed**; demo mode is explicit (env flag), never a
      silent mock fallback.

## 6. Motion

- [ ] Animations gated by `prefersReducedMotion()` (`templates/theme.css` CSS
      fallback + `src/utils/motion.ts`).
- [ ] Reuse `useScrollReveal` / `useParallax`; no new animation library.

## 7. Accessibility

- [ ] Skip-link to main content.
- [ ] Visible `:focus-visible` on every interactive element.
- [ ] Tap targets ≥ 44px.
- [ ] Reduced-motion CSS block present.
- [ ] Images have `alt` (or `alt=""` + `aria-hidden` when decorative).

## 8. SEO

- [ ] Route `head()` sets title, description, OG, and twitter tags.
- [ ] `<html lang>` set; theme-color meta present.
- [ ] `robots.txt` and a sitemap emitted.

## 9. Assets

- [ ] Images live in R2, referenced via `assetUrl()` + `assets-r2.manifest.json`.
- [ ] webp with desktop/mobile crops; no committed images.
- [ ] Self-hosted fonts via `@fontsource/*` (no Google Fonts CDN).

## 10. Secrets

- [ ] Only the publishable `avileo_pk_` Client Key ships, via env/runtime config.
- [ ] No `avileo_sk_`, `sak_`, API origin, or dev host in `dist/`.

## 11. Gates

- [ ] `bun run typecheck`, `bun run test`, `bun run build` all exit 0.
- [ ] Dist secret scan passes (model: `tests/dist-secrets.test.ts`).
- [ ] Real-browser pass on the **production** preview.

## 12. Preview

- [ ] Bind `0.0.0.0`; verify with `ss -tlnp | grep <port>`.
- [ ] Share the Tailscale IP (`http://100.x.y.z:<port>/`) — never `localhost`.
