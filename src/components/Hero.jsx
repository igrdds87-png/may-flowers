import React from 'react';
import { ArrowDown } from 'lucide-react';

export default function Hero() {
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
              Alta Floricultura Permanente
            </p>

            <h1 className="font-editorial text-4xl sm:text-6xl lg:text-[64px] leading-[1.06] text-[#1C1C1E] font-normal tracking-tight">
              Flores Eternas Realistas
            </h1>

            <p className="text-sm sm:text-base text-[#1C1C1E]/70 font-light max-w-md mx-auto lg:mx-0 leading-relaxed">
              Entregas em Macapá e região. Composições artesanais que preservam a
              beleza, o toque e a sofisticação das flores por anos.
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

              <span className="text-[11px] uppercase tracking-[0.2em] text-[#1C1C1E]/50">
                @may_flowers_mcp
              </span>
            </div>
          </div>

          {/* Editorial Main Photo */}
          <div className="lg:col-span-6">
            <div className="relative max-w-[260px] sm:max-w-lg mx-auto">
              <div className="aspect-[4/5] w-full overflow-hidden bg-white">
                <img
                  src="./images/hero-editorial.jpg"
                  alt="Arranjo de flores eternas realistas May Flowers"
                  className="w-full h-full object-cover object-center transition-transform duration-700 hover:scale-[1.02]"
                />
              </div>
              <div className="mt-3 flex items-center justify-between text-[11px] uppercase tracking-[0.18em] text-[#1C1C1E]/50">
                <span>Coleção Assinatura</span>
                <span>Feito para durar</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
