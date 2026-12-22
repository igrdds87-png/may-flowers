import React, { useState, useEffect } from 'react';
import { X, Plus, Minus, Check } from 'lucide-react';
import { formatBRL } from '../utils/format';
import { getProductAvailability } from '../data/initialData';

export default function ProductModal({ product, addons, onClose, onAddToCart }) {
  const [selectedAddonIds, setSelectedAddonIds] = useState([]);
  const [quantity, setQuantity] = useState(1);

  useEffect(() => {
    setSelectedAddonIds([]);
    setQuantity(1);
  }, [product?.id]);

  useEffect(() => {
    if (!product) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [product, onClose]);

  if (!product) return null;

  const availability = getProductAvailability(product);
  const selectedAddons = addons.filter((a) => selectedAddonIds.includes(a.id));
  const addonsUnitSum = selectedAddons.reduce((sum, a) => sum + Number(a.price), 0);
  const totalPrice = (Number(product.price) + addonsUnitSum) * quantity;

  const toggleAddon = (id) => {
    setSelectedAddonIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleConfirm = () => {
    if (!availability.available) return;
    onAddToCart({
      product,
      addons: selectedAddons,
      quantity,
    });
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#1C1C1E]/45 backdrop-blur-[2px] p-0 sm:p-6"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="relative w-full max-w-3xl max-h-[92vh] overflow-y-auto bg-[#FAF7F2] sm:grid sm:grid-cols-12 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Fechar detalhes"
          className="absolute top-4 right-4 z-10 w-9 h-9 flex items-center justify-center bg-white/90 text-[#1C1C1E] hover:text-[#6D1D3A] transition-colors"
        >
          <X className="w-4 h-4 stroke-[1.5]" />
        </button>

        {/* Image */}
        <div className="sm:col-span-5 bg-white">
          <div className="aspect-[4/5] sm:h-full w-full overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className={`w-full h-full ${product.fit === 'contain' ? 'object-contain' : 'object-cover'} object-center`}
            />
          </div>
        </div>

        {/* Content */}
        <div className="sm:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-4">
            <div className="flex items-center gap-3 text-[10px] uppercase tracking-[0.2em]">
              <span className="text-[#1C1C1E]/50">{product.category}</span>
              {product.category && <span className="text-[#C5A059]">•</span>}
              <span
                className={
                  availability.available ? 'text-[#6D1D3A] font-medium' : 'text-[#1C1C1E]/50'
                }
              >
                {availability.available ? 'Sob encomenda' : availability.label}
              </span>
            </div>

            <div>
              <h2 className="font-editorial text-3xl text-[#1C1C1E] leading-tight">
                {product.name}
              </h2>
              <div className="mt-3 border-l-2 border-[#6D1D3A] bg-white px-4 py-3">
                <p className="text-[11px] uppercase tracking-[0.18em] font-semibold text-[#6D1D3A]">A partir de</p>
                <p className="font-editorial text-4xl leading-tight text-[#6D1D3A]">{formatBRL(product.price)}</p>
                <p className="mt-1 text-sm font-medium text-[#1C1C1E]">Tamanhos variados</p>
                <p className="text-xs text-[#1C1C1E]/65">O valor final depende do tamanho escolhido.</p>
              </div>
            </div>

            <p className="text-sm text-[#1C1C1E]/75 font-light leading-relaxed whitespace-pre-line">
              {product.description}
            </p>

            {availability.available && (
              <p className="text-sm text-[#6D1D3A]">Feito por encomenda. O prazo de entrega é combinado com a May no WhatsApp.</p>
            )}

            {/* Optional Add-ons */}
            {addons.length > 0 && availability.available && (
              <div className="pt-3 border-t border-[#1C1C1E]/10 space-y-2.5">
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#1C1C1E]/70">
                  Personalize com Adicionais
                </p>
                <div className="space-y-2">
                  {addons.map((addon) => {
                    const checked = selectedAddonIds.includes(addon.id);
                    return (
                      <label
                        key={addon.id}
                        className={`flex items-center justify-between gap-3 p-3 cursor-pointer transition-colors border ${
                          checked
                            ? 'bg-white border-[#6D1D3A]/40'
                            : 'bg-white/60 border-[#1C1C1E]/8 hover:bg-white'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleAddon(addon.id)}
                            className="sr-only"
                          />
                          <span
                            className={`w-4 h-4 flex items-center justify-center border transition-colors ${
                              checked
                                ? 'bg-[#6D1D3A] border-[#6D1D3A] text-white'
                                : 'border-[#1C1C1E]/30 bg-white'
                            }`}
                          >
                            {checked && <Check className="w-3 h-3 stroke-[2.5]" />}
                          </span>
                          {addon.image && <img src={addon.image} alt="" className="w-14 h-14 object-cover bg-white shrink-0" />}
                          <span className="text-xs sm:text-sm text-[#1C1C1E]">
                            + {addon.name}
                          </span>
                        </div>
                        <span className="text-xs font-medium text-[#6D1D3A] whitespace-nowrap">
                          + {formatBRL(addon.price)}
                        </span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* Quantity & CTA */}
          <div className="pt-4 border-t border-[#1C1C1E]/10 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            {availability.available && (
              <div className="inline-flex items-center justify-between border border-[#1C1C1E]/15 bg-white px-2 h-11 sm:w-28">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                  className="p-1.5 text-[#1C1C1E]/70 hover:text-[#6D1D3A]"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="text-sm font-medium">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                  className="p-1.5 text-[#1C1C1E]/70 hover:text-[#6D1D3A]"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              disabled={!availability.available}
              onClick={handleConfirm}
              className={`sm:flex-1 shrink-0 min-h-[48px] py-3 px-4 sm:px-6 text-[11px] uppercase tracking-[0.2em] transition-colors ${
                availability.available
                  ? 'bg-[#6D1D3A] text-white hover:bg-[#54142B]'
                  : 'bg-[#1C1C1E]/15 text-[#1C1C1E]/45 cursor-not-allowed'
              }`}
            >
              {availability.available
                ? `Encomendar • a partir de ${formatBRL(totalPrice)}`
                : 'Produto Esgotado'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
