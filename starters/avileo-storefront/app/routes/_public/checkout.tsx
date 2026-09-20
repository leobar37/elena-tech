import { createFileRoute } from '@tanstack/react-router';
import Checkout from '../../../src/pages/Checkout';
import { siteConfig } from '../../../src/lib/site-config';

export const Route = createFileRoute('/_public/checkout')({
  component: Checkout,
  ssr: false,
  head: () => ({
    meta: [
      { title: `Tu Pedido | ${siteConfig.name}` },
      { name: 'description', content: `Completa tu pedido en ${siteConfig.name}.` },
    ],
  }),
});
