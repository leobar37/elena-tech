import {
  Outlet,
  createRootRouteWithContext,
  useRouteContext,
  HeadContent,
  Scripts,
} from '@tanstack/react-router';
import { AvileoProvider } from '@tarileo/avileo-sdk/react';
import { CartProvider } from '../../src/context/CartContext';
import { StorefrontAssistant } from '../../src/components/chat/StorefrontAssistant';
import type { QueryClient } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { storefrontSdkProviderConfig } from '../../src/lib/avileo';
import '../../src/styles/theme.css';

export interface StorefrontRouterContext {
  queryClient: QueryClient;
}

export function RootProviders({
  children,
  queryClient,
}: {
  children: ReactNode;
  queryClient: QueryClient;
}) {
  return (
    <AvileoProvider {...storefrontSdkProviderConfig} queryClient={queryClient}>
      <CartProvider>
        {children}
        <StorefrontAssistant />
      </CartProvider>
    </AvileoProvider>
  );
}

export const Route = createRootRouteWithContext<StorefrontRouterContext>()({
  head: () => ({
    meta: [
      { charSet: 'utf-8' },
      { name: 'viewport', content: 'width=device-width, initial-scale=1.0' },
    ],
  }),
  component: RootComponent,
});

function RootComponent() {
  const { queryClient } = useRouteContext({ from: '__root__' });

  return (
    <html lang="es">
      <head>
        <HeadContent />
      </head>
      <body>
        <RootProviders queryClient={queryClient}>
          <Outlet />
        </RootProviders>
        <Scripts />
      </body>
    </html>
  );
}
