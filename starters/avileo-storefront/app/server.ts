import { createStartHandler, defaultStreamHandler } from '@tanstack/react-start/server';

/**
 * Server entry del storefront (TanStack Start, SSR por streaming).
 *
 * Este servidor solo sirve la web (SSR + assets). El catálogo, el carrito,
 * el checkout y el asistente viven en el backend de Avileo y se consumen
 * desde el navegador vía `@tarileo/avileo-sdk` con la Client Key pública
 * configurada en el entorno.
 */

const startHandler = createStartHandler({
  handler: defaultStreamHandler,
});

export default {
  async fetch(request: Request): Promise<Response> {
    return startHandler(request);
  },
};
