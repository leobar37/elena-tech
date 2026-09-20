import { describe, expect, it } from 'vitest';
import type { PublicCatalogProduct } from '@tarileo/avileo-sdk';
import { collectTags, defaultVariant, toStoreProduct } from './catalog';
import { AVILEO_API_URL } from './avileo';

function product(): PublicCatalogProduct {
  return {
    id: 'product-1',
    name: 'Producto Destacado',
    type: null,
    unit: 'unidad',
    imageId: null,
    imageUrl: '/assets/producto-1/render',
    categoryId: 'category-1',
    description: 'Descripción neutral del producto.',
    tags: [{ slug: 'destacado', name: 'Destacado', color: '#1D4ED8', isBadge: true }],
    variants: [
      {
        id: 'variant-secondary',
        productId: 'product-1',
        name: 'Paquete grande',
        price: '80.00',
        unitQuantity: '2',
        stockQuantity: '20',
        sortOrder: 2,
      },
      {
        id: 'variant-default',
        productId: 'product-1',
        name: 'Paquete estándar',
        price: '50.00',
        unitQuantity: '1',
        stockQuantity: '3',
        sortOrder: 1,
      },
    ],
  };
}

describe('toStoreProduct', () => {
  it('deriva los campos comerciales de la variante pública por defecto', () => {
    const result = toStoreProduct(product(), new Map([['category-1', 'Principal']]));

    expect(result).toMatchObject({
      id: 'product-1',
      variantId: 'variant-default',
      name: 'Producto Destacado',
      description: 'Descripción neutral del producto.',
      category: 'Principal',
      presentation: 'Paquete estándar',
      price: 50,
      stock: 3,
      badge: { name: 'Destacado', color: '#1D4ED8' },
    });
    expect(result?.imageUrl).toBe(`${AVILEO_API_URL}/assets/producto-1/render`);
  });

  it('resuelve assets relativos contra la URL del provider activa', () => {
    const result = toStoreProduct(
      product(),
      new Map([['category-1', 'Principal']]),
      'http://100.123.96.35:5201/',
    );

    expect(result?.imageUrl).toBe('http://100.123.96.35:5201/assets/producto-1/render');
  });
});

describe('defaultVariant', () => {
  it('elige la variante de menor sortOrder', () => {
    expect(defaultVariant(product())?.id).toBe('variant-default');
  });

  it('devuelve null cuando el producto no tiene variantes', () => {
    const empty = { ...product(), variants: [] };
    expect(defaultVariant(empty)).toBeNull();
    expect(toStoreProduct(empty, new Map())).toBeNull();
  });
});

describe('collectTags', () => {
  it('deduplica tags por slug a partir de los productos mapeados', () => {
    const mapped = toStoreCatalogFixture();
    const tags = collectTags(mapped);
    expect(tags).toHaveLength(2);
    expect(tags.map((tag) => tag.slug)).toEqual(['destacado', 'nuevo']);
  });
});

function toStoreCatalogFixture() {
  const data = {
    categories: [{ id: 'category-1', name: 'Principal', color: '#1D4ED8' }],
    products: [product(), product2()],
  };
  const categoryNameById = new Map(data.categories.map((category) => [category.id, category.name]));
  return data.products
    .map((item) => toStoreProduct(item, categoryNameById))
    .filter((item): NonNullable<typeof item> => item !== null);
}

function product2(): PublicCatalogProduct {
  return {
    ...product(),
    id: 'product-2',
    name: 'Producto Nuevo',
    imageUrl: null,
    tags: [
      { slug: 'nuevo', name: 'Nuevo', color: '#059669', isBadge: false },
      { slug: 'destacado', name: 'Destacado', color: '#1D4ED8', isBadge: true },
    ],
  };
}
