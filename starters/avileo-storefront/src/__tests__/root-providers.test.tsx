import { renderToStaticMarkup } from 'react-dom/server';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

vi.mock('@tanstack/react-router', () => ({
  Outlet: () => null,
  HeadContent: () => null,
  Scripts: () => null,
  useRouteContext: () => ({ queryClient: {} }),
  createRootRouteWithContext: () => (options: unknown) => options,
}));

vi.mock('@tarileo/avileo-sdk/react', () => ({
  AvileoProvider: ({
    children,
    features,
  }: {
    children: ReactNode;
    features?: { assistant?: boolean };
  }) => <div data-assistant-feature={String(features?.assistant)}>{children}</div>,
}));

vi.mock('../context/CartContext', () => ({
  CartProvider: ({ children }: { children: ReactNode }) => <>{children}</>,
}));

vi.mock('../components/chat/StorefrontAssistant', () => ({
  StorefrontAssistant: () => <div data-testid="storefront-assistant" />,
}));

import { RootProviders } from '../../app/routes/__root';

describe('RootProviders', () => {
  it('monta el asistente del storefront globalmente junto al contenido de rutas', () => {
    const html = renderToStaticMarkup(
      <RootProviders queryClient={{} as never}>
        <main>Catálogo del starter</main>
      </RootProviders>,
    );

    expect(html).toContain('Catálogo del starter');
    expect(html).toContain('data-testid="storefront-assistant"');
    // Flag del asistente ON por defecto (VITE_AVILEO_ASSISTANT sin configurar).
    expect(html).toContain('data-assistant-feature="true"');
  });
});
