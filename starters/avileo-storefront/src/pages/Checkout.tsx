import { useCallback, useMemo, useState } from 'react';
import { Link, useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  CheckCircle2,
  FileText,
  MapPin,
  MessageCircle,
  Phone,
  Plus,
  Minus,
  ShoppingCart,
  Trash2,
  User,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppMessage, sendWhatsAppOrder } from '../utils/whatsapp';
import { siteConfig } from '../lib/site-config';

export default function CheckoutPage() {
  const navigate = useNavigate();
  const { items, subtotal, updateQuantity, removeItem, checkout, isCheckingOut } = useCart();

  const whatsappNumber = siteConfig.whatsapp;

  const [customerData, setCustomerData] = useState({
    name: '',
    phone: '',
    address: '',
    notes: '',
  });
  const [confirmed, setConfirmed] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const isFormValid = customerData.name.trim() !== '' && customerData.phone.trim() !== '';
  const whatsappPreview = useMemo(
    () => buildWhatsAppMessage(items, subtotal, siteConfig.name, customerData),
    [items, subtotal, customerData],
  );

  const handleCheckout = useCallback(async () => {
    if (!isFormValid || isCheckingOut) return;

    setErrorMessage(null);
    // Snapshot antes de confirmar: el checkout vacía el carrito al resolverse.
    const orderedItems = items;
    const orderedSubtotal = subtotal;
    try {
      // Confirma el pedido en Avileo (pre_order); si el negocio configuró
      // WhatsApp, abre el handoff con el resumen para coordinar entrega/pago.
      await checkout({
        name: customerData.name,
        phone: customerData.phone,
        address: customerData.address || undefined,
        notes: customerData.notes || undefined,
      });
      sendWhatsAppOrder(orderedItems, orderedSubtotal, customerData);
      setConfirmed(true);
    } catch (error) {
      console.error('Error creando el pedido:', error);
      setErrorMessage('No se pudo confirmar el pedido. Inténtalo de nuevo.');
    }
  }, [items, subtotal, customerData, checkout, isCheckingOut, isFormValid]);

  if (confirmed) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-surface px-4">
        <div className="w-full max-w-md rounded-tile border border-line bg-surface p-8 text-center shadow-sm">
          <CheckCircle2 className="mx-auto h-12 w-12 text-green-600" />
          <h1 className="mt-4 text-xl font-bold text-ink">¡Pedido confirmado!</h1>
          <p className="mt-2 text-sm text-ink-soft">
            Gracias, {customerData.name.trim()}. Tu pedido quedó registrado en {siteConfig.name}.
            {whatsappNumber
              ? ' Abrimos WhatsApp con el resumen para coordinar la entrega y el pago.'
              : ` Nos contactaremos al ${customerData.phone.trim()} para coordinar la entrega.`}
          </p>
          <Link
            to="/"
            className="mt-6 inline-block w-full rounded-pill bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-strong"
          >
            Seguir comprando
          </Link>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-surface px-4">
        <div className="w-full max-w-md rounded-tile border border-line bg-surface p-8 text-center">
          <ShoppingCart className="mx-auto h-10 w-10 text-ink-faint" />
          <h1 className="mt-4 text-lg font-semibold text-ink">Tu carrito está vacío</h1>
          <p className="mt-2 text-sm text-ink-soft">Agrega productos del catálogo para continuar.</p>
          <button
            type="button"
            onClick={() => void navigate({ to: '/catalogo' })}
            className="mt-6 w-full rounded-pill bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-strong"
          >
            Ir al catálogo
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-[100dvh] flex-col bg-surface">
      {/* Cabecera */}
      <div className="flex items-center gap-3 border-b border-line px-4 py-4">
        <button
          type="button"
          onClick={() => void navigate({ to: '..' })}
          aria-label="Volver"
          className="flex h-10 w-10 items-center justify-center rounded-pill border border-line text-ink transition-colors hover:bg-surface-muted"
        >
          <ArrowLeft className="h-5 w-5" />
        </button>
        <h1 className="text-lg font-semibold text-ink">Tu pedido</h1>
      </div>

      {/* Contenido */}
      <div className="flex-1 overflow-y-auto">
        {/* Ítems */}
        <div className="space-y-4 px-4 py-4">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex gap-4 border-b border-line py-3 last:border-b-0"
            >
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
                <p className="mt-1 text-sm font-semibold text-ink">
                  S/ {item.price.toFixed(2)}
                </p>
                <div className="mt-2 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() =>
                      void updateQuantity(item.id, item.quantity - 1).catch(() => undefined)
                    }
                    aria-label="Quitar una unidad"
                    className="flex h-8 w-8 items-center justify-center rounded-pill border border-line transition-colors hover:bg-surface-muted"
                  >
                    <Minus className="h-3 w-3 text-ink" />
                  </button>
                  <span className="w-6 text-center text-sm font-medium text-ink">
                    {item.quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      void updateQuantity(item.id, item.quantity + 1).catch(() => undefined)
                    }
                    aria-label="Agregar una unidad"
                    className="flex h-8 w-8 items-center justify-center rounded-pill border border-line transition-colors hover:bg-surface-muted"
                  >
                    <Plus className="h-3 w-3 text-ink" />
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
            </div>
          ))}
        </div>

        {/* Subtotal */}
        <div className="border-t border-line px-4 py-4">
          <div className="flex items-center justify-between">
            <span className="text-base text-ink-soft">Subtotal</span>
            <span className="text-lg font-semibold text-ink">S/ {subtotal.toFixed(2)}</span>
          </div>
        </div>

        {/* Formulario */}
        <div className="space-y-3 border-t border-line px-4 py-4">
          <div className="relative">
            <User className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="text"
              placeholder="Nombre completo *"
              value={customerData.name}
              onChange={(e) => setCustomerData((prev) => ({ ...prev, name: e.target.value }))}
              autoComplete="name"
              className="w-full rounded-tile border border-line py-3 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div className="relative">
            <Phone className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="tel"
              placeholder="Teléfono *"
              value={customerData.phone}
              onChange={(e) => setCustomerData((prev) => ({ ...prev, phone: e.target.value }))}
              autoComplete="tel"
              className="w-full rounded-tile border border-line py-3 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div className="relative">
            <MapPin className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-faint" />
            <input
              type="text"
              placeholder="Dirección de entrega"
              value={customerData.address}
              onChange={(e) => setCustomerData((prev) => ({ ...prev, address: e.target.value }))}
              autoComplete="street-address"
              className="w-full rounded-tile border border-line py-3 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
            />
          </div>
          <div className="relative">
            <FileText className="absolute left-3 top-3 h-4 w-4 text-ink-faint" />
            <textarea
              placeholder="Notas adicionales"
              value={customerData.notes}
              onChange={(e) => setCustomerData((prev) => ({ ...prev, notes: e.target.value }))}
              className="min-h-20 w-full resize-none rounded-tile border border-line py-3 pl-10 pr-4 text-sm focus:border-brand focus:outline-none"
            />
          </div>

          {/* Vista previa de WhatsApp (solo si el negocio lo configuró) */}
          {whatsappNumber && (
            <div className="rounded-tile border border-line bg-surface-muted p-3">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-ink-soft">
                Vista previa de WhatsApp
              </p>
              <pre className="whitespace-pre-wrap break-words font-sans text-[13px] leading-relaxed text-ink">
                {whatsappPreview}
              </pre>
            </div>
          )}
        </div>
      </div>

      {/* Acciones */}
      <div className="sticky bottom-0 space-y-3 border-t border-line bg-surface px-4 py-4 pb-[calc(1rem+env(safe-area-inset-bottom))] shadow-[0_-8px_24px_rgba(15,23,42,0.06)]">
        {errorMessage && (
          <p className="text-center text-xs font-medium text-red-500" role="alert">
            {errorMessage}
          </p>
        )}
        <button
          type="button"
          onClick={() => void handleCheckout()}
          disabled={!isFormValid || isCheckingOut}
          className="flex w-full items-center justify-center gap-2 rounded-pill bg-brand px-6 py-3.5 text-base font-semibold text-brand-foreground transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isCheckingOut ? (
            'Confirmando...'
          ) : (
            <>
              <MessageCircle className="h-5 w-5" />
              Confirmar pedido{whatsappNumber ? ' y enviar por WhatsApp' : ''}
            </>
          )}
        </button>
        <button
          type="button"
          onClick={() => void navigate({ to: '..' })}
          className="w-full rounded-pill border border-line px-6 py-2.5 text-sm font-medium text-ink-soft transition-colors hover:bg-surface-muted"
        >
          Atrás
        </button>
      </div>
    </div>
  );
}
