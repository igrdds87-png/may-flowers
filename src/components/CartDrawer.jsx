import React, { useState, useEffect } from 'react';
import { X, Trash2, Plus, Minus, MessageCircle, ShoppingBag } from 'lucide-react';
import { formatBRL, buildWhatsAppUrl } from '../utils/format';
import { locate } from '../lib/location';

export default function CartDrawer({
  isOpen,
  onClose,
  items,
  onUpdateQuantity,
  onRemoveItem,
  whatsappNumber,
  zones = [],
}) {
  const [customer, setCustomer] = useState({
    name: '',
    neighborhood: '',
    otherNeighborhood: '',
    address: '',
    mapUrl: '',
    date: '',
    cardMessage: '',
  });
  const [error, setError] = useState('');
  const [locating, setLocating] = useState(false);
  const [locationNote, setLocationNote] = useState('');
  const now = new Date();
  const today = new Date(now.getTime() - now.getTimezoneOffset() * 60000)
    .toISOString()
    .slice(0, 10);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const subtotal = items.reduce((sum, item) => {
    const addonsSum = (item.addons || []).reduce((aSum, a) => aSum + Number(a.price), 0);
    return sum + (Number(item.price) + addonsSum) * item.quantity;
  }, 0);

  const zone = zones.find((z) => z.name === customer.neighborhood);
  const fee = zone ? Number(zone.price) : 0;

  const useMyLocation = async () => {
    setLocating(true);
    setLocationNote('');
    try {
      const found = await locate(zones);
      setCustomer((c) => ({
        ...c,
        mapUrl: found.mapUrl,
        neighborhood: found.zone || c.neighborhood,
        address: c.address || found.road,
      }));
      setLocationNote(
        found.zone
          ? `Localização anexada. Confira se o bairro é ${found.zone} e complete o número.`
          : 'Localização anexada. Agora escolha o bairro e complete o endereço.'
      );
    } catch {
      setLocationNote('Não consegui pegar a localização. Preencha o endereço normalmente.');
    } finally {
      setLocating(false);
    }
  };

  const handleCheckout = (e) => {
    e.preventDefault();
    if (items.length === 0) return;
    const other = customer.neighborhood === 'Outro bairro';
    const neighborhood = other ? customer.otherNeighborhood.trim() : customer.neighborhood.trim();
    if (!customer.name.trim() || !neighborhood || !customer.address.trim()) {
      setError('Por favor, informe seu nome, o bairro e o endereço.');
      return;
    }
    if (customer.date && customer.date < today) {
      setError('Escolha uma data de hoje em diante.');
      return;
    }
    setError('');
    const url = buildWhatsAppUrl({
      phone: whatsappNumber,
      items,
      customer: { ...customer, neighborhood },
      total: subtotal + fee,
      fee: zone ? fee : null,
    });
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-[#1C1C1E]/40 backdrop-blur-[2px]"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Sacola de compras"
    >
      <div
        className="w-full max-w-md bg-[#FAF7F2] h-full flex flex-col shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-[#1C1C1E]/10">
          <div>
            <h2 className="font-editorial text-2xl text-[#1C1C1E]">Sua Sacola</h2>
            <p className="text-[11px] uppercase tracking-[0.18em] text-[#1C1C1E]/50">
              Pedido via WhatsApp
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar sacola"
            className="p-2 text-[#1C1C1E]/70 hover:text-[#6D1D3A] transition-colors"
          >
            <X className="w-5 h-5 stroke-[1.5]" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {items.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center py-16 space-y-4">
              <ShoppingBag className="w-8 h-8 stroke-[1.2] text-[#1C1C1E]/30" />
              <p className="font-editorial text-2xl text-[#1C1C1E]">
                Sua sacola está vazia
              </p>
              <p className="text-xs text-[#1C1C1E]/60 max-w-xs leading-relaxed">
                Explore nossa curadoria de flores eternas realistas e escolha o presente ideal.
              </p>
            </div>
          ) : (
            <>
              {/* Cart Items */}
              <ul className="divide-y divide-[#1C1C1E]/10">
                {items.map((item) => {
                  const addonsSum = (item.addons || []).reduce(
                    (sum, a) => sum + Number(a.price),
                    0
                  );
                  const lineTotal = (Number(item.price) + addonsSum) * item.quantity;

                  return (
                    <li key={item.cartKey} className="py-4 first:pt-0 flex gap-4">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-16 h-20 object-cover bg-white shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="font-editorial text-lg leading-snug text-[#1C1C1E]">
                            {item.name}
                          </h3>
                          <button
                            type="button"
                            onClick={() => onRemoveItem(item.cartKey)}
                            aria-label={`Remover ${item.name}`}
                            className="text-[#1C1C1E]/40 hover:text-[#6D1D3A] transition-colors p-0.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        {item.addons && item.addons.length > 0 && (
                          <p className="mt-1 text-[11px] text-[#6D1D3A]/85 leading-relaxed">
                            + {item.addons.map((a) => a.name).join(', ')}
                          </p>
                        )}

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex items-center border border-[#1C1C1E]/15 bg-white">
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.cartKey, item.quantity - 1)
                              }
                              aria-label="Diminuir"
                              className="px-2 py-1 text-[#1C1C1E]/70 hover:text-[#6D1D3A]"
                            >
                              <Minus className="w-3 h-3" />
                            </button>
                            <span className="px-2 text-xs font-medium">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() =>
                                onUpdateQuantity(item.cartKey, item.quantity + 1)
                              }
                              aria-label="Aumentar"
                              className="px-2 py-1 text-[#1C1C1E]/70 hover:text-[#6D1D3A]"
                            >
                              <Plus className="w-3 h-3" />
                            </button>
                          </div>

                          <span className="text-sm font-medium text-[#1C1C1E]">
                            {formatBRL(lineTotal)}
                          </span>
                        </div>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {/* Checkout Form */}
              <form
                id="whatsapp-checkout-form"
                onSubmit={handleCheckout}
                className="pt-4 border-t border-[#1C1C1E]/10 space-y-4"
              >
                <p className="text-[11px] uppercase tracking-[0.2em] text-[#1C1C1E]/65">
                  Detalhes para Entrega
                </p>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                    Seu Nome *
                  </label>
                  <input
                    type="text"
                    required
                    value={customer.name}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, name: e.target.value }))
                    }
                    placeholder="Ex: Maria Silva"
                    className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm text-[#1C1C1E] placeholder:text-[#1C1C1E]/35 focus:outline-none focus:border-[#6D1D3A]"
                  />
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    onClick={useMyLocation}
                    disabled={locating}
                    className="w-full py-3 border border-[#6D1D3A]/40 bg-white text-[11px] uppercase tracking-[0.18em] text-[#6D1D3A] disabled:opacity-50"
                  >
                    {locating ? 'Localizando...' : 'Entregar onde estou agora'}
                  </button>
                  <p className="text-[11px] text-[#1C1C1E]/50">Se for presente para outro lugar, digite o endereço de quem vai receber. Mapa: OpenStreetMap.</p>
                  {locationNote && <p role="status" className="text-xs text-[#1C1C1E]/70">{locationNote}</p>}
                  {customer.mapUrl && (
                    <a href={customer.mapUrl} target="_blank" rel="noopener noreferrer" className="text-xs underline text-[#6D1D3A]">
                      Conferir no Google Maps
                    </a>
                  )}
                </div>

                {customer.neighborhood === 'Outro bairro' && (
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      Qual bairro? * (frete a combinar)
                    </label>
                    <input
                      type="text"
                      required
                      value={customer.otherNeighborhood}
                      onChange={(e) => setCustomer((c) => ({ ...c, otherNeighborhood: e.target.value }))}
                      className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                    Endereço *
                  </label>
                  <input
                    type="text"
                    required
                    autoComplete="street-address"
                    value={customer.address}
                    onChange={(e) => setCustomer((c) => ({ ...c, address: e.target.value }))}
                    placeholder="Rua, número e ponto de referência"
                    className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      Bairro (Macapá/região) *
                    </label>
                    {zones.length > 0 ? (
                      <select
                        required
                        value={customer.neighborhood}
                        onChange={(e) => setCustomer((c) => ({ ...c, neighborhood: e.target.value }))}
                        className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm"
                      >
                        <option value="">Escolha o bairro</option>
                        {zones.map((z) => (
                          <option key={z.id} value={z.name}>{z.name} ({formatBRL(z.price)})</option>
                        ))}
                        <option value="Outro bairro">Outro bairro (frete a combinar)</option>
                      </select>
                    ) : (
                    <input
                      type="text"
                      required
                      value={customer.neighborhood}
                      onChange={(e) =>
                        setCustomer((c) => ({ ...c, neighborhood: e.target.value }))
                      }
                      placeholder="Ex: Centro, Buritizal"
                      className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm text-[#1C1C1E] placeholder:text-[#1C1C1E]/35 focus:outline-none focus:border-[#6D1D3A]"
                    />
                    )}
                  </div>
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      Data desejada
                    </label>
                    <input
                      type="date"
                      min={today}
                      value={customer.date}
                      onChange={(e) =>
                        setCustomer((c) => ({ ...c, date: e.target.value }))
                      }
                      className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm text-[#1C1C1E] focus:outline-none focus:border-[#6D1D3A]"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                    Recado do Cartão (opcional)
                  </label>
                  <textarea
                    rows={2}
                    value={customer.cardMessage}
                    onChange={(e) =>
                      setCustomer((c) => ({ ...c, cardMessage: e.target.value }))
                    }
                    placeholder="Escreva uma dedicatória especial..."
                    className="w-full bg-white border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm text-[#1C1C1E] placeholder:text-[#1C1C1E]/35 focus:outline-none focus:border-[#6D1D3A] resize-none"
                  />
                </div>

                {error && <p className="text-xs text-[#6D1D3A]">{error}</p>}
              </form>
            </>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div className="px-6 py-5 border-t border-[#1C1C1E]/10 bg-white space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs uppercase tracking-[0.18em] text-[#1C1C1E]/60">
                {zone ? 'Total com entrega' : 'Subtotal (frete a combinar)'}
              </span>
              <span className="font-editorial text-2xl text-[#1C1C1E]">
                {formatBRL(subtotal + fee)}
              </span>
            </div>

            <button
              type="submit"
              form="whatsapp-checkout-form"
              className="w-full inline-flex items-center justify-center gap-2.5 py-3.5 px-6 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B] transition-colors"
            >
              <MessageCircle className="w-4 h-4 stroke-[1.75]" />
              Finalizar Pedido no WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
