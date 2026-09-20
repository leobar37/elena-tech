import type { CartItem } from '../context/CartContext';
import { siteConfig } from '../lib/site-config';

/**
 * Handoff opcional a WhatsApp tras confirmar un pedido en Avileo.
 * Solo se usa cuando `siteConfig.whatsapp` está definido.
 */

export type WhatsAppCustomerDetails = {
  name?: string;
  phone?: string;
  address?: string;
  notes?: string;
};

function formatMoney(amount: number): string {
  return `S/ ${amount.toFixed(2)}`;
}

function cleanValue(value?: string): string | undefined {
  const trimmed = value?.trim();
  return trimmed || undefined;
}

/** Build the human-readable WhatsApp message text for a confirmed order. */
export function buildWhatsAppMessage(
  cartItems: CartItem[],
  total: number,
  businessName: string,
  customer: WhatsAppCustomerDetails = {},
): string {
  const productLines: string[] = [];

  cartItems.forEach((item, index) => {
    const presentation = item.presentation ? ` (${item.presentation})` : '';
    const lineTotal = item.price * item.quantity;
    productLines.push(
      `${index + 1}. ${item.name}${presentation}`,
      `   ${item.quantity} x ${formatMoney(item.price)} = ${formatMoney(lineTotal)}`,
    );
  });

  const customerLines = [
    cleanValue(customer.name) ? `Nombre: ${cleanValue(customer.name)}` : undefined,
    cleanValue(customer.phone) ? `Teléfono: ${cleanValue(customer.phone)}` : undefined,
    cleanValue(customer.address) ? `Dirección: ${cleanValue(customer.address)}` : undefined,
    cleanValue(customer.notes) ? `Notas: ${cleanValue(customer.notes)}` : undefined,
  ].filter((line): line is string => Boolean(line));

  const lines = [
    `Hola, quiero hacer un pedido a ${businessName}.`,
    '',
    ...(customerLines.length > 0 ? ['Datos del cliente:', ...customerLines, ''] : []),
    'Productos:',
    ...productLines,
    '',
    `Total: ${formatMoney(total)}`,
    '',
    'Por favor, confirmen disponibilidad y forma de pago. Gracias.',
  ];

  return lines.join('\n');
}

/** wa.me URL lista para abrir (normaliza el número a solo dígitos). */
export function whatsappOrderUrl(phone: string, message: string): string {
  const digits = phone.replace(/\D/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * Abre WhatsApp con el pedido confirmado. No hace nada si el negocio no
 * configuró `siteConfig.whatsapp`.
 */
export function sendWhatsAppOrder(
  cartItems: CartItem[],
  total: number,
  customer: WhatsAppCustomerDetails = {},
): void {
  const phone = siteConfig.whatsapp;
  if (!phone) return;
  const message = buildWhatsAppMessage(cartItems, total, siteConfig.name, customer);
  window.open(whatsappOrderUrl(phone, message), '_blank', 'noopener,noreferrer');
}
