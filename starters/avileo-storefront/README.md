# avileo-storefront-starter

Starter público de tienda web para negocios de **Avileo**. Es el punto de
partida para construir la web de un negocio: catálogo, fichas de producto,
carrito de invitado, checkout y asistente conversacional opcional, todo
conectado al backend de Avileo mediante el SDK público
`@tarileo/avileo-sdk` (versión fijada `0.3.0` desde npm).

Stack: React 19 + TanStack Start/Router/Query + Tailwind CSS 4 + Vitest.
Sin librerías de animación ni UI pesadas: fácil de leer, modificar y desplegar.

## Qué incluye

- **Home** (`/`) — hero con la identidad del negocio y productos destacados.
- **Catálogo** (`/catalogo`) — filtros por categoría y tag, y orden por
  precio/nombre.
- **Ficha de producto** (`/producto/$id`) — detalle, cantidad y relacionados.
- **Checkout** (`/checkout`) — confirmación del pedido (pre_order) en Avileo y
  handoff opcional a WhatsApp si el negocio configura su número.
- **Carrito lateral** respaldado por el carrito de invitado de Avileo
  (control de versiones contra la API pública).
- **Asistente conversacional** opcional (flotante) que consulta el catálogo y
  puede agregar/quitar productos del mismo carrito. Activo por defecto; se
  apaga con una variable de entorno.

El negocio, sus productos, precios, stock, imágenes, categorías y tags viven
en Avileo: este starter no duplica datos comerciales.

## Prerrequisitos

