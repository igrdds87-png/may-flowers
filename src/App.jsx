import React, { useState, useEffect, useMemo } from 'react';
import { Instagram, MapPin } from 'lucide-react';
import FallingFlowers from './components/FallingFlowers';
import Header from './components/Header';
import Hero from './components/Hero';
import ProductCard from './components/ProductCard';
import ProductModal from './components/ProductModal';
import CartDrawer from './components/CartDrawer';
import AdminPanel from './components/AdminPanel';
import {
  INITIAL_PRODUCTS,
  INITIAL_ADDONS,
  INITIAL_CATEGORIES,
  INITIAL_SETTINGS,
  STORAGE_KEYS,
  loadFromStorage,
  saveToStorage,
} from './data/initialData';

export default function App() {
  const [products, setProducts] = useState(() =>
    loadFromStorage(STORAGE_KEYS.PRODUCTS, INITIAL_PRODUCTS)
  );
  const [addons, setAddons] = useState(() =>
    loadFromStorage(STORAGE_KEYS.ADDONS, INITIAL_ADDONS)
  );
  const [categories, setCategories] = useState(() =>
    loadFromStorage(STORAGE_KEYS.CATEGORIES, INITIAL_CATEGORIES)
  );
  const [settings, setSettings] = useState(() => {
    const saved = loadFromStorage(STORAGE_KEYS.SETTINGS, INITIAL_SETTINGS);
    if (saved.whatsapp === '5596999999999') {
      return { ...saved, whatsapp: INITIAL_SETTINGS.whatsapp };
    }
    return saved;
  });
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

  // Sync localStorage
  useEffect(() => saveToStorage(STORAGE_KEYS.PRODUCTS, products), [products]);
  useEffect(() => saveToStorage(STORAGE_KEYS.ADDONS, addons), [addons]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CATEGORIES, categories), [categories]);
  useEffect(() => saveToStorage(STORAGE_KEYS.SETTINGS, settings), [settings]);
  useEffect(() => saveToStorage(STORAGE_KEYS.CART, cart), [cart]);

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

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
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
    setProducts(INITIAL_PRODUCTS);
    setAddons(INITIAL_ADDONS);
    setCategories(INITIAL_CATEGORIES);
    setSettings(INITIAL_SETTINGS);
  };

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
      />
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1C1E] relative">
      {/* Subtle Falling Flowers Background Layer */}
      <FallingFlowers />

      <Header
        categories={categories}
        activeCategory={activeCategory}
        onSelectCategory={setActiveCategory}
        cartCount={cartCount}
        onOpenCart={() => setIsCartOpen(true)}
      />

      <main className="relative z-10">
        <Hero />

        {/* Catalog Section */}
        <section
          id="catalogo"
          className="max-w-7xl mx-auto px-4 sm:px-8 py-12 sm:py-20 border-t border-[#1C1C1E]/8"
        >
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2 sm:gap-4 mb-8 sm:mb-14">
            <div>
              <p className="text-[10px] sm:text-[11px] uppercase tracking-[0.26em] text-[#C5A059] mb-1.5 sm:mb-2">
                Curadoria Floral
              </p>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#1C1C1E] font-normal">
                {activeCategory === 'Todos'
                  ? 'Nossa Coleção'
                  : activeCategory}
              </h2>
            </div>
            <p className="text-xs text-[#1C1C1E]/55">
              {visibleProducts.length}{' '}
              {visibleProducts.length === 1 ? 'peça disponível' : 'peças disponíveis'}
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
                  onQuickAdd={(prod) =>
                    handleAddToCart({ product: prod, addons: [], quantity: 1 })
                  }
                />
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Editorial Footer */}
      <footer className="relative z-10 border-t border-[#1C1C1E]/10 mt-8 sm:mt-10">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 py-12 sm:py-16 flex flex-col items-center text-center space-y-5 sm:space-y-6">
          <p className="font-editorial text-2xl tracking-[0.26em] text-[#1C1C1E]">
            MAY FLOWERS
          </p>

          <p className="text-xs text-[#1C1C1E]/60 max-w-md leading-relaxed">
            Flores eternas realistas feitas com carinho para celebrar histórias que merecem durar para sempre.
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
        addons={addons}
        onClose={() => setSelectedProduct(null)}
        onAddToCart={handleAddToCart}
      />

      {/* Cart Drawer */}
      <CartDrawer
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        items={cart}
        onUpdateQuantity={handleUpdateCartQuantity}
        onRemoveItem={handleRemoveCartItem}
        whatsappNumber={settings.whatsapp}
      />
    </div>
  );
}
