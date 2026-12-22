import React from 'react';
import { ShoppingBag, Instagram } from 'lucide-react';

export default function Header({
  categories = [],
  activeCategory,
  onSelectCategory,
  cartCount,
  onOpenCart,
}) {
  const navCategories = ['Todos', ...categories];

  return (
    <header className="sticky top-0 z-30 bg-[#FAF7F2]/92 backdrop-blur-md border-b border-[#1C1C1E]/8">
      <div className="max-w-7xl mx-auto px-4 sm:px-8">
        {/* Top Row: Minimalist editorial logo & bag */}
        <div className="flex items-center justify-between h-14 sm:h-20">
          <a
            href="https://instagram.com/may_flowers_mcp"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram da May Flowers"
            className="inline-flex items-center gap-2 py-2 pr-2 text-[11px] uppercase tracking-[0.18em] text-[#6D1D3A]"
          >
            <Instagram className="w-5 h-5 stroke-[1.5]" />
            <span className="hidden sm:inline">Instagram</span>
          </a>

          <a
            href="#inicio"
            onClick={(e) => {
              e.preventDefault();
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-editorial text-xl sm:text-[28px] tracking-[0.24em] sm:tracking-[0.26em] text-[#1C1C1E] hover:text-[#6D1D3A] transition-colors"
          >
            MAY FLOWERS
          </a>

          <button
            type="button"
            onClick={onOpenCart}
            aria-label="Abrir sacola de compras"
            className="relative inline-flex items-center gap-2 text-xs uppercase tracking-[0.18em] text-[#1C1C1E] hover:text-[#6D1D3A] transition-colors py-2 pl-2"
          >
            <span className="hidden sm:inline">Sacola</span>
            <ShoppingBag className="w-5 h-5 sm:w-[18px] sm:h-[18px] stroke-[1.5]" />
            {cartCount > 0 && (
              <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] px-1 rounded-full bg-[#6D1D3A] text-white text-[10px] font-medium leading-none">
                {cartCount}
              </span>
            )}
          </button>
        </div>

        {/* Category Filter Bar */}
        <nav
          aria-label="Categorias de produtos"
          className="flex items-center sm:justify-center gap-5 sm:gap-10 overflow-x-auto no-scrollbar pb-3 pt-0.5"
        >
          {navCategories.map((category) => {
            const isActive = activeCategory === category;
            return (
              <button
                key={category}
                type="button"
                onClick={() => {
                  onSelectCategory(category);
                  // Espera a tela redesenhar antes de rolar até os produtos.
                  if (category !== 'Todos' || window.scrollY > 100) {
                    setTimeout(() => document.getElementById('catalogo')?.scrollIntoView(), 50);
                  }
                }}
                className={`whitespace-nowrap text-[11px] uppercase tracking-[0.18em] sm:tracking-[0.2em] pb-1 transition-all border-b ${
                  isActive
                    ? 'text-[#6D1D3A] border-[#6D1D3A] font-medium'
                    : 'text-[#1C1C1E]/60 border-transparent hover:text-[#1C1C1E]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
}
