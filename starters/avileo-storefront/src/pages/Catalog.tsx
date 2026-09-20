import { useMemo, useState } from 'react';
import { Link } from '@tanstack/react-router';
import { ChevronDown, SlidersHorizontal } from 'lucide-react';
import { useCatalog } from '@tarileo/avileo-sdk/react';
import { collectTags, readableTextColor, toStoreCatalog } from '../lib/catalog';
import ProductCard from '../components/ProductCard';
import { siteConfig } from '../lib/site-config';

type SortOption = 'price-asc' | 'price-desc' | 'name-asc';

const sortLabels: Record<SortOption, string> = {
  'price-asc': 'Precio (menor a mayor)',
  'price-desc': 'Precio (mayor a menor)',
  'name-asc': 'Nombre A-Z',
};

export default function Catalog() {
  const [activeCategory, setActiveCategory] = useState('Todos');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sortBy, setSortBy] = useState<SortOption>('price-asc');
  const [sortOpen, setSortOpen] = useState(false);
  const { data: catalogData, isLoading } = useCatalog();
  const allProducts = useMemo(() => toStoreCatalog(catalogData), [catalogData]);
  const availableTags = useMemo(() => collectTags(allProducts), [allProducts]);
  const categoryOptions = useMemo(
    () => ['Todos', ...new Set(allProducts.map((product) => product.category))],
    [allProducts],
  );

  const filteredProducts = useMemo(() => {
    let result = [...allProducts];
    if (activeCategory !== 'Todos') {
      result = result.filter((product) => product.category === activeCategory);
    }
    if (activeTag) {
      result = result.filter((product) => product.tags.some((tag) => tag.slug === activeTag));
    }

    switch (sortBy) {
      case 'price-asc':
        result.sort((a, b) => a.price - b.price);
        break;
      case 'price-desc':
        result.sort((a, b) => b.price - a.price);
        break;
      case 'name-asc':
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;
    }

    return result;
  }, [activeCategory, activeTag, sortBy, allProducts]);

  const productCount = filteredProducts.length;

  return (
    <div className="min-h-[100dvh]">
      {/* Cabecera */}
      <section className="px-4 pb-10 pt-14 sm:px-6">
        <div className="mx-auto max-w-6xl text-center">
          <h1 className="text-3xl font-bold tracking-tight text-ink md:text-4xl">Catálogo</h1>
          <p className="mx-auto mt-3 max-w-xl text-sm text-ink-soft md:text-base">
            Todo lo que {siteConfig.name} tiene para ti, con precios y stock en tiempo real.
          </p>
        </div>
      </section>

      {/* Filtros y orden */}
      <section className="px-4 pb-10 sm:px-6">
        <div className="mx-auto max-w-6xl">
          <div className="flex flex-col items-center justify-between gap-4 lg:flex-row">
            {/* Filtro por categoría */}
            <div className="flex flex-wrap justify-center gap-2">
              {categoryOptions.map((category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  aria-pressed={activeCategory === category}
                  className={`rounded-pill px-4 py-2 text-sm font-medium transition-colors ${
                    activeCategory === category
                      ? 'bg-brand text-brand-foreground'
                      : 'border border-line bg-surface text-ink-soft hover:text-brand'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {/* Orden */}
            <div className="flex items-center gap-3">
              <span className="hidden text-sm text-ink-soft sm:block">
                {productCount} {productCount === 1 ? 'producto' : 'productos'}
              </span>
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setSortOpen((open) => !open)}
                  aria-expanded={sortOpen}
                  className="flex items-center gap-2 rounded-pill border border-line bg-surface px-4 py-2 text-sm font-medium text-ink transition-colors hover:border-brand"
                >
                  <SlidersHorizontal className="h-4 w-4" />
                  <span className="hidden sm:inline">{sortLabels[sortBy]}</span>
                  <span className="sm:hidden">Ordenar</span>
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${sortOpen ? 'rotate-180' : ''}`}
                  />
                </button>

                {sortOpen && (
                  <>
                    <div className="absolute right-0 top-full z-20 mt-2 min-w-[220px] rounded-tile border border-line bg-surface py-1.5 shadow-lg">
                      {(Object.keys(sortLabels) as SortOption[]).map((key) => (
                        <button
                          key={key}
                          type="button"
                          onClick={() => {
                            setSortBy(key);
                            setSortOpen(false);
                          }}
                          className={`w-full px-4 py-2.5 text-left text-sm transition-colors ${
                            sortBy === key
                              ? 'bg-surface-muted font-medium text-brand'
                              : 'text-ink hover:bg-surface-muted'
                          }`}
                        >
                          {sortLabels[key]}
                        </button>
                      ))}
                    </div>
                    {/* Clic fuera para cerrar */}
                    <div className="fixed inset-0 z-10" onClick={() => setSortOpen(false)} />
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Filtro por tags */}
          {availableTags.length > 0 && (
            <div className="mt-5 flex flex-wrap justify-center gap-2">
              {availableTags.map((tag) => {
                const isActive = activeTag === tag.slug;
                return (
                  <button
                    key={tag.slug}
                    type="button"
                    onClick={() => setActiveTag(isActive ? null : tag.slug)}
                    aria-pressed={isActive}
                    className={`rounded-pill px-3.5 py-1.5 text-xs font-medium transition-shadow ${
                      isActive ? 'shadow-sm' : 'bg-surface hover:shadow-sm'
                    }`}
                    style={
                      isActive
                        ? { backgroundColor: tag.color, color: readableTextColor(tag.color) }
                        : { color: tag.color, border: `1px solid ${tag.color}` }
                    }
                  >
                    {tag.name}
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* Grilla de productos */}
      <section className="px-4 pb-16 sm:px-6">
        <div className="mx-auto max-w-6xl">
          {isLoading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {Array.from({ length: 8 }).map((_, index) => (
                <div
                  key={index}
                  className="aspect-[3/4] animate-pulse rounded-tile border border-line bg-surface"
                />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {filteredProducts.length === 0 && (
            <div className="py-20 text-center">
              <p className="text-base text-ink-soft">
                No se encontraron productos con estos filtros.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveCategory('Todos');
                  setActiveTag(null);
                }}
                className="mt-4 text-sm font-medium text-brand transition-colors hover:text-brand-strong"
              >
                Ver todos los productos
              </button>
            </div>
          )}

          <div className="mt-14 flex flex-col items-center gap-4">
            <p className="text-xs text-ink-faint">
              Mostrando {productCount} de {allProducts.length} productos
            </p>
            <Link
              to="/"
              className="inline-flex items-center gap-2 rounded-pill border border-brand px-6 py-2.5 text-sm font-medium text-brand transition-colors hover:bg-brand hover:text-brand-foreground"
            >
              Volver al inicio
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
