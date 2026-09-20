/**
 * Identidad del sitio — AQUÍ personaliza el negocio su tienda.
 *
 * Este archivo es el primer lugar de personalización del starter: nombre,
 * frase, descripción y datos de contacto. Todo lo comercial (productos,
 * precios, stock, imágenes) vive en Avileo y no se toca aquí.
 */
export interface SiteConfig {
  /** Nombre del negocio (se muestra en navbar, hero, footer y metadatos). */
  name: string;
  /** Frase corta bajo el nombre (hero y metadatos). */
  tagline: string;
  /** Descripción para SEO/metas. */
  description: string;
  /**
   * Número de WhatsApp con código de país, solo dígitos (ej. `51987654321`).
   * Si se define, el checkout ofrece handoff por WhatsApp tras confirmar el
   * pedido. Si se omite, el pedido queda registrado solo en Avileo.
   */
  whatsapp?: string;
  /** Email de contacto público (opcional). */
  contactEmail?: string;
  /** Redes sociales públicas (URLs completas, opcionales). */
  social?: {
    instagram?: string;
    facebook?: string;
  };
  /** Locale para formatear precios en el asistente y las tarjetas. */
  locale?: string;
  /** Moneda del catálogo (la mantiene el negocio en Avileo). */
  currencyCode?: string;
}

export const siteConfig: SiteConfig = {
  name: 'Tu Negocio',
  tagline: 'Tu tienda en línea, lista para vender',
  description:
    'Pide fácil desde el catálogo en línea de Tu Negocio: productos, carrito y confirmación de pedido en un solo lugar.',
  // whatsapp: '51987654321',
  // contactEmail: 'hola@tunegocio.com',
  // social: {
  //   instagram: 'https://instagram.com/tunegocio',
  //   facebook: 'https://facebook.com/tunegocio',
  // },
  locale: 'es-PE',
  currencyCode: 'PEN',
};
