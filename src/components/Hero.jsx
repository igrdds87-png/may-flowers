import React from 'react';
import { ArrowDown } from 'lucide-react';

export default function Hero({ home = {} }) {
  const scrollToCatalog = () => {
    const el = document.getElementById('catalogo');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="inicio" className="relative z-10 pt-10 pb-16 sm:pt-16 sm:pb-24">
      <div className="max-w-7xl mx-auto px-5 sm:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Editorial Copy */}
          <div className="lg:col-span-6 space-y-6 sm:space-y-8 text-center lg:text-left">
            <p className="text-[11px] uppercase tracking-[0.28em] text-[#C5A059] font-medium">
              Feitas à mão em Macapá
            </p>

            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[64px] leading-[1.06] text-[#1C1C1E] font-normal tracking-tight">
              {home.title || 'Flores que não murcham'}
            </h1>

            <p className="text-sm sm:text-base text-[#1C1C1E]/70 font-light max-w-md mx-auto lg:mx-0 leading-relaxed">
              {home.text || 'Buquês e arranjos de flores eternas, por encomenda, com entrega em Macapá e região.'}
            </p>

            <div className="pt-2 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-5">
              <button
                type="button"
                onClick={scrollToCatalog}
                className="inline-flex items-center justify-center gap-3 px-9 py-3.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.22em] hover:bg-[#54142B] transition-colors"
              >
                Ver Catálogo
                <ArrowDown className="w-3.5 h-3.5 stroke-[1.5]" />
              </button>

              <a
                href="https://instagram.com/may_flowers_mcp"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] uppercase tracking-[0.2em] text-[#6D1D3A] underline underline-offset-4 py-2"
              >
                @may_flowers_mcp
              </a>
            </div>
          </div>

          {/* Editorial Main Photo */}
          <div className="lg:col-span-6">
            <div className="relative max-w-[260px] sm:max-w-lg mx-auto">
              <div className="aspect-[4/5] w-full overflow-hidden bg-white">
                <img
                  src={home.image || './images/hero-editorial.jpg'}
                  alt="Arranjo de flores eternas realistas May Flowers"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#1C1C1E]/50">
                <span>Flores eternas</span>
                <span>Duram anos</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
