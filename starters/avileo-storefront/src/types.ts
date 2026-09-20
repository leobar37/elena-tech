import type { PublicCatalogTag } from '@tarileo/avileo-sdk';

/** Badge visible del producto: el tag de catálogo marcado con `isBadge`. */
export interface ProductBadge {
  name: string;
  color: string;
}

/**
 * Producto del storefront, derivado del catálogo público de Avileo
 * (`useCatalog` → `toStoreCatalog`). Avileo es la fuente de verdad de TODO:
 * nombre, descripción, precio, stock, imagen, categoría, presentación y tags.
 */
export interface Product {
  /** Product id de Avileo (estable por producto). */
  id: string;
  /** Variante por defecto usada al agregar al carrito (menor sortOrder). */
  variantId: string;
  name: string;
  description: string;
  price: number;
  category: string;
  /** Presentación legible: nombre de la variante por defecto. */
  presentation: string;
  /** URL absoluta del asset en Avileo (`/assets/:id/render`). */
  imageUrl?: string;
  badge?: ProductBadge;
  tags: PublicCatalogTag[];
  stock: number;
  sortOrder: number;
}
