// @vitest-environment jsdom
/**
 * Test del flujo de compra del storefront contra el contrato del SDK de
 * Avileo (API mockeada): agregar al carrito crea el guest cart y POSTea el
 * ítem con la clientKey, y el checkout confirma la venta y vacía el carrito.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, waitFor } from '@testing-library/react';
import { QueryClient } from '@tanstack/react-query';
import { AvileoProvider } from '@tarileo/avileo-sdk/react';
import { CartProvider, useCart, type CartContextType, type CheckoutInput } from './CartContext';
import type { Product } from '../types';

const BASE_URL = 'https://api.test';
const CLIENT_KEY = 'avileo_pk_test_starter';

const CATALOG = {
  business: {
    name: 'Tienda de Prueba',
    phone: '51987654321',
    address: 'Lima, Perú',
    logoUrl: null,
    mode: 'tienda',
    capabilities: ['catalog', 'ordering'],
    defaultUnit: 'unidad',
    saleCalculatorTitle: 'Venta',
    serviceSessionCopy: { menuTitle: '', itemLabel: '', itemCodeLabel: '' },
    deliveryCopy: {
      menuTitle: '',
      itemSingular: '',
      containerLabel: '',
      actionLabel: '',
      actionAriaLabel: '',
      statusDelivered: '',
      statusMissed: '',
      statusRescheduled: '',
    },
  },
  categories: [{ id: 'cat-principal', name: 'Principal', color: '#2563EB' }],
  products: [
    {
      id: 'prod-1',
      name: 'Producto Destacado',
      type: null,
      unit: 'unidad',
      imageId: 'asset-1',
      imageUrl: '/assets/asset-1/render',
      categoryId: 'cat-principal',
      description: 'Producto neutral para el flujo de compra.',
      tags: [{ slug: 'destacado', name: 'Destacado', color: '#2563EB', isBadge: true }],
      variants: [
        {
          id: 'var-1',
          productId: 'prod-1',
          name: 'Paquete estándar',
          price: '50.00',
          unitQuantity: '1',
          stockQuantity: '100',
          sortOrder: 1,
        },
      ],
    },
  ],
};

const DEMO_PRODUCT: Product = {
  id: 'prod-1',
  variantId: 'var-1',
  name: 'Producto Destacado',
  description: 'Producto neutral para el flujo de compra.',
  price: 50,
  category: 'Principal',
  presentation: 'Paquete estándar',
  imageUrl: `${BASE_URL}/assets/asset-1/render`,
  badge: { name: 'Destacado', color: '#2563EB' },
  tags: [{ slug: 'destacado', name: 'Destacado', color: '#2563EB', isBadge: true }],
  stock: 100,
  sortOrder: 1,
};

function draftSale(items: unknown[] = [], version = 1) {
  return {
    id: 'sale-1',
    type: 'pre_order',
    saleDate: null,
    deliveryDate: null,
    orderDate: null,
    status: 'draft',
    saleType: 'pre_order',
    totalAmount: '0.00',
    version,
    allowCustomerEdit: true,
    currencyCode: 'PEN',
    tax: null,
    items,
  };
}

const SALE_ITEM = {
  id: 'item-1',
  productId: 'prod-1',
  variantId: 'var-1',
  productName: 'Producto Destacado',
  variantName: 'Paquete estándar',
  quantity: '2',
  orderedQuantity: '2',
  deliveredQuantity: null,
  unitPrice: '50.00',
  unitPriceQuoted: null,
  unitPriceFinal: null,
  subtotal: '100.00',
  taxableBase: null,
  taxRate: null,
  taxAmount: null,
};

interface RecordedRequest {
  method: string;
  url: string;
  clientKey: string | null;
  body: unknown;
}

/** Router fetch que cubre el contrato público del SDK usado por el flujo. */
function installFetchMock() {
  const requests: RecordedRequest[] = [];

  const fetchMock = vi.fn(async (input: unknown, init?: RequestInit) => {
    const url = String(input);
    const method = init?.method ?? 'GET';
    const headers = (init?.headers ?? {}) as Record<string, string>;
    const body = init?.body ? JSON.parse(String(init.body)) : undefined;
    requests.push({ method, url, clientKey: headers['x-avileo-client-key'] ?? null, body });

    const envelope = (data: unknown, status = 200) =>
      new Response(JSON.stringify({ success: true, data }), {
        status,
        headers: { 'Content-Type': 'application/json' },
      });

    if (method === 'GET' && url === `${BASE_URL}/api/v1/public/sdk/catalog`) {
      return envelope(CATALOG);
    }
    if (method === 'POST' && url === `${BASE_URL}/api/v1/public/sdk/carts`) {
      return envelope(
        {
          token: 'tok_1',
          expiresAt: new Date(Date.now() + 864e5).toISOString(),
          sale: draftSale(),
        },
        201,
      );
    }
    if (method === 'POST' && url === `${BASE_URL}/api/v1/public/sdk/carts/tok_1/items`) {
      return envelope(draftSale([SALE_ITEM], 2));
    }
    if (method === 'POST' && url === `${BASE_URL}/api/v1/public/sdk/carts/tok_1/checkout`) {
      return envelope({ message: 'Pedido confirmado', saleId: 'sale-1' });
    }
    throw new Error(`Unexpected fetch: ${method} ${url}`);
  });
  vi.stubGlobal('fetch', fetchMock);
  return requests;
}

