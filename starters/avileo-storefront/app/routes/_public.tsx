import { Outlet, createFileRoute, useRouterState } from '@tanstack/react-router';
import Navbar from '../../src/components/Navbar';
import Footer from '../../src/components/Footer';
import CartSidebar from '../../src/components/CartSidebar';
import ClientOnly from '../../src/components/ClientOnly';

export const Route = createFileRoute('/_public')({
  component: PublicLayout,
});

function PublicLayout() {
  const pathname = useRouterState({ select: (state) => state.location.pathname });
  const isCheckout = pathname === '/checkout';

  // El checkout es una página enfocada (client-only): sin chrome del sitio.
  if (isCheckout) {
    return (
      <div className="min-h-[100dvh] bg-surface">
        <main>
          <Outlet />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-[100dvh] bg-surface-muted">
      <Navbar />
      <ClientOnly>
        <CartSidebar />
      </ClientOnly>
      <main>
        <Outlet />
      </main>
      <ClientOnly>
        <Footer />
      </ClientOnly>
    </div>
  );
}
