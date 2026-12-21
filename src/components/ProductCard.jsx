import React from 'react';
import { Plus } from 'lucide-react';
import { formatBRL } from '../utils/format';
import { getProductAvailability } from '../data/initialData';

export default function ProductCard({ product, onOpenDetails, onQuickAdd }) {
  const availability = getProductAvailability(product);

  const badgeClass =
    availability.tone === 'ready'
      ? 'bg-white/90 text-[#1C1C1E]'
      : availability.tone === 'order'
      ? 'bg-[#FAF7F2]/95 text-[#6D1D3A]'
      : 'bg-[#1C1C1E]/80 text-white';

  return (
    <article className="group flex flex-col">
      {/* 4:5 Editorial Photo */}
      <div
        role="button"
        tabIndex={0}
        onClick={() => onOpenDetails(product)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onOpenDetails(product);
          }
        }}
        className="relative aspect-[4/5] w-full overflow-hidden bg-white cursor-pointer"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full h-full object-cover object-center transition-transform duration-700 group-hover:scale-[1.03] ${
            !availability.available ? 'opacity-65 grayscale-[25%]' : ''
          }`}
        />

        {/* Minimalist status tag */}
        <span
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] backdrop-blur-sm ${badgeClass}`}
        >
          {availability.label}
        </span>

        {product.featured && availability.available && (
          <span className="hidden sm:inline-block absolute top-3 right-3 px-2 py-1 text-[10px] uppercase tracking-[0.16em] text-[#C5A059] bg-white/90 backdrop-blur-sm">
            Destaque
          </span>
        )}
      </div>

      {/* Product Info */}
      <div className="pt-3 sm:pt-4 flex flex-col flex-1 justify-between gap-2.5 sm:gap-3">
        <div>
          <p className="text-[9px] sm:text-[10px] uppercase tracking-[0.18em] text-[#1C1C1E]/45 mb-0.5 sm:mb-1">
            {product.category}
          </p>
          <button
            type="button"
            onClick={() => onOpenDetails(product)}
            className="text-left font-editorial text-lg sm:text-[22px] leading-snug text-[#1C1C1E] group-hover:text-[#6D1D3A] transition-colors line-clamp-2"
          >
            {product.name}
          </button>
          <p className="mt-1 text-xs sm:text-sm font-normal text-[#1C1C1E]/85">
            A partir de {formatBRL(product.price)}
          </p>
        </div>

        <div className="flex items-center gap-2 pt-0.5">
          <button
            type="button"
            disabled={!availability.available}
            onClick={() => onQuickAdd(product)}
            className={`flex-1 inline-flex items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-3 sm:px-4 text-[10px] sm:text-[11px] uppercase tracking-[0.16em] sm:tracking-[0.18em] transition-colors ${
              availability.available
                ? 'bg-[#6D1D3A] text-white hover:bg-[#54142B] active:bg-[#54142B]'
                : 'bg-[#1C1C1E]/10 text-[#1C1C1E]/40 cursor-not-allowed'
            }`}
          >
            {availability.available ? (
              <>
                <Plus className="w-3.5 h-3.5 stroke-[1.75]" />
                {availability.tone === 'order' ? 'Encomendar' : 'Adicionar'}
              </>
            ) : (
              'Indisponível'
            )}
          </button>
        </div>
      </div>
    </article>
  );
}
