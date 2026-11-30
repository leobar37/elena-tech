# Stack and scaffold

One fixed stack for every public page; add new dependencies deliberately and document why.

## Fixed stack

| Layer | Choice | Evidence (repo-relative) |
| --- | --- | --- |
| Runtime/PM | Bun (`bun.lock`, `bun run …`) | `apps/stuff/elite-coffee/bun.lock` |
| Framework | TanStack Start ~1.168 (`@tanstack/react-start`), TanStack Router | `apps/stuff/elite-coffee/package.json` |
| UI | React 19 (`^19.2.0`) | `apps/avileo/site-template/package.json` |
| Build | Vite 7 (`vite ^7.2.4`) | `apps/stuff/elite-coffee/package.json` |
| Language | TypeScript 5.9 (`~5.9.3`) | `apps/stuff/elite-coffee/package.json` |
| Styling | Tailwind CSS v4 (`4.3.2`) via `@tailwindcss/vite` | `apps/avileo/site-template/package.json` |
| Data | `@tarileo/avileo-sdk` (Client Key, browser-only) | `apps/stuff/elite-coffee/src/lib/avileo.ts` |
| Deploy | Cloudflare Workers, `wrangler` v4 | `apps/stuff/elite-coffee/wrangler.jsonc` |

## vite.config.ts

`vite.config.ts` is the single wiring point: plugins, aliases, dev server. It is
Node-loaded — never import runtime/browser modules here.

**Family B (SSR Worker)** — `apps/stuff/elite-coffee/vite.config.ts`:

```ts
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { tanstackStart } from '@tanstack/react-start/plugin/vite';
import { cloudflare } from '@cloudflare/vite-plugin';

export default defineConfig({
  plugins: [
    tailwindcss(),
    cloudflare({ viteEnvironment: { name: 'ssr' } }),
    tanstackStart({ srcDirectory: 'app', server: { entry: './app/server.ts' } }),
    react(),
  ],
  server: { port: 3010 },
  resolve: { alias: { '@': path.resolve(__dirname, './src') } },
});
```

**Family A (relocatable static)** — `apps/avileo/site-template/vite.config.ts`
uses `base: './'` plus a dev-only middleware that serves a local
`__avileo/config.json`, so one build renders in `vite dev`/`vite preview`
without a gateway. The real config is served at runtime in production.

## wrangler.jsonc

Only Family B deploys a Worker. Shape from
`apps/stuff/elite-coffee/wrangler.jsonc`:

```jsonc
{
  "$schema": "node_modules/wrangler/config-schema.json",
  "name": "elite-coffee",
  "compatibility_date": "2026-07-15",
  "compatibility_flags": ["nodejs_compat"],
  "main": "./app/server.ts",
  "assets": { "directory": "./public", "binding": "ASSETS" },
  "routes": [{ "pattern": "cafeeliteperu.com", "custom_domain": true }],
  "observability": { "enabled": true }
}
```

## stuff.config.json

Per-site deploy manifest consumed by the `elena stuff deploy` CLI. From
`apps/stuff/elite-coffee/stuff.config.json`:

```jsonc
{
  "id": "elite-coffee",
  "displayName": "Elite Coffee",
  "packageName": "@elena-tech/elite-coffee",
  "runtime": "tanstack-start",
  "devPort": 3010,
  "assets": { "keyPrefix": "stuff/elite-coffee" },
  "deploy": {
    "cloudflare": {
      "enabled": true, "wranglerConfig": "wrangler.jsonc",
      "dopplerProject": "elite-coffee", "dopplerConfig": "prd",
      "customDomain": "cafeeliteperu.com",
      "buildEnv": ["VITE_ASSETS_BASE_URL", "VITE_AVILEO_API_URL", "VITE_AVILEO_CLIENT_KEY"]
    }
  }
}
```

`buildEnv` is the contract: every public var the build needs must be listed, and
its value is injected from the Doppler project/config at deploy time.

## Environment variables

Only publishable values reach the browser bundle. Never a secret, never an
internal admin key.

| Variable | Scope | Purpose |
| --- | --- | --- |
| `VITE_AVILEO_API_URL` | public | Avileo API origin (per environment) |
| `VITE_AVILEO_CLIENT_KEY` | public | Publishable `avileo_pk_…` Client Key |
| `VITE_ASSETS_BASE_URL` | public | R2 public base for `assetUrl()` |
| `VITE_DEEX_DEMO` | public | Explicit demo flag (Family C pattern); real mode is fail-closed |

Never bundle `avileo_sk_` (Agent Key), `sak_` (System Admin), or any secret.
`.env.example` (see `apps/stuff/elite-coffee/.env.example`) documents vars;
`.env.local` is gitignored and never committed.

## Family A runtime config (`__avileo/config.json`)

Family A compiles **no** API origin or key. The Publication Gateway serves
`__avileo/config.json` next to the build; the app fetches it at boot
(`src/runtime/config.ts` → `SiteConfigProvider`), so one `dist/` works across
local, preview, and production by swapping that JSON. For local dev the
template's Vite plugin returns a `DEV_RUNTIME_CONFIG`
(`apps/avileo/site-template/vite.config.ts`) that never ships in `dist/`.

Fields (`SiteRuntimeConfig`): identity (`siteId`, `businessName`,
`businessMode`); connection (`apiBaseUrl`, `clientKey` = `avileo_pk_…`,
`basePath`); `template` (exactly `storefront` | `generic`, never derived from
`businessMode`); `capabilities` (`catalog`, `ordering`, `sessions`, `payments`);
`features` (static flags, currently `{ assistant: boolean }`); `preview`,
`generatedAt`.

For local dev the template's Vite plugin returns a `DEV_RUNTIME_CONFIG` from
`apps/avileo/site-template/vite.config.ts`; it never ships in `dist/`.

## Ports and Tailscale preview

Each site's dev port comes from `devPort` in `stuff.config.json` (e.g. `3010`
for elite-coffee, `5196` for `apps/stuff/website`) and must match
`server.port` in `vite.config.ts`. Bind to all interfaces so peers can reach it:

```ts
server: { host: '0.0.0.0', port: 5196, strictPort: true } // apps/stuff/website/vite.config.ts
```

Or pass it explicitly: `bun run dev -- --host 0.0.0.0 --port 3010`. Never share
`localhost`/`127.0.0.1` links; verify the bind with `ss -tlnp | grep <port>`,
then share the Tailscale URL (`http://<tailscale-ip>:<port>` from
`tailscale ip -4`).

## Scaffold order

Copy family A/B (or `starters/avileo-storefront`) and set stack versions,
`vite.config.ts` plugins/aliases, plus `stuff.config.json` (`id`,
`runtime: "tanstack-start"`, `devPort`, `deploy.cloudflare`) and `wrangler.jsonc`
(Family B). Then: tokens → [design-tokens.md](design-tokens.md); composition →
[page-composition.md](page-composition.md); gates → [quality-gates.md](quality-gates.md).
