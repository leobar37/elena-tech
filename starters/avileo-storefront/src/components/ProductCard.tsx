import { useState } from 'react';
import { Link } from '@tanstack/react-router';
import { Plus } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { readableTextColor } from '../lib/catalog';
import type { Product } from '../types';

interface ProductCardProps {
  product: Product;
}

export default function ProductCard({ product }: ProductCardProps) {
  const { addItem, openCart } = useCart();
  const [added, setAdded] = useState(false);
  const [error, setError] = useState(false);

  const handleAdd = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setError(false);
    void addItem(product)
      .then(() => {
        setAdded(true);
        openCart();
        setTimeout(() => setAdded(false), 1500);
      })
      .catch(() => {
        setError(true);
        setTimeout(() => setError(false), 2500);
      });
  };

  return (
    <Link to="/producto/$id" params={{ id: product.id }} className="group block">
      <div className="flex h-full flex-col overflow-hidden rounded-tile border border-line bg-surface transition-shadow hover:shadow-md">
        <div className="relative aspect-square overflow-hidden bg-surface-muted">
          {product.imageUrl ? (
            <img
              src={product.imageUrl}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center px-6 text-center text-sm text-ink-faint">
              {product.name}
            </div>
          )}
          {product.badge && (
            <span
              className="absolute left-3 top-3 rounded-pill px-3 py-1 text-[11px] font-semibold"
              style={{
                backgroundColor: product.badge.color,
                color: readableTextColor(product.badge.color),
              }}
            >
              {product.badge.name}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col gap-1 p-4">
          <p className="text-xs uppercase tracking-wide text-ink-faint">{product.category}</p>
          <h3 className="text-sm font-semibold text-ink">{product.name}</h3>
          {product.presentation && (
            <p className="text-xs text-ink-soft">{product.presentation}</p>
          )}
          <div className="mt-auto flex items-center justify-between pt-2">
            <span className="text-base font-semibold text-ink">
              S/ {product.price.toFixed(2)}
            </span>
            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              aria-label={`Agregar ${product.name} al carrito`}
              className="flex h-9 w-9 items-center justify-center rounded-pill bg-brand text-brand-foreground transition-colors hover:bg-brand-strong disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
            </button>
          </div>
          {product.stock <= 0 && (
            <p className="text-xs text-ink-faint">Sin stock</p>
          )}
          {added && <p className="text-xs font-medium text-green-600">Agregado al carrito</p>}
          {error && (
            <p className="text-xs font-medium text-red-500">No se pudo agregar. Inténtalo de nuevo.</p>
          )}
        </div>
      </div>
    </Link>
  );
}