function createMemoryStorage(): Storage {
  const store = new Map<string, string>();
  return {
    getItem: (k: string) => store.get(k) ?? null,
    setItem: (k: string, v: string) => {
      store.set(k, v);
    },
    removeItem: (k: string) => {
      store.delete(k);
    },
    clear: () => store.clear(),
    key: (i: number) => [...store.keys()][i] ?? null,
    get length() {
      return store.size;
    },
  } as Storage;
}

function renderCart() {
  const probe: { cart?: CartContextType } = {};
  function Probe() {
    probe.cart = useCart() as CartContextType;
    return null;
  }
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  render(
    <AvileoProvider baseUrl={BASE_URL} clientKey={CLIENT_KEY} queryClient={queryClient}>
      <CartProvider>
        <Probe />
      </CartProvider>
    </AvileoProvider>,
  );
  return probe;
}

beforeEach(() => {
  const memory = createMemoryStorage();
  Object.defineProperty(window, 'localStorage', { value: memory, configurable: true });
  Object.defineProperty(globalThis, 'localStorage', { value: memory, configurable: true });
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('flujo de compra contra el contrato del SDK (API mockeada)', () => {
  it('agregar por IDs crea el guest cart con la clientKey y POSTea el ítem con baseVersion', async () => {
    const requests = installFetchMock();
    const probe = renderCart();

    await waitFor(() => expect(probe.cart).toBeDefined());

    await act(async () => {
      await probe.cart!.addItemById('prod-1', 'var-1', 2);
    });

    const createCart = requests.find((r) => r.method === 'POST' && r.url.endsWith('/sdk/carts'));
    expect(createCart).toBeDefined();
    expect(createCart?.clientKey).toBe(CLIENT_KEY);

    const addItem = requests.find(
      (r) => r.method === 'POST' && r.url.endsWith('/carts/tok_1/items'),
    );
    expect(addItem).toBeDefined();
    expect(addItem?.clientKey).toBe(CLIENT_KEY);
    expect(addItem?.body).toMatchObject({
      productId: 'prod-1',
      variantId: 'var-1',
      quantity: 2,
      baseVersion: 1,
    });

    // El carrito expone el ítem mapeado a la forma que la UI consume.
    expect(probe.cart!.items).toHaveLength(1);
    expect(probe.cart!.items[0]).toMatchObject({
      id: 'item-1',
      name: 'Producto Destacado',
      price: 50,
      quantity: 2,
      presentation: 'Paquete estándar',
    });
    expect(probe.cart!.subtotal).toBe(100);
    expect(probe.cart!.totalItems).toBe(2);
  });

  it('el checkout confirma la venta (nombre/teléfono + dirección plegada en notes) y vacía el carrito', async () => {
    const requests = installFetchMock();
    const probe = renderCart();

    await waitFor(() => expect(probe.cart).toBeDefined());
    await act(async () => {
      await probe.cart!.addItem(DEMO_PRODUCT, 2);
    });
    expect(probe.cart!.items).toHaveLength(1);

    const input: CheckoutInput = {
      name: 'Cliente de Prueba',
      phone: '987654321',
      address: 'Av. Sin Nombre 123',
      notes: 'Entregar por la mañana',
    };
    await act(async () => {
      await probe.cart!.checkout(input);
    });

    const checkout = requests.find(
      (r) => r.method === 'POST' && r.url.endsWith('/carts/tok_1/checkout'),
    );
    expect(checkout).toBeDefined();
    expect(checkout?.clientKey).toBe(CLIENT_KEY);
    expect(checkout?.body).toMatchObject({
      baseVersion: 2,
      customerName: 'Cliente de Prueba',
      customerPhone: '987654321',
      notes: 'Av. Sin Nombre 123 — Entregar por la mañana',
    });

    // Tras confirmar, el carrito mutable queda vacío.
    await waitFor(() => expect(probe.cart!.items).toHaveLength(0));
    expect(
      JSON.parse(window.localStorage.getItem(`avileo:cart:v2:${CLIENT_KEY.slice(0, 24)}`) ?? '{}'),
    ).toEqual({ orderToken: 'tok_1' });
  });

  it('rechaza el checkout sin carrito activo y no llama a la API', async () => {
    const requests = installFetchMock();
    const probe = renderCart();

    await waitFor(() => expect(probe.cart).toBeDefined());

    await expect(probe.cart!.checkout({ name: 'X', phone: '1' })).rejects.toThrow();
    expect(requests.some((r) => r.url.includes('/checkout'))).toBe(false);
  });
});
