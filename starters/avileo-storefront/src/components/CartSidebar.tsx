import { useNavigate } from '@tanstack/react-router';
import { Minus, Plus, ShoppingCart, Trash2, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export default function CartSidebar() {
  const { items, isOpen, closeCart, updateQuantity, removeItem, clearCart, subtotal, totalItems } =
    useCart();
  const navigate = useNavigate();

  if (!isOpen) return null;

  const goToCheckout = () => {
    closeCart();
    void navigate({ to: '/checkout' });
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Fondo oscuro clickeable para cerrar */}
      <button
        type="button"
        aria-label="Cerrar carrito"
        onClick={closeCart}
        className="absolute inset-0 bg-ink/40"
      />

      <aside
        role="dialog"
        aria-label="Carrito de compras"
        className="relative flex h-full w-full max-w-md flex-col bg-surface shadow-xl"
      >
        {/* Cabecera */}
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="flex items-center gap-2 text-base font-semibold text-ink">
            <ShoppingCart className="h-4 w-4" />
            Tu carrito
            {totalItems > 0 && <span className="text-sm font-normal text-ink-soft">({totalItems})</span>}
          </h2>
          <button
            type="button"
            onClick={closeCart}
            aria-label="Cerrar"
            className="flex h-9 w-9 items-center justify-center rounded-pill text-ink-soft transition-colors hover:bg-surface-muted"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Ítems */}
        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-3 px-6 text-center">
            <ShoppingCart className="h-10 w-10 text-ink-faint" />
            <p className="text-sm text-ink-soft">Tu carrito está vacío.</p>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-line overflow-y-auto px-5">
              {items.map((item) => (
                <li key={item.id} className="flex gap-4 py-4">
                  {item.image ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-16 w-16 flex-shrink-0 rounded-tile border border-line object-cover"
                    />
                  ) : (
                    <div className="flex h-16 w-16 flex-shrink-0 items-center justify-center rounded-tile bg-surface-muted text-ink-faint">
                      <ShoppingCart className="h-5 w-5" />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-ink">{item.name}</p>
                    {item.presentation && (
                      <p className="text-xs text-ink-soft">{item.presentation}</p>
                    )}
                    <p className="mt-1 text-sm font-semibold text-ink">
                      S/ {item.price.toFixed(2)}
                    </p>
                    <div className="mt-2 flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => void updateQuantity(item.id, item.quantity - 1).catch(() => undefined)}
                        aria-label="Quitar una unidad"
                        className="flex h-8 w-8 items-center justify-center rounded-pill border border-line text-ink transition-colors hover:bg-surface-muted"
                      >
                        <Minus className="h-3 w-3" />
                      </button>
                      <span className="w-8 text-center text-sm font-medium text-ink">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => void updateQuantity(item.id, item.quantity + 1).catch(() => undefined)}
                        aria-label="Agregar una unidad"
                        className="flex h-8 w-8 items-center justify-center rounded-pill border border-line text-ink transition-colors hover:bg-surface-muted"
                      >
                        <Plus className="h-3 w-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => void removeItem(item.id).catch(() => undefined)}
                        aria-label={`Eliminar ${item.name}`}
                        className="ml-auto flex h-8 w-8 items-center justify-center rounded-pill text-ink-faint transition-colors hover:bg-surface-muted hover:text-red-500"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>

            {/* Pie: subtotal y acciones */}
            <div className="space-y-3 border-t border-line px-5 py-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-ink-soft">Subtotal</span>
                <span className="text-lg font-semibold text-ink">S/ {subtotal.toFixed(2)}</span>
              </div>
              <button
                type="button"
                onClick={goToCheckout}
                className="w-full rounded-pill bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-strong"
              >
                Finalizar pedido
              </button>
              <button
                type="button"
                onClick={clearCart}
                className="w-full rounded-pill border border-line px-6 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-muted"
              >
                Vaciar carrito
              </button>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
