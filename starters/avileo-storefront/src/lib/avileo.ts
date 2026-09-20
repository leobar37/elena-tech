import { createAvileo } from '@tarileo/avileo-sdk';

/**
 * Conexión del storefront con Avileo.
 *
 * Ambos valores llegan por env de Vite (`.env` en dev, variables del build en
 * producción) — NUNCA se hardcodea una clientKey real en el repo:
 * - `VITE_AVILEO_API_URL`: origen de la API pública de Avileo.
 * - `VITE_AVILEO_CLIENT_KEY`: Client Key pública (`avileo_pk_...`) del negocio.
 *   Es una llave publicable (solo lectura de catálogo + carrito de invitado +
 *   asistente); revocarla tumba catálogo y asistente.
 * - `VITE_AVILEO_ASSISTANT`: ponla en `false` para apagar el asistente.
 */
const DEFAULT_DEV_API_URL = 'http://localhost:5201';
const DEFAULT_PRODUCTION_API_URL = 'https://avileo.theelena.me';

/**
 * Never silently send a local Vite preview to the production API. A remote
 * preview must set `VITE_AVILEO_API_URL` explicitly to its backend.
 */
export function resolveAvileoApiUrl(configuredUrl: string | undefined, isDev: boolean): string {
  const apiUrl = configuredUrl ?? (isDev ? DEFAULT_DEV_API_URL : DEFAULT_PRODUCTION_API_URL);
  return apiUrl.replace(/\/+$/, '');
}

/**
 * El asistente está activo por defecto; solo `VITE_AVILEO_ASSISTANT=false`
 * lo apaga (cualquier otro valor — incluido no configurarlo — lo deja ON).
 */
export function resolveAssistantEnabled(flag: string | undefined): boolean {
  return flag !== 'false';
}

export const AVILEO_API_URL = resolveAvileoApiUrl(
  import.meta.env.VITE_AVILEO_API_URL,
  import.meta.env.DEV,
);

export const AVILEO_CLIENT_KEY = import.meta.env.VITE_AVILEO_CLIENT_KEY ?? '';

export const ASSISTANT_ENABLED = resolveAssistantEnabled(import.meta.env.VITE_AVILEO_ASSISTANT);

/**
 * Cliente standalone para loaders de rutas (SSR prefetch) y helpers fuera de
 * React. Dentro del árbol React se usa `<AvileoProvider>` con los mismos
 * valores, así ambos comparten contrato.
 */
export const avileo = createAvileo({
  baseUrl: AVILEO_API_URL,
  clientKey: AVILEO_CLIENT_KEY,
});

/**
 * Root SDK configuration shared by the storefront provider and tests.
 *
 * Presence is deliberately enabled at the root: the SDK manages its own
 * best-effort heartbeat and the assistant provider supplies its lifecycle
 * status without coupling the catalog, cart, or chat runtimes to it.
 */
export const storefrontSdkProviderConfig = {
  baseUrl: AVILEO_API_URL,
  clientKey: AVILEO_CLIENT_KEY,
  presence: true,
  features: { assistant: ASSISTANT_ENABLED },
} as const;

/**
 * Las URLs de assets que sirve Avileo (`/assets/:id/render`) son relativas al
 * origen de la API, no del storefront: se absolutizan aquí.
 */
export function resolveAssetUrl(
  url: string | null | undefined,
  baseUrl = AVILEO_API_URL,
): string | undefined {
  if (!url) return undefined;
  if (/^https?:\/\//.test(url)) return url;
  const normalizedBaseUrl = baseUrl.replace(/\/+$/, '');
  return `${normalizedBaseUrl}${url.startsWith('/') ? '' : '/'}${url}`;
}
