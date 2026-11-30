# Page composition

How a page splits into **shell → page → sections**. Applies to every public page on both template families.

## The contract

| Layer | Owns | Never does |
| --- | --- | --- |
| **Shell** | Header / Nav / Footer / Cart, skip-link, `<main>` landmark | Decides a per-page container width |
| **Page** (thin orchestrator) | Section order, data wiring (loader / hook) | Renders chrome, hardcodes copy |
| **Section** (pure function) | One semantic block, token-only styling | Fetches data, holds global state, renders nav |

Rules: sections are **pure functions of props** and **null-safe** — empty config
returns `null`, not an empty shell. Page files hold almost no JSX beyond the
section list. Start from [`templates/section.tsx`](../templates/section.tsx).

## Pattern A — config-driven landing (`apps/stuff/elite-coffee`)

The route is thin; the page orchestrates; content lives in typed `src/config.ts`.

`app/routes/_public/index.tsx` — route only wires `head()` + loader + component:

```tsx
export const Route = createFileRoute('/_public/')({
  component: Home,
  head: () => ({ meta: [/* title, description, og:*, twitter:card */] }),
  loader: async ({ context }) => await prefetchCatalog(context.queryClient),
});
```

`src/pages/Home.tsx` — the page is a section list, nothing else:

```tsx
export default function Home() {
  const text = useMemo<SiteTextGetter>(() => (key) => defaultSiteTexts[key], []);
  return (
    <div className="bg-cream">
      <HeroSection text={text} />
      <OriginSection text={text} />
      <PurposeSection text={text} />
      <VarietiesSection text={text} />
      <ProcessSection text={text} />
      <CoffeeSection text={text} />
      <GiftSection text={text} />
      <ContactSection text={text} />
    </div>
  );
}
```

Sections are `function HeroSection({ text }: { text: SiteTextGetter })` — props
in, markup out, no fetching. The **shell** is `app/routes/_public.tsx`
(`PublicLayout` → `<Navbar />`, `<CartSidebar />`, `<main><Outlet /></main>`,
`<Footer />`, `<ToastContainer />`); `src/components/Layout.tsx` is the client twin.

### Starter `config.ts` shape

Copy [`templates/config.site.ts`](../templates/config.site.ts) to `src/config.ts`:
all copy, links, and public business data live here, never in JSX.

| Export | Type | Purpose |
| --- | --- | --- |
| `siteConfig` | `{ title; description; language; whatsappNumber }` | identity + SEO + `lang` |
| `menuLinks` | `Array<{ label; kind: 'anchor' \| 'route'; href }>` | nav; union type-checks `href` |
| `paymentMethods` | `Array<{ id; name; type; accountNumber; qrUrl? }>` | public payment info only |
| `socialLinks` | `Array<{ icon; label; href }>` | footer icons |

`elite-coffee` also keeps static contact data in `siteSettings`. The
`kind: 'anchor' | 'route'` union keeps a nav typo a compile error.

## Pattern B — capability-driven shell/sections (`apps/avileo/site-template`)

One relocatable build; the runtime config (`__avileo/config.json`) picks the template and grants capabilities.

- `src/app/site-root.tsx` selects by `config.template` (`storefront` | `generic`),
  **never** by `businessMode`.
- `src/app/experience-shell.tsx` — `ExperienceShell`: `PageShell` +
  `SiteHeader` + `SectionNav` + optional footer. This is the shared shell.
- `src/app/storefront-template.tsx` and `src/app/generic-template.tsx` — the page
  orchestrators; they build the section list, then render the active one:

```tsx
const nav: SectionNavItem[] = [];
if (hasCatalog) nav.push({ id: 'catalog', label: 'Productos' });
if (canOrder) nav.push({ id: 'cart', label: 'Carrito' });
nav.push({ id: 'contact', label: 'Contacto' });
const [active, select] = useActiveSection(nav.map((i) => i.id));
{active === 'catalog' ? <CatalogSection mode="browse" handoff={contactInfo} /> : null}
```

- Sections in `src/features/**` (`catalog-section.tsx`, `cart-section.tsx`,
  `contact-section.tsx`, `session-section.tsx`) are pure, nullable props in /
  markup out.
- `src/runtime/capabilities.ts` is the single gate: `useCapability('ordering')`,
  `useSection('cart')`, `RequireCapability`. A section renders only when every
  required capability is granted — revocation hides the UI on next load, no
  rebuild. Branding: `src/features/business/branding.ts` (`useBranding()`), with
  the config name as an offline-safe fallback.

## Required states: Loading / Error / Empty

Every data surface must render all three. Reuse `src/components/states.tsx`
(`LoadingState`, `ErrorState`, `EmptyState`, `Skeleton`, `OfflineState`) — no
per-section spinners. From `src/features/catalog/catalog-section.tsx`:

```tsx
if (isLoading) return <CatalogSkeleton />;
if (isError || !data)
  return <ErrorState title="No pudimos cargar el catálogo"
    description="Ocurrió un problema al obtener los productos."
    onRetry={() => void refetch()} />;
```

Full-page config load uses `src/components/site-config-loading.tsx` /
`site-config-error.tsx`.

## Fail-closed real mode, explicit demo

Real mode must **never** silently fall back to mocks or demo data. `site-template`
loads config through `src/runtime/config.ts`:

```ts
export type SiteConfigResult =
  | { ok: true; config: SiteRuntimeConfig }
  | { ok: false; reason: 'unreachable' | 'invalid' };
```

`loadSiteRuntimeConfig` never throws and never surfaces raw errors — it returns a
coarse reason and the page renders `SiteConfigError`. `elite-coffee` fails closed
too: `AVILEO_CLIENT_KEY = import.meta.env.VITE_AVILEO_CLIENT_KEY ?? ''` (an empty
key breaks the SDK instead of faking data) and `resolveAvileoApiUrl` never
silently points a remote preview at production. A demo mode, if any, is an
**explicit flag** (the external Deex Store prototype uses `VITE_DEEX_DEMO`), never a fallback path.

## Responsive containers

From `apps/avileo/spec/layout-and-branding.md`, applied to page surfaces:

| Surface | Container |
| --- | --- |
| Operational lists / tables / config indexes | `mx-auto flex w-full max-w-6xl` |
| Detail pages, inline forms, loading/empty/not-found/edit of one entity | `mx-auto w-full max-w-3xl` (or `2xl`/`xl` for mostly-text) |
| Shell `<main>` | No global `max-width`; the page decides locally |
| Mobile | `w-full` + local `max-w-*`; never compress the viewport |

Keep `overflow-auto` on table surfaces; justify `max-w-7xl` for >6 columns. Flows
opened from a parent task follow `apps/avileo/spec/responsive-contextual-flows.md`:
fullscreen route on mobile, side drawer on desktop, one shared state + URL.
