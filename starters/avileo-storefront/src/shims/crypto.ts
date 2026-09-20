/**
 * El release publicado del SDK (`@tarileo/avileo-sdk@0.3.0` desde npm)
 * empaqueta `nanoid` con semántica de Node: importa `webcrypto` desde el
 * módulo `crypto` y usa `Buffer.allocUnsafe`. En el navegador ambos se
 * resuelven con la Web Crypto API y un `Uint8Array`.
 *
 * Vite redirige aquí el specifier `crypto` (alias en `vite.config.ts`); en
 * SSR/Node el alias es inocuo porque `globalThis.crypto` también existe.
 */

/** Pool de bytes compatible con lo que el nanoid empaquetado usa de Buffer. */
interface MinimalBuffer {
  allocUnsafe(size: number): Uint8Array;
}

export const webcrypto: Crypto = globalThis.crypto;

const scope = globalThis as typeof globalThis & { Buffer?: MinimalBuffer };
if (!scope.Buffer) {
  scope.Buffer = {
    allocUnsafe(size: number) {
      return new Uint8Array(size);
    },
  };
}
