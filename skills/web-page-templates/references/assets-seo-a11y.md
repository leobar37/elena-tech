# Assets, SEO, accessibility

## Assets live in R2 — never commit images

Images are **not** versioned in git and do **not** ship in the deploy bundle. They
live in the org public bucket `elena-tech-public` under a per-site prefix and are
referenced through `assetUrl()`.

| Concern | Convention | Reference |
| --- | --- | --- |
| Bucket | `elena-tech-public` | `apps/stuff/elite-coffee/assets-r2.manifest.json` |
| `keyPrefix` | `stuff/<site>` → `stuff/elite-coffee` | `stuff.config.json` → `assets.keyPrefix`; `src/lib/assets.ts` |
| Base URL | build-time `VITE_ASSETS_BASE_URL` (Doppler `elite-coffee/prd`); default `https://media.theelena.me` | `src/lib/assets.ts` |
| Manifest | `assets-r2.manifest.json` — `path`, `key`, `bytes`, `sha256`, `contentType` | committed (versioned truth) |
| Publish | `bun run elena stuff assets push elite-coffee --prune` | `apps/stuff/elite-coffee/README.md` |

`apps/stuff/elite-coffee/src/lib/assets.ts` — the whole helper:

```ts
export const DEFAULT_ASSETS_BASE_URL = 'https://media.theelena.me';
export const ASSETS_KEY_PREFIX = 'stuff/elite-coffee'; // keyPrefix convention

export function assetKey(path: string): string {
  return `${ASSETS_KEY_PREFIX}${path.startsWith('/') ? path : `/${path}`}`;
}

export function assetUrl(path: string): string {
  const base = resolveAssetsBaseUrl(import.meta.env.VITE_ASSETS_BASE_URL);
  return `${base}/${assetKey(path)}`;
}
```

`stuff.config.json` declares the prefix and injects the base at deploy time
(`buildEnv`); `wrangler.jsonc` only serves the Worker + static `public/`:

```jsonc
// stuff.config.json
"assets": { "keyPrefix": "stuff/elite-coffee" },
"deploy": { "cloudflare": { "buildEnv": ["VITE_ASSETS_BASE_URL", "VITE_AVILEO_API_URL", "VITE_AVILEO_CLIENT_KEY"] } }
```

Manifest entry (from `assets-r2.manifest.json`):

```json
{ "path": "/images/events/real/brew-workshop-lounge.webp",
  "key": "stuff/elite-coffee/images/events/real/brew-workshop-lounge.webp",
  "bytes": 177272, "sha256": "034d…", "contentType": "image/webp" }
```

Rules:

- Ship **webp** (plus a jpg/png fallback where needed) and keep **desktop/mobile
  crops** as separate manifest entries — the manifest pairs `.jpg` + `.webp`.
- `public/images/` is **git-ignored**; only `assets-r2.manifest.json` is committed.
- Avileo-managed product assets (`/assets/:id/render`) are API-relative, not
  storefront-relative — absolutize them in `src/lib/avileo.ts` (`resolveAssetUrl`).
- After changing images, push and re-read the manifest; never invent a key.

## SEO

Route-level `head()` carries title/description/OG/twitter.
`apps/stuff/elite-coffee/app/routes/_public/index.tsx`:

```tsx
export const Route = createFileRoute('/_public/')({
  component: Home,
  head: () => ({
    meta: [
      { title: 'Café Élite | Café de Especialidad Peruano' },
      { name: 'description', content: '…' },
      { property: 'og:title', content: 'Café Élite | Café de Especialidad Peruano' },
      { property: 'og:description', content: '…' },
      { property: 'og:type', content: 'website' },
      { property: 'og:url', content: 'https://cafeeliteperu.com/' },
      { property: 'og:image', content: assetUrl('/images/hero-coffee-beans.jpeg') },
      { name: 'twitter:card', content: 'summary_large_image' },
    ],
  }),
  loader: async ({ context }) => { await prefetchCatalog(context.queryClient); },
});
```

The root route owns document-level tags and `lang`
(`app/routes/__root.tsx`):

```tsx
head: () => ({ meta: [
  { charSet: 'utf-8' },
  { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
  { name: 'theme-color', content: '#2C5F4F' }, // matches the live brand green
]})
// <html lang="es"> … <HeadContent />
```

Required per page: `title`, `description`, `og:title`, `og:description`,
`og:type`, `og:url`, `og:image`, `twitter:card`; per site: `lang`, `viewport`,
`theme-color`. Plus static files:

- `apps/stuff/elite-coffee/public/robots.txt` — `User-agent: *`, `Allow: /`,
  `Disallow: /admin/`, `Sitemap: https://cafeeliteperu.com/sitemap.xml`.
- `apps/stuff/elite-coffee/public/sitemap.xml` — one `<url><loc>` per public route.

## Accessibility minimums

- **Skip-link** — `src/components/layout.tsx` renders `SkipLink` (`href="#main"`,
  `sr-only … focus:not-sr-only`) and `PageShell` owns the target:

  ```tsx
  <SkipLink />
  <main id="main" className="flex-1 focus:outline-none" tabIndex={-1}>…</main>
  ```

- **`:focus-visible`** — one visible ring for every interactive element, from
  `src/styles/index.css`:

  ```css
  :where(a, button, input, select, textarea, [tabindex]):focus-visible {
    outline: 2px solid var(--color-brand);
    outline-offset: 2px;
    border-radius: 4px;
  }
  ```

- **Tap targets >= 44px** — e.g. the storefront cart button uses `size-11`
  (2.75rem = 44px) in `src/app/storefront-template.tsx`; keep controls at least
  that large.
- **Semantic headings** — `SiteHeader` renders `<h1>`; sections use `<h2>`/`<h3>`
  in order (see `src/components/layout.tsx`).
- **Reduced motion** — ship the CSS fallback (in `src/styles/index.css`) *and*
  gate JS animation on `prefersReducedMotion()` (see
  [motion and interaction](motion-and-interaction.md)):

  ```css
  @media (prefers-reduced-motion: reduce) {
    *, *::before, *::after {
      animation-duration: 0.01ms !important;
      animation-iteration-count: 1 !important;
      transition-duration: 0.01ms !important;
    }
  }
  ```
