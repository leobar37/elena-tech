/**
 * Typed site config starter — copy to `src/config.ts` and edit.
 *
 * Rule: all copy, links, and public business data live here, never in JSX.
 * Sections read from this module; the page is only an orchestrator.
 *
 * No branding: replace every placeholder value with the real brand's identity.
 */

// Assets are content-addressed in R2; import the helper when the template has it.
// import { assetUrl } from './lib/assets';

// ─── Site ────────────────────────────────────────────────────────────────────

export interface SiteConfig {
  title: string;
  description: string;
  /** BCP-47 language tag for `<html lang>`. */
  language: string;
  /** E.164 without `+`, used to build WhatsApp deep links at runtime. */
  whatsappNumber: string;
}

export const siteConfig: SiteConfig = {
  title: 'Site title',
  description: 'One-sentence description used for SEO and social cards.',
  language: 'en',
  whatsappNumber: '10000000000',
};

// ─── Navigation ──────────────────────────────────────────────────────────────

/**
 * `anchor` targets an in-page section id; `route` targets a real TanStack route.
 * The union keeps `href` values type-checked, so a typo fails the build.
 */
export type MenuLink =
  | { label: string; kind: 'anchor'; href: `#${string}` }
  | { label: string; kind: 'route'; href: `/${string}` };

export const menuLinks: MenuLink[] = [
  { label: 'Home', kind: 'anchor', href: '#home' },
  { label: 'Features', kind: 'anchor', href: '#features' },
  { label: 'Contact', kind: 'anchor', href: '#contact' },
];

// ─── Payment methods (public only) ───────────────────────────────────────────

export interface PaymentMethod {
  id: string;
  name: string;
  type: 'card' | 'transfer' | 'wallet' | 'cash';
  accountNumber: string;
  accountHolder?: string;
  instructions?: string;
  /** Public asset (e.g. a QR) — rendered client-side, no backend required. */
  qrUrl?: string;
}

/** Public business data only. Operational payment handling lives elsewhere. */
export const paymentMethods: PaymentMethod[] = [
  {
    id: 'wallet',
    name: 'Wallet',
    type: 'wallet',
    accountNumber: '000 000 000',
    instructions: 'Send the amount, then confirm the order over WhatsApp.',
    // qrUrl: assetUrl('/images/qr.webp'),
  },
];

// ─── Social links ────────────────────────────────────────────────────────────

export interface SocialLink {
  /** Icon name resolved by the shell's icon map (e.g. `Instagram`, `Mail`). */
  icon: string;
  label: string;
  href: string;
}

export const socialLinks: SocialLink[] = [
  { icon: 'Instagram', label: '@brand', href: 'https://instagram.com/brand' },
  { icon: 'Mail', label: 'hello@brand.com', href: 'mailto:hello@brand.com' },
];
