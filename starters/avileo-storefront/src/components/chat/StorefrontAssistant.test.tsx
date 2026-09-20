// @vitest-environment jsdom
import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

const mocks = vi.hoisted(() => ({
  host: vi.fn(),
  cart: {
    addItemById: vi.fn(),
    updateQuantity: vi.fn(),
    removeItem: vi.fn(),
    clearCart: vi.fn(),
    openCart: vi.fn(),
    snapshot: null,
  },
}));

vi.mock('@tarileo/avileo-sdk/react', () => ({
  StorefrontAssistantHost: (props: unknown) => {
    mocks.host(props);
    return null;
  },
}));

vi.mock('../../context/CartContext', () => ({
  useCart: () => mocks.cart,
}));

import {
  createStorefrontPurchaseAdapter,
  STOREFRONT_ASSISTANT_PROPS,
  STOREFRONT_CHAT_THEME,
  STOREFRONT_TOOL_OPTIONS,
  StorefrontAssistant,
} from './StorefrontAssistant';
import { siteConfig } from '../../lib/site-config';

describe('StorefrontAssistant', () => {
  it('adapta las acciones de compra genéricas al CartContext compartido', async () => {
    const cart = {
      addItemById: vi.fn().mockResolvedValue(undefined),
      updateQuantity: vi.fn().mockResolvedValue(undefined),
      removeItem: vi.fn().mockResolvedValue(undefined),
      clearCart: vi.fn(),
      openCart: vi.fn(),
    };
    const adapter = createStorefrontPurchaseAdapter(cart);

    await adapter.addItem({ productId: 'product-1', variantId: 'variant-1', quantity: 2 });
    await adapter.updateItem({ itemId: 'sale-item-1', quantity: 3 });
    await adapter.removeItem({ itemId: 'sale-item-1' });
    adapter.clear();
    adapter.openCart();

    expect(cart.addItemById).toHaveBeenCalledWith('product-1', 'variant-1', 2);
    expect(cart.updateQuantity).toHaveBeenCalledWith('sale-item-1', 3);
    expect(cart.removeItem).toHaveBeenCalledWith('sale-item-1');
    expect(cart.clearCart).toHaveBeenCalledOnce();
    expect(cart.openCart).toHaveBeenCalledOnce();
  });

  it('pasa la identidad neutral del site-config y las opciones de moneda al host genérico', () => {
    render(<StorefrontAssistant />);

    const props = mocks.host.mock.calls.at(-1)?.[0] as {
      assistantProps: typeof STOREFRONT_ASSISTANT_PROPS;
      toolOptions: typeof STOREFRONT_TOOL_OPTIONS;
      purchaseAdapter: unknown;
      cartSnapshot: unknown;
    };
    expect(props.assistantProps).toBe(STOREFRONT_ASSISTANT_PROPS);
    expect(props.assistantProps).toMatchObject({
      title: `Asistente de ${siteConfig.name}`,
      launcherLabel: `Abrir chat de ${siteConfig.name}`,
      queueFollowUps: true,
      theme: STOREFRONT_CHAT_THEME,
    });
    expect(props.assistantProps.responseStatusMessages).toEqual([
      'Revisando el catálogo...',
      'Preparando tu recomendación...',
      'Buscando lo mejor para ti...',
    ]);
    expect(props.toolOptions).toBe(STOREFRONT_TOOL_OPTIONS);
    expect(props.toolOptions).toMatchObject({
      locale: siteConfig.locale,
      currencyCode: siteConfig.currencyCode,
    });
    expect(props.purchaseAdapter).toBeDefined();
  });
});
