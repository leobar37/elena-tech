import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { type PublicSaleData } from '@tarileo/avileo-sdk';
import { useCatalog, useCart as useAvileoCart, useCheckout } from '@tarileo/avileo-sdk/react';
import {
  buildWhatsAppMessage as buildWhatsAppMessageUtil,
  type WhatsAppCustomerDetails,
} from '../utils/whatsapp';
import { toStoreCatalog } from '../lib/catalog';
import { siteConfig } from '../lib/site-config';
import type { Product } from '../types';

export interface CartItem {
  /** Sale item id de Avileo (estable mientras el ítem exista en el carrito). */
  id: string;
  name: string;
  price: number;
  quantity: number;
  image: string;
  /** Presentación legible derivada de la variante (nombre de variante). */
  presentation: string;
}

export interface CheckoutInput {
  name: string;
  phone: string;
  address?: string;
  notes?: string;
}

export interface CartContextType {
  items: CartItem[];
  /** Carrito crudo del SDK; fuente viva para las tarjetas del asistente. */
  snapshot: PublicSaleData | null;
  isOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  toggleCart: () => void;
  /** Agrega una variante al carrito de invitado compartido de Avileo. */
  addItemById: (productId: string, variantId: string, quantity?: number) => Promise<PublicSaleData>;
  /** Agrega un producto del catálogo. Rechaza si Avileo rechaza la escritura. */
  addItem: (product: Product, quantity?: number) => Promise<PublicSaleData>;
  removeItem: (id: string) => Promise<PublicSaleData>;
  updateQuantity: (id: string, quantity: number) => Promise<PublicSaleData>;
  clearCart: () => null;
  /**
   * Confirma el carrito en Avileo (pre_order) y vacía el carrito local.
   * Rechaza si Avileo rechaza la confirmación.
   */
  checkout: (input: CheckoutInput) => Promise<void>;
  isCheckingOut: boolean;
  /** Datos de entrega confirmados desde el chat (persisten en localStorage). */
  customer: WhatsAppCustomerDetails | null;
  setCustomer: (customer: WhatsAppCustomerDetails | null) => void;
  totalItems: number;
  subtotal: number;
  /**
   * Mensaje de WhatsApp (ya codificado para URL) con el carrito actual, o
   * `null` si el negocio no configuró `siteConfig.whatsapp`.
   */
  buildWhatsAppMessage: () => string | null;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CUSTOMER_STORAGE_KEY = 'avileo-starter-customer';

function readStoredCustomer(): WhatsAppCustomerDetails | null {
  if (typeof localStorage === 'undefined') return null;
  try {
    const raw = localStorage.getItem(CUSTOMER_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as WhatsAppCustomerDetails) : null;
  } catch {
    return null;
  }
}

function toNumber(value: string | null | undefined): number {
  const parsed = Number.parseFloat(value ?? '');
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Carrito del storefront respaldado por el carrito de invitado de Avileo
 * (`useCart` del SDK: token persistido en localStorage, escrituras con
 * control de versión contra la API pública). Expone la forma que consumen
 * la UI y el adaptador de compras del asistente.
 */
export function CartProvider({ children }: { children: ReactNode }) {
  const avileoCart = useAvileoCart();
  const checkoutMutation = useCheckout(avileoCart.cartInstance, avileoCart.clear);
  const { data: catalogData } = useCatalog();

  const [isOpen, setIsOpen] = useState(false);
  const [customer, setCustomerState] = useState<WhatsAppCustomerDetails | null>(readStoredCustomer);

  useEffect(() => {
    if (typeof localStorage === 'undefined') return;
    if (customer) {
      localStorage.setItem(CUSTOMER_STORAGE_KEY, JSON.stringify(customer));
    } else {
      localStorage.removeItem(CUSTOMER_STORAGE_KEY);
    }
  }, [customer]);

  // Imagen/presentación no viajan en los ítems del carrito de Avileo: se
  // enriquecen desde el catálogo (misma fuente que las páginas).
  const productById = useMemo(() => {
    const products = toStoreCatalog(catalogData);
    return new Map(products.map((product) => [product.id, product] as const));
  }, [catalogData]);

  const items = useMemo<CartItem[]>(() => {
    return (avileoCart.cart?.items ?? []).map((item) => {
      const catalogProduct = productById.get(item.productId);
      const quantity = toNumber(item.quantity);
      const unitPrice =
        toNumber(item.unitPriceFinal) ||
        toNumber(item.unitPrice) ||
        toNumber(item.unitPriceQuoted) ||
        (quantity > 0 ? toNumber(item.subtotal) / quantity : 0);
      return {
        id: item.id,
        name: item.productName,
        price: unitPrice,
        quantity,
        image: catalogProduct?.imageUrl ?? '',
        presentation: catalogProduct?.presentation ?? '',
      };
    });
  }, [avileoCart.cart, productById]);

  const openCart = useCallback(() => setIsOpen(true), []);
  const closeCart = useCallback(() => setIsOpen(false), []);
  const toggleCart = useCallback(() => setIsOpen((prev) => !prev), []);

  const addItemById = useCallback(
    async (productId: string, variantId: string, quantity: number = 1) => {
      return avileoCart.addItem({ productId, variantId, quantity });
    },
    [avileoCart],
  );

  const addItem = useCallback(
    async (product: Product, quantity: number = 1) => {
      return addItemById(product.id, product.variantId, quantity);
    },
    [addItemById],
  );

  const removeItem = useCallback(
    async (id: string) => {
      return avileoCart.removeItem(id);
    },
    [avileoCart],
  );

  const updateQuantity = useCallback(
    async (id: string, quantity: number) => {
      if (quantity <= 0) {
        return avileoCart.removeItem(id);
      }
      return avileoCart.updateItem(id, { quantity });
    },
    [avileoCart],
  );

  const clearCart = useCallback(() => {
    // Anula el borrador en Avileo (además de soltar el token local) para que
    // "vaciar" no deje una venta draft huérfana. Best-effort: el token local
    // se suelta igual.
    const cart = avileoCart.cartInstance;
    if (cart) void cart.cancel().catch(() => undefined);
    avileoCart.clear();
    return null;
  }, [avileoCart]);

  const checkout = useCallback(
    async (input: CheckoutInput) => {
      // El contrato público de confirmación no tiene campo de dirección: se
      // pliega en `notes` junto a las notas del cliente.
      const notes = [input.address?.trim(), input.notes?.trim()].filter(Boolean).join(' — ');
      await checkoutMutation.mutateAsync({
        customerName: input.name,
        customerPhone: input.phone,
        ...(notes ? { notes } : {}),
      });
    },
    [checkoutMutation],
  );

  const setCustomer = useCallback((next: WhatsAppCustomerDetails | null) => {
    setCustomerState(next);
  }, []);

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  const buildWhatsAppMessage = useCallback(() => {
    if (!siteConfig.whatsapp) return null;
    return encodeURIComponent(buildWhatsAppMessageUtil(items, subtotal, siteConfig.name));
  }, [items, subtotal]);

  return (
    <CartContext.Provider
      value={{
        items,
        snapshot: avileoCart.cart,
        isOpen,
        openCart,
        closeCart,
        toggleCart,
        addItemById,
        addItem,
        removeItem,
        updateQuantity,
        clearCart,
        checkout,
        isCheckingOut: checkoutMutation.isPending,
        customer,
        setCustomer,
        totalItems,
        subtotal,
        buildWhatsAppMessage,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart debe usarse dentro de <CartProvider>');
  }
  return context;
}
