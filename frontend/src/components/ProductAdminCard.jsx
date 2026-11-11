import { useState } from 'react';
import { ASSET_URL } from '../services/api.js';
import { formatPrice } from '../lib/format.js';
import DeleteButton from './DeleteButton.jsx';

export default function ProductAdminCard({ product, onEdit, onDelete }) {
  // Remet à zéro la confirmation de suppression quand la souris quitte la carte
  const [resetKey, setResetKey] = useState(0);
  const details = [product.size, product.color].filter(Boolean).join(' · ');

  return (
    <div
      onMouseLeave={() => setResetKey((k) => k + 1)}
      className="group flex flex-col bg-offwhite dark:bg-charcoal-light border border-charcoal/10 dark:border-offwhite/10 shadow-soft hover:shadow-lift transition-shadow duration-300"
    >
      <div className="relative aspect-[4/5] w-full overflow-hidden bg-blush-soft dark:bg-charcoal">
        {product.imageUrl && (
          <img
            src={`${ASSET_URL}${product.imageUrl}`}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
          />
        )}

        <span
          className={`absolute top-3 left-3 text-[10px] uppercase tracking-[0.1em] px-2.5 py-1 ${
            product.category === 'Neuf' ? 'bg-gold text-charcoal' : 'bg-blush text-charcoal'
          }`}
        >
          {product.category}
        </span>

        {/* Voile au survol (écrans avec souris) */}
        <div className="absolute inset-0 hidden [@media(hover:hover)]:flex flex-col items-center justify-center gap-3 bg-charcoal/65 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-300">
          <button
            onClick={onEdit}
            className="w-40 bg-gold text-charcoal py-2.5 text-xs uppercase tracking-[0.1em] hover:bg-gold-deep transition-colors"
          >
            Modifier
          </button>
          <DeleteButton key={resetKey} variant="overlay" onConfirm={onDelete} />
        </div>
      </div>

      <div className="p-4">
        <p className="font-medium truncate">{product.name}</p>
        <p className="text-sm text-gold-deep dark:text-gold mt-1">{formatPrice(product.price)}</p>
        {details && <p className="text-xs text-charcoal/50 dark:text-offwhite/50 mt-1">{details}</p>}
      </div>

      {/* Écrans tactiles : pas de survol possible, les actions restent visibles */}
      <div className="flex [@media(hover:hover)]:hidden items-center justify-between px-4 pb-4">
        <button
          onClick={onEdit}
          className="text-xs uppercase tracking-[0.1em] py-2 px-3 border border-charcoal/15 dark:border-offwhite/20 hover:border-gold transition-colors"
        >
          Modifier
        </button>
        <DeleteButton onConfirm={onDelete} />
      </div>
    </div>
  );
}