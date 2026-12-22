import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { Instagram, MapPin, MessageCircle } from 'lucide-react';
import FallingFlowers from './components/FallingFlowers';
import Intro from './components/Intro';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import { STORAGE_KEYS, loadFromStorage, saveToStorage, getProductAvailability } from './data/initialData';
import { useCatalog, DEFAULT_CATALOG } from './lib/useCatalog';
import { formatBRL, sanitizePhone } from './utils/format';

export default function App() {
  const { catalog, status, saveState, update, reload } = useCatalog();
  const { products, addons, categories, settings } = catalog;
  const setProducts = (v) => update('products', v);
  const setAddons = (v) => update('addons', v);
  const setCategories = (v) => update('categories', v);
  const setSettings = (v) => update('settings', v);
  const [cart, setCart] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CART, [])
  );

  const [activeCategory, setActiveCategory] = useState('Todos');
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isAdminRoute, setIsAdminRoute] = useState(
    () =>
      window.location.pathname === '/admin' ||
      window.location.hash === '#/admin'
  );

  useEffect(() => saveToStorage(STORAGE_KEYS.CART, cart), [cart]);

  // A abertura aparece uma vez por visita, e nunca no painel.
  const [intro, setIntro] = useState(() => {
    try { return !sessionStorage.getItem('mf_intro'); } catch { return true; }
  });
  const endIntro = useCallback(() => {
    try { sessionStorage.setItem('mf_intro', '1'); } catch { /* navegação privada */ }
    setIntro(false);
  }, []);

  // Com produto ou sacola abertos, o "voltar" do celular fecha a janela em vez de sair do site.
  const overlayOpen = Boolean(selectedProduct) || isCartOpen;
  useEffect(() => {
    document.body.style.overflow = overlayOpen ? 'hidden' : '';
    if (overlayOpen && !window.history.state?.overlay) window.history.pushState({ overlay: true }, '');
    else if (!overlayOpen && window.history.state?.overlay) window.history.back();
  }, [overlayOpen]);
  useEffect(() => {
    const close = () => {
      setSelectedProduct(null);
      setIsCartOpen(false);
    };
    window.addEventListener('popstate', close);
    return () => window.removeEventListener('popstate', close);
  }, []);

  // Reset activeCategory if it was removed in admin
  useEffect(() => {
    if (activeCategory !== 'Todos' && !categories.includes(activeCategory)) {
      setActiveCategory('Todos');
    }
  }, [categories, activeCategory]);

  // Listen to hash/popstate for /admin
  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(
        window.location.pathname === '/admin' ||
          window.location.hash === '#/admin'
      );
    };
    window.addEventListener('hashchange', syncRoute);
    window.addEventListener('popstate', syncRoute);
    return () => {
      window.removeEventListener('hashchange', syncRoute);
      window.removeEventListener('popstate', syncRoute);
    };
  }, []);

  const openAdmin = () => {
    window.location.hash = '#/admin';
    setIsAdminRoute(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const closeAdmin = () => {
    if (window.location.hash === '#/admin') {
      window.history.replaceState(null, '', '/');
    }
    setIsAdminRoute(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const visibleProducts = useMemo(() => {
    return products
      .filter((p) => p.status !== 'Pausado')
      .filter((p) =>
        activeCategory === 'Todos' ? true : p.category === activeCategory
      );
  }, [products, activeCategory]);

  // A sacola segue o catálogo atual: preço novo vale, item retirado sai.
  const cartItems = useMemo(() => {
    if (status !== 'ready') return [];
    return cart.flatMap((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product || product.status === 'Pausado' || !getProductAvailability(product).available) {
        return [];
      }
      return [{
        ...item,
        name: product.name,
        price: Number(product.price),
        image: product.image,
        addons: (item.addons || []).flatMap((a) => addons.filter((x) => x.id === a.id)),
      }];
    });
  }, [cart, products, addons, status]);

  const cartCount = useMemo(
    () => cartItems.reduce((sum, item) => sum + item.quantity, 0),
    [cartItems]
  );

  const handleAddToCart = ({ product, addons: chosenAddons = [], quantity = 1 }) => {
    const addonIds = chosenAddons
      .map((a) => a.id)
      .sort()
      .join(',');
    const cartKey = `${product.id}__${addonIds}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          productId: product.id,
          name: product.name,
          price: Number(product.price),
          image: product.image,
          addons: chosenAddons,
          quantity,
        },
      ];
    });
    setIsCartOpen(true);
  };

  const handleUpdateCartQuantity = (cartKey, nextQty) => {
    if (nextQty <= 0) {
      setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
      return;
    }
    setCart((prev) =>
      prev.map((item) =>
        item.cartKey === cartKey ? { ...item, quantity: nextQty } : item
      )
    );
  };

  const handleRemoveCartItem = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  const handleResetDefaults = () => {
    setProducts(DEFAULT_CATALOG.products);
    setAddons(DEFAULT_CATALOG.addons);
    setCategories(DEFAULT_CATALOG.categories);
    setSettings(DEFAULT_CATALOG.settings);
  };

  if (intro && !isAdminRoute && status !== 'error') {
    return <Intro ready={status === 'ready'} onDone={endIntro} />;
  }

  if (status !== 'ready') {
    return (
      <div className="min-h-screen bg-[#FAF7F2] text-[#1C1C1E] flex flex-col items-center justify-center gap-4 px-6 text-center">
        <p className="font-editorial text-2xl tracking-[0.26em]">MAY FLOWERS</p>
        {status === 'loading' ? (
          <p className="text-xs text-[#1C1C1E]/55">Carregando a coleção...</p>
        ) : (
          <>
            <p className="text-sm">Não foi possível carregar a coleção agora.</p>
            <button
              type="button"
              onClick={reload}
              className="text-xs uppercase tracking-[0.2em] text-[#6D1D3A] underline underline-offset-4"
            >
              Tentar novamente
            </button>
          </>
        )}
      </div>
    );
  }

  if (isAdminRoute) {
    return (
      <AdminPanel
        products={products}
        setProducts={setProducts}
        addons={addons}
        setAddons={setAddons}
        categories={categories}
        setCategories={setCategories}
        settings={settings}
        setSettings={setSettings}
        onResetDefaults={handleResetDefaults}
        onBackToStore={closeAdmin}
        saveState={saveState}
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1C1E] relative">
      {/* Subtle Falling Flowers Background Layer */}
      <FallingFlowers />

      {settings.notice && (
        <p className="relative z-10 bg-[#6D1D3A] text-white text-center text-xs tracking-[0.08em] px-4 py-2">{settings.notice}</p>
      )}

      <Header
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="relative z-10">
        <Hero home={settings.home} />

        {/* Catalog Section */}
        {activeCategory === 'Todos' && [['isNew', settings.home?.newTitle || 'Novidades'], ['bestSeller', settings.home?.bestTitle || 'Mais vendidos']].map(([flag, title]) => {
          const list = products.filter((p) => p[flag] && p.status === 'Ativo');
          return list.length > 0 && (
            <section key={flag} aria-label={title} className="max-w-7xl mx-auto px-4 sm:px-8 pt-12 sm:pt-16">
              <h2 className="font-editorial text-3xl sm:text-4xl mb-6">{title}</h2>
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-10">
                {list.map((product) => (
                  <ProductCard key={product.id} product={product} onOpenDetails={setSelectedProduct} />
                ))}
              </div>
            </section>
          );
        })}

        <section
          id="catalogo"
          className="scroll-mt-24 sm:scroll-mt-32 max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-20 border-t border-[#1C1C1E]/8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-8 sm:mb-14">
            <div>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C5A059] mb-1.5 sm:mb-2">
                Nossos arranjos
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#1C1C1E] font-normal">
                {activeCategory === 'Todos'
                  ? 'Escolha o seu'
                  : activeCategory}
              </h2>
            </div>
            <p className="text-xs text-[#1C1C1E]/55">
              {visibleProducts.length}{' '}
              {visibleProducts.length === 1 ? 'modelo' : 'modelos'}
            </p>
          </div>

          {visibleProducts.length === 0 ? (
            <div className="py-16 sm:py-20 text-center space-y-3">
              <p className="font-editorial text-2xl text-[#1C1C1E]">
                Nenhum arranjo encontrado nesta categoria
              </p>
              <button
                type="button"
                onClick={() => setActiveCategory('Todos')}
                className="text-xs uppercase tracking-[0.2em] text-[#6D1D3A] underline underline-offset-4"
              >
                Ver toda a coleção
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-x-4 sm:gap-x-8 gap-y-10 sm:gap-y-14">
              {visibleProducts.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  onOpenDetails={setSelectedProduct}
                />
              ))}
            </div>
          )}
        </section>

        <section aria-label="Como encomendar" className="max-w-3xl mx-auto px-5 py-12 text-center">
          <h2 className="font-editorial text-2xl sm:text-3xl mb-8">Como encomendar</h2>
          <ol className="grid sm:grid-cols-3 gap-8">
            {[
              ['Escolha', 'Toque no arranjo que gostou e veja os detalhes.'],
              ['Envie', 'Informe o endereço e mande o pedido pelo WhatsApp.'],
              ['Combine', 'Tamanho, valor final e prazo são acertados com a May.'],
            ].map(([title, text], index) => (
              <li key={title}>
                <p className="font-editorial text-3xl text-[#C5A059]">{index + 1}</p>
                <p className="mt-1 text-[11px] uppercase tracking-[0.18em] text-[#6D1D3A]">{title}</p>
                <p className="mt-2 text-sm font-light text-[#1C1C1E]/70">{text}</p>
              </li>
            ))}
          </ol>
        </section>
        {(settings.delivery || []).length > 0 && (
          <section id="entrega" aria-label="Entrega" className="max-w-xl mx-auto px-5 py-12">
            <h2 className="font-editorial text-2xl sm:text-3xl text-center mb-2">Quanto custa a entrega</h2>
            <p className="text-center text-sm font-light text-[#1C1C1E]/70 mb-6">Em outros bairros, o valor é combinado no WhatsApp.</p>
            <ul className="grid sm:grid-cols-2 sm:gap-x-10">
              {settings.delivery.map((z) => (
                <li key={z.id} className="flex justify-between border-b border-[#1C1C1E]/10 py-2.5 text-sm">
                  <span>{z.name}</span>
                  <span className="text-[#6D1D3A] font-medium">{formatBRL(z.price)}</span>
                </li>
              ))}
            </ul>
          </section>
        )}

        <section aria-label="Contato" className="px-5 pb-14 text-center">
          <h2 className="font-editorial text-2xl sm:text-3xl mb-2">Ficou com dúvida?</h2>
          <p className="text-sm font-light text-[#1C1C1E]/70 mb-5">Pergunte sobre tamanhos, cores e prazos.</p>
          <a
            href={`https://wa.me/${sanitizePhone(settings.whatsapp)}?text=${encodeURIComponent('Olá, May! Vim pelo site e tenho uma dúvida.')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2.5 px-8 py-3.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em]"
          >
            <MessageCircle className="w-4 h-4 stroke-[1.75]" />
            Falar com a May
          </a>
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="relative z-10 border-t border-[#1C1C1E]/10 mt-8 sm:mt-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 flex flex-col items-center text-center space-y-5 sm:space-y-6">
          <p className="font-editorial text-2xl tracking-[0.26em] text-[#1C1C1E]">
            MAY FLOWERS
          </p>

          <p className="text-xs text-[#1C1C1E]/60 max-w-md leading-relaxed">
            Flores que não murcham, feitas com carinho em Macapá.
          </p>

          <div className="flex flex-wrap items-center justify-center gap-6 text-xs text-[#1C1C1E]/75">
            <a
              href="https://instagram.com/may_flowers_mcp"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 hover:text-[#6D1D3A] transition-colors"
            >
              <Instagram className="w-3.5 h-3.5 stroke-[1.5]" />
              {settings.instagram}
            </a>
            <span className="inline-flex items-center gap-1.5 text-[#1C1C1E]/60">
              <MapPin className="w-3.5 h-3.5 stroke-[1.5]" />
              {settings.city}
            </span>
          </div>

          <div className="pt-4 flex items-center gap-4 text-[11px] text-[#1C1C1E]/40">
            <span>© {new Date().getFullYear()} May Flowers</span>
            <span>•</span>
            <button
              type="button"
              onClick={openAdmin}
              className="hover:text-[#6D1D3A] transition-colors"
            >
              Área Administrativa
            </button>
          </div>
        </div>
      </footer>

      {/* Product Details Modal */}
      <ProductModal
        product={selectedProduct}
        addons={addons.filter((a) => !(selectedProduct?.hiddenAddons || []).includes(a.id))}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cartItems}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        whatsappNumber={settings.whatsapp}
        zones={settings.delivery || []}
      />
    </div>
  );
}
