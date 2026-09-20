import { useState } from 'react';
import { Link, getRouteApi } from '@tanstack/react-router';
import { useCatalog } from '@tarileo/avileo-sdk/react';
import { toStoreCatalog, readableTextColor } from '../lib/catalog';
import { ArrowLeft, ChevronRight, Minus, Plus, ShoppingCart } from 'lucide-react';
import { useCart } from '../context/CartContext';
import ProductCard from '../components/ProductCard';
import { siteConfig } from '../lib/site-config';

const route = getRouteApi('/_public/producto/$id');

export default function ProductDetail() {
  const { id } = route.useParams();
  const { addItem, openCart } = useCart();
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [error, setError] = useState(false);

  const { data: catalogData, isLoading } = useCatalog();
  const products = toStoreCatalog(catalogData);
  const product = products.find((p) => p.id === id);

  if (!product) {
    return <ProductDetailSkeleton isLoading={isLoading} />;
  }

  // Productos relacionados: misma categoría, sin el actual, máximo 4.
  const relatedProducts = products
    .filter((p) => p.category === product.category && p.id !== product.id)
    .slice(0, 4);

  const handleAdd = () => {
    setError(false);
    void addItem(product, quantity)
      .then(() => {
        setAdded(true);
        openCart();
        setTimeout(() => setAdded(false), 2000);
      })
      .catch(() => {
        setError(true);
        setTimeout(() => setError(false), 2500);
      });
  };

  return (
    <div className="min-h-[100dvh]">
      {/* Breadcrumb */}
      <div className="px-4 pb-4 pt-10 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <nav className="flex flex-wrap items-center gap-1.5 text-xs text-ink-soft">
            <Link to="/" className="transition-colors hover:text-brand">
              Inicio
            </Link>
            <ChevronRight className="h-3 w-3 flex-shrink-0" />
            <Link to="/catalogo" className="transition-colors hover:text-brand">
              Catálogo
            </Link>
            <ChevronRight className="h-3 w-3 flex-shrink-0" />
            <span className="max-w-[180px] truncate font-medium text-ink">{product.name}</span>
          </nav>
        </div>
      </div>

      {/* Info del producto */}
      <section className="px-4 pb-12 sm:px-6">
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-10">
            {/* Imagen */}
            <div className="overflow-hidden rounded-tile border border-line bg-surface-muted">
              {product.imageUrl ? (
                <img
                  src={product.imageUrl}
                  alt={product.name}
                  className="aspect-square w-full object-cover"
                />
              ) : (
                <div className="flex aspect-square w-full items-center justify-center p-8 text-center text-sm text-ink-faint">
                  {product.name}
                </div>
              )}
              {product.badge && (
                <span
                  className="m-3 inline-block rounded-pill px-3 py-1 text-[11px] font-semibold"
                  style={{
                    backgroundColor: product.badge.color,
                    color: readableTextColor(product.badge.color),
                  }}
                >
                  {product.badge.name}
                </span>
              )}
            </div>

            {/* Ficha */}
            <div className="flex flex-col">
              <span className="mb-1.5 text-xs font-medium uppercase tracking-wider text-ink-faint">
                {product.category}
              </span>
              <h1 className="text-2xl font-bold tracking-tight text-ink md:text-3xl">
                {product.name}
              </h1>
              {product.description && (
                <p className="mt-3 text-sm leading-relaxed text-ink-soft">{product.description}</p>
              )}

              <div className="mb-1 mt-5 flex items-baseline gap-2">
                <span className="text-2xl font-semibold text-ink">
                  S/ {product.price.toFixed(2)}
                </span>
                {product.presentation && (
                  <span className="text-xs text-ink-faint">{product.presentation}</span>
                )}
              </div>

              <p className="mb-5 text-xs text-ink-faint">
                Stock disponible: {product.stock} {product.stock === 1 ? 'unidad' : 'unidades'}
              </p>

              {/* Cantidad */}
              <div className="mb-4 flex items-center gap-3">
                <span className="text-xs font-medium text-ink">Cantidad:</span>
                <div className="flex items-center overflow-hidden rounded-pill border border-line">
                  <button
                    type="button"
                    onClick={() => setQuantity((current) => Math.max(1, current - 1))}
                    disabled={quantity <= 1}
                    aria-label="Reducir cantidad"
                    className="px-3 py-1.5 transition-colors hover:bg-surface-muted disabled:opacity-40"
                  >
                    <Minus className="h-3.5 w-3.5 text-ink" />
                  </button>
                  <span className="min-w-10 select-none px-3 py-1.5 text-center text-xs font-medium text-ink">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((current) => Math.min(product.stock, current + 1))
                    }
                    disabled={quantity >= product.stock}
                    aria-label="Aumentar cantidad"
                    className="px-3 py-1.5 transition-colors hover:bg-surface-muted disabled:opacity-40"
                  >
                    <Plus className="h-3.5 w-3.5 text-ink" />
                  </button>
                </div>
              </div>

              {/* Agregar al carrito */}
              <button
                type="button"
                onClick={handleAdd}
                disabled={product.stock <= 0}
                className="mb-3 flex w-full items-center justify-center gap-2 rounded-pill bg-brand px-6 py-3 text-sm font-semibold text-brand-foreground transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ShoppingCart className="h-4 w-4" />
                {product.stock <= 0 ? 'Sin stock' : 'Agregar al carrito'}
              </button>
              {added && (
                <p className="mb-3 text-xs font-medium text-green-600" role="status">
                  {quantity} {quantity === 1 ? 'unidad agregada' : 'unidades agregadas'} al carrito.
                </p>
              )}
              {error && (
                <p className="mb-3 text-xs font-medium text-red-500" role="alert">
                  No se pudo agregar al carrito. Inténtalo de nuevo.
                </p>
              )}

              <Link
                to="/catalogo"
                className="inline-flex items-center gap-1.5 self-start text-xs text-ink-soft transition-colors hover:text-brand"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Volver al catálogo
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Relacionados */}
      {relatedProducts.length > 0 && (
        <section className="px-4 pb-20 sm:px-6">
          <div className="mx-auto max-w-5xl">
            <div className="mb-8 h-px w-full bg-line" />
            <h2 className="mb-6 text-xl font-bold tracking-tight text-ink">
              También te puede interesar
            </h2>
            <div className="grid grid-cols-2 gap-4 md:grid-cols-4 md:gap-6">
              {relatedProducts.map((related) => (
                <ProductCard key={related.id} product={related} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}

function ProductDetailSkeleton({ isLoading }: { isLoading: boolean }) {
  return (
    <div className="min-h-[100dvh] px-4 pt-10 sm:px-6">
      <div className="mx-auto max-w-5xl">
        {!isLoading && (
          <div className="rounded-tile border border-line bg-surface px-6 py-16 text-center">
            <p className="text-sm text-ink-soft">Este producto no existe o ya no está publicado.</p>
            <Link
              to="/catalogo"
              className="mt-4 inline-block text-sm font-medium text-brand hover:text-brand-strong"
            >
              Volver al catálogo
            </Link>
          </div>
        )}
        {isLoading && (
          <div className="grid grid-cols-1 items-start gap-8 md:grid-cols-2 md:gap-10">
            <div className="aspect-square animate-pulse rounded-tile bg-surface" />
            <div className="flex flex-col gap-3">
              <div className="h-3 w-1/5 animate-pulse rounded bg-surface" />
              <div className="h-8 w-2/3 animate-pulse rounded bg-surface" />
              <div className="h-3.5 w-full animate-pulse rounded bg-surface" />
              <div className="h-3.5 w-3/4 animate-pulse rounded bg-surface" />
              <div className="mt-2 h-6 w-1/4 animate-pulse rounded bg-surface" />
              <div className="mt-2 h-10 w-full animate-pulse rounded bg-surface" />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