- [Bun](https://bun.sh) (o Node 20+ con npm) y Git.
- Un negocio dado de alta en Avileo con catálogo cargado (ver
  [skill `avileo-catalog`](https://github.com/leobar37/elena-tech/tree/main/skills/avileo-catalog)).
- Una **Client Key pública** (`avileo_pk_...`) del negocio. La crea un agente
  con credencial de catálogo y la aprueba un humano en Avileo (paso a paso
  abajo). Es una llave *publicable*: va en el bundle del navegador y solo
  permite leer catálogo, usar el carrito de invitado y el asistente.

## Onboarding paso a paso

### 1. Instalar la skill de catálogo en tu agente

El agente de IA que te acompaña necesita la skill `avileo-catalog` para
conectar con el negocio y crear la Client Key:

```sh
npx skills add leobar37/elena-tech --skill avileo-catalog
```

### 2. Conectar el agente al negocio

```sh
npx --yes @tarileo/avileo-catalog-cli@0.3.3 auth login --base-url <origin> --json
```

Abre el link de verificación que devuelve el comando, inicia sesión en Avileo
y elige modo **Lectura y mutación** (necesario para proponer la creación de la
Client Key).

### 3. Crear la Client Key y aprobarla

El agente propone la operación (esto aún no crea nada):

```sh
npx --yes @tarileo/avileo-catalog-cli@0.3.3 catalog-key create --name "Web del negocio" --json
```

Del JSON de respuesta, el agente extrae el `approvalUrl` y el id de la
operación. **Un humano aprueba esa operación exacta** abriendo el
`approvalUrl` en Avileo. Después de la aprobación, se aplica:

```sh
npx --yes @tarileo/avileo-catalog-cli@0.3.3 operation apply "$APPROVAL_ID" --json
```

Solo la respuesta exitosa del `operation apply` devuelve la nueva
`avileo_pk_...` (una sola vez). Guárdala: es la credencial pública del
storefront.

### 4. Clonar este starter

```sh
git clone https://github.com/leobar37/elena-tech.git
cp -r elena-tech/starters/avileo-storefront mi-negocio-web
cd mi-negocio-web
rm -rf .git 2>/dev/null || true   # iniciar tu propio historial
git init
```

(O copia solo la carpeta `starters/avileo-storefront` a donde vayas a
desarrollar.)

### 5. Configurar el entorno

```sh
cp .env.example .env
```

Edita `.env`:

```env
VITE_AVILEO_API_URL=https://<tu-api-de-avileo>
VITE_AVILEO_CLIENT_KEY=avileo_pk_...   # la key aprobada en el paso 3
```

### 6. Personalizar la identidad del negocio

Abre `src/lib/site-config.ts`: nombre, frase, descripción, WhatsApp opcional,
email y redes. Es el único lugar donde vive la identidad del sitio; todo lo
comercial viene de Avileo.

### 7. Levantar en desarrollo

```sh
bun install
bun run dev
```

Abre la URL que imprime Vite (por defecto `http://localhost:5173`). Verifica:

- La home muestra los productos destacados del catálogo.
- Agregar al carrito, editar cantidades y confirmar un pedido en `/checkout`.
- El asistente flotante responde y puede manipular el mismo carrito.

### 8. Desplegar

El deploy **es propiedad del integrador**: este starter no incluye
configuración de hosting ni credenciales de despliegue.

Ejemplo con Cloudflare Workers (referencia; adapta a tu proveedor):

1. `bunx wrangler login`.
2. Añade `@cloudflare/vite-plugin` y `wrangler` como devDependencies y un
   `wrangler.jsonc` con `main = "./.vite/build/server.js"` y
   `assets = { directory = "./.vite/build/client" }`, siguiendo la guía de
   [TanStack Start en Cloudflare](https://tanstack.com/start/latest/docs/framework/react/hosting).
3. Configura `VITE_AVILEO_API_URL` y `VITE_AVILEO_CLIENT_KEY` como variables
   de build en tu pipeline (Workers Builds o el CI que prefieras).
4. `bun run build && bunx wrangler deploy`.

Otros destinos (Node, Vercel, Netlify...) siguen el mismo principio: build de
TanStack Start + las dos variables públicas en el entorno de build.

## Personalización

| Qué | Dónde |
| --- | --- |
| Nombre, frase, contacto, redes, locale/moneda | `src/lib/site-config.ts` |
| Paleta, radios y tipografía (tokens) | `src/styles/theme.css` |
| Estructura de páginas | `src/pages/*` |
| Navbar / Footer / Carrito / Tarjeta de producto | `src/components/*` |
| Rutas y metadatos SEO | `app/routes/*` |
| Asistente (copy y tema del chat) | `src/components/chat/StorefrontAssistant.tsx` |

Los tokens de `theme.css` (`--color-brand`, `--color-ink`, `--color-surface`,
`--color-line`, radios y `--font-sans`) alimentan las clases Tailwind
(`bg-brand`, `text-ink`, `border-line`, `rounded-tile`, ...): cambiar un token
recolorea toda la tienda sin tocar componentes.

## Apagar el asistente

El asistente está **activo por defecto**. Para apagarlo, define en tu `.env`
(o en las variables de build):

```env
VITE_AVILEO_ASSISTANT=false
```

Cualquier otro valor (o no definirlo) lo mantiene activo. Al apagarlo, el
catálogo, carrito y checkout siguen funcionando igual.

## Comandos

```sh
bun install        # instalar dependencias (usa el registry de npm)
bun run dev        # servidor de desarrollo
bun run build      # build de producción
bun run preview    # previsualizar el build
bun run test       # tests (Vitest) — sin llamadas a APIs reales
bun run typecheck  # TypeScript sin emitir
```

## Límites de seguridad

- Las únicas variables de entorno son las dos públicas de conexión
  (`VITE_AVILEO_API_URL` y `VITE_AVILEO_CLIENT_KEY`) y el toggle opcional del
  asistente. Nunca pongas una `avileo_sk_` (Agent Key) ni claves de sistema en
  este proyecto: no se necesitan y quedan expuestas en el navegador.
- La Client Key puede revocarse desde Avileo si se filtra: el catálogo y el
  asistente dejan de funcionar, pero no hay acceso a datos privados.

## Licencia

MIT.
