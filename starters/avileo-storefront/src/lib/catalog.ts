import type {
  PublicCatalogData,
  PublicCatalogProduct,
  PublicCatalogTag,
  PublicCatalogVariant,
} from '@tarileo/avileo-sdk';
import type { Product } from '../types';
import { resolveAssetUrl } from './avileo';

/**
 * Derivación estructural del catálogo público de Avileo al `Product` del
 * storefront. TODO viene del contrato del SDK (`description`, `tags`,
 * `variants`): no existe copy local indexado por nombre de producto.
 *
 * El mismo contrato público alimenta las tarjetas genéricas del asistente.
 */

function toNumber(value: string | null | undefined): number {
  const parsed = Number.parseFloat(value ?? '');
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Variante por defecto: la de menor `sortOrder` (criterio del catálogo). */
export function defaultVariant(product: PublicCatalogProduct): PublicCatalogVariant | null {
  return [...product.variants].sort((a, b) => a.sortOrder - b.sortOrder)[0] ?? null;
}

/**
 * Color de texto legible sobre un fondo `#RRGGBB` (luminancia relativa
 * WCAG). Ante un color inválido devuelve blanco.
 */
export function readableTextColor(background: string): '#1a1a1a' | '#ffffff' {
  const hex = background.trim().replace(/^#/, '');
  if (!/^[0-9a-fA-F]{6}$/.test(hex)) return '#ffffff';
  const channel = (value: number) => {
    const c = value / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const luminance =
    0.2126 * channel(Number.parseInt(hex.slice(0, 2), 16)) +
    0.7152 * channel(Number.parseInt(hex.slice(2, 4), 16)) +
    0.0722 * channel(Number.parseInt(hex.slice(4, 6), 16));
  return luminance > 0.35 ? '#1a1a1a' : '#ffffff';
}

/**
 * Mapea un producto del catálogo público. Devuelve `null` cuando el producto
 * no tiene variantes (no es comprable: sin variante no hay precio ni cómo
 * agregarlo al carrito).
 */
export function toStoreProduct(
  product: PublicCatalogProduct,
  categoryNameById: Map<string, string>,
  assetBaseUrl?: string,
): Product | null {
  const variant = defaultVariant(product);
  if (!variant) return null;

  // Badge: el único tag con isBadge; presentación: nombre de la variante.
  const badge = product.tags.find((tag) => tag.isBadge);
  const stock = toNumber(variant.stockQuantity);

  return {
    id: product.id,
    variantId: variant.id,
    name: product.name,
    description: product.description ?? '',
    price: toNumber(variant.price),
    category:
      (product.categoryId ? categoryNameById.get(product.categoryId) : undefined) ?? 'Otros',
    presentation: variant.name,
    imageUrl: resolveAssetUrl(product.imageUrl, assetBaseUrl),
    badge: badge ? { name: badge.name, color: badge.color } : undefined,
    tags: product.tags,
    stock,
    sortOrder: variant.sortOrder,
  };
}

/**
 * Mapea la respuesta de `useCatalog`/`catalog.list` (o la salida de la server
 * tool `searchCatalog`, que trae el mismo par categories/products) a la lista
 * de productos del storefront, ordenada por `sortOrder` (criterio del seed).
 */
export function toStoreCatalog(
  data: Pick<PublicCatalogData, 'categories' | 'products'> | undefined,
  assetBaseUrl?: string,
): Product[] {
  if (!data) return [];
  const categoryNameById = new Map(data.categories.map((category) => [category.id, category.name]));
  return data.products
    .map((product) => toStoreProduct(product, categoryNameById, assetBaseUrl))
    .filter((product): product is Product => product !== null)
    .sort((a, b) => a.sortOrder - b.sortOrder);
}

/** Tags únicos por slug presentes en una lista de productos (para filtros). */
export function collectTags(products: Product[]): PublicCatalogTag[] {
  const bySlug = new Map<string, PublicCatalogTag>();
  for (const product of products) {
    for (const tag of product.tags) {
      if (!bySlug.has(tag.slug)) bySlug.set(tag.slug, tag);
    }
  }
  return [...bySlug.values()];
}
