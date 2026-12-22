import React from 'react';
import { formatBRL } from '../utils/format';
import { getProductAvailability } from '../data/initialData';

export default function ProductCard({ product, onOpenDetails }) {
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
          className={`w-full h-full ${product.fit === 'contain' ? 'object-contain' : 'object-cover'} object-center transition-transform duration-700 group-hover:scale-[1.03] ${
            !availability.available ? 'opacity-65 grayscale-[25%]' : ''
          }`}
        />

        {/* Minimalist status tag */}
        <span
          className={`absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 sm:py-1 text-[9px] sm:text-[10px] uppercase tracking-[0.14em] sm:tracking-[0.18em] backdrop-blur-sm ${badgeClass}`}
        >
          {availability.available ? 'Sob encomenda' : availability.label}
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
          <div className="mt-2 cursor-pointer" onClick={() => onOpenDetails(product)}>
            <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#6D1D3A]">A partir de</p>
            <p className="font-editorial text-2xl sm:text-3xl leading-tight text-[#6D1D3A]">{formatBRL(product.price)}</p>
            <p className="mt-1 text-[11px] sm:text-xs font-medium text-[#1C1C1E]/80">Tamanhos variados</p>
          </div>
        </div>

      </div>
    </article>
  );
}
