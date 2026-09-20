import { useMemo } from 'react';
import { Link } from '@tanstack/react-router';
import { ArrowRight, Store } from 'lucide-react';
import { useCatalog } from '@tarileo/avileo-sdk/react';
import { toStoreCatalog } from '../lib/catalog';
import ProductCard from '../components/ProductCard';
import { siteConfig } from '../lib/site-config';

/** Máximo de productos destacados en la home. */
const FEATURED_COUNT = 8;

export default function Home() {
  const { data: catalogData, isLoading } = useCatalog();
  const products = useMemo(() => toStoreCatalog(catalogData), [catalogData]);
  const featured = products.slice(0, FEATURED_COUNT);

  return (
    <div>
      {/* Hero */}
      <section className="bg-brand text-brand-foreground">
        <div className="mx-auto flex max-w-6xl flex-col items-center gap-6 px-4 py-20 text-center sm:px-6 md:py-28">
          <span className="inline-flex items-center gap-2 rounded-pill border border-brand-foreground/30 px-4 py-1.5 text-xs font-medium uppercase tracking-wider">
            <Store className="h-3.5 w-3.5" />
            Tienda en línea
          </span>
          <h1 className="max-w-3xl text-4xl font-bold tracking-tight md:text-5xl">
            {siteConfig.name}
          </h1>
          <p className="max-w-2xl text-base text-brand-foreground/85 md:text-lg">
            {siteConfig.tagline}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/catalogo"
              className="inline-flex items-center gap-2 rounded-pill bg-surface px-6 py-3 text-sm font-semibold text-brand transition-colors hover:bg-surface-muted"
            >
              Ver catálogo
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Productos destacados */}
      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-ink">Destacados</h2>
            <p className="mt-1 text-sm text-ink-soft">
              Una selección de nuestro catálogo, directo desde Avileo.
            </p>
          </div>
          <Link
            to="/catalogo"
            className="hidden items-center gap-1.5 text-sm font-medium text-brand transition-colors hover:text-brand-strong sm:inline-flex"
          >
            Ver todo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {isLoading ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, index) => (
              <div
                key={index}
                className="aspect-[3/4] animate-pulse rounded-tile border border-line bg-surface"
              />
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div className="rounded-tile border border-line bg-surface px-6 py-16 text-center">
            <p className="text-sm text-ink-soft">
              Aún no hay productos publicados en el catálogo de Avileo.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featured.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        )}

        <div className="mt-10 text-center sm:hidden">
          <Link
            to="/catalogo"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-brand hover:text-brand-strong"
          >
            Ver todo el catálogo
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </section>
    </div>
  );
}
