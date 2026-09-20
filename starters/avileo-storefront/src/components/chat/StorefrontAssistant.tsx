import {
  StorefrontAssistantHost,
  type StorefrontPurchaseAdapter,
  type AvileoAssistantProps,
} from '@tarileo/avileo-sdk/react';
import { useMemo } from 'react';
import { useCart, type CartContextType } from '../../context/CartContext';
import { siteConfig } from '../../lib/site-config';

/**
 * Tema del chat en canales HSL (contrato del host del SDK). Neutro y
 * alineado con los tokens de src/styles/theme.css.
 */
export const STOREFRONT_CHAT_THEME = {
  primary: '221 83% 41%',
  primaryForeground: '0 0% 100%',
  background: '0 0% 100%',
  card: '210 40% 97%',
  cardForeground: '222 47% 15%',
  border: '214 32% 88%',
  foreground: '222 47% 15%',
  muted: '210 40% 94%',
  mutedForeground: '215 16% 46%',
  radius: '12px',
} as const;

export const STOREFRONT_ASSISTANT_PROPS: AvileoAssistantProps = {
  title: `Asistente de ${siteConfig.name}`,
  launcherLabel: `Abrir chat de ${siteConfig.name}`,
  welcomeMessage: `¡Hola! Soy el asistente de ${siteConfig.name}. ¿Te ayudo a encontrar un producto?`,
  placeholder: 'Pregunta por nuestros productos...',
  responseStatusMessages: [
    'Revisando el catálogo...',
    'Preparando tu recomendación...',
    'Buscando lo mejor para ti...',
  ],
  queueFollowUps: true,
  theme: STOREFRONT_CHAT_THEME,
};

export const STOREFRONT_TOOL_OPTIONS = {
  locale: siteConfig.locale ?? 'es-PE',
  currencyCode: siteConfig.currencyCode ?? 'PEN',
} as const;

type PurchaseCart = Pick<
  CartContextType,
  'addItemById' | 'updateQuantity' | 'removeItem' | 'clearCart' | 'openCart'
>;

/** Adapta las mutaciones del host genérico al único CartContext del storefront. */
export function createStorefrontPurchaseAdapter(cart: PurchaseCart): StorefrontPurchaseAdapter {
  return {
    addItem: ({ productId, variantId, quantity }) =>
      cart.addItemById(productId, variantId, quantity),
    updateItem: ({ itemId, quantity }) => cart.updateQuantity(itemId, quantity),
    removeItem: ({ itemId }) => cart.removeItem(itemId),
    clear: () => cart.clearCart(),
    openCart: () => cart.openCart(),
  };
}

/** Asistente genérico de Avileo con la identidad y el carrito del storefront. */
export function StorefrontAssistant() {
  const cart = useCart();
  const purchaseAdapter = useMemo(() => createStorefrontPurchaseAdapter(cart), [cart]);

  return (
    <StorefrontAssistantHost
      assistantProps={STOREFRONT_ASSISTANT_PROPS}
      purchaseAdapter={purchaseAdapter}
      cartSnapshot={cart.snapshot}
      toolOptions={STOREFRONT_TOOL_OPTIONS}
    />
  );
}
