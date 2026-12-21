import React, { useState, useEffect } from 'react';
import { supabase, checkIsAdmin, uploadPhoto } from '../lib/supabase';
import { compressImage } from '../lib/image';
import {
  ArrowLeft,
  Lock,
  Plus,
  Pencil,
  Trash2,
  Upload,
  Star,
  Package,
  Sparkles,
  Settings,
  Tag,
  Check,
  RotateCcw,
} from 'lucide-react';
import { formatBRL } from '../utils/format';

// A May entra só com usuário e senha; o Supabase exige formato de e-mail por dentro.
const toLoginEmail = (value) => {
  const user = value.trim().toLowerCase();
  return user.includes('@') ? user : `${user}@mayflowers.local`;
};

const PRODUCT_STATUSES = ['Ativo', 'Pausado', 'Esgotado'];

export default function AdminPanel({
  products,
  setProducts,
  addons,
  setAddons,
  categories,
  setCategories,
  settings,
  setSettings,
  onResetDefaults,
  onBackToStore,
  saveState,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState('');
  const [nextPassword, setNextPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');
  const [passwordNotice, setPasswordNotice] = useState('');
  const [activeTab, setActiveTab] = useState('produtos');

  const defaultCategory = categories[0] || 'Buquês';

  // Product form state
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    id: '',
    name: '',
    price: '',
    category: defaultCategory,
    description: '',
    stock: 1,
    status: 'Ativo',
    featured: false,
    image: '',
  });
  const [showProductForm, setShowProductForm] = useState(false);

  // Addon form state
  const [addonName, setAddonName] = useState('');
  const [addonPrice, setAddonPrice] = useState('');

  // Category form state
  const [newCategoryName, setNewCategoryName] = useState('');
  const [categoryError, setCategoryError] = useState('');

  // Settings form state
  const [whatsappInput, setWhatsappInput] = useState(settings.whatsapp);
  const [newPinInput, setNewPinInput] = useState(settings.pin);
  const [savedNotice, setSavedNotice] = useState('');

  // Mantém a May logada entre uma visita e outra.
  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session && (await checkIsAdmin().catch(() => false))) setUnlocked(true);
    });
  }, []);

  const handleLogin = async (e) => {
    e.preventDefault();
    setSigningIn(true);
    setPinError('');
    try {
      const { error } = await supabase.auth.signInWithPassword({ email: toLoginEmail(email), password });
      if (error) {
        setPinError('Usuário ou senha incorretos.');
      } else if (await checkIsAdmin()) {
        setUnlocked(true);
        setPassword('');
      } else {
        await supabase.auth.signOut();
        setPinError('Esta conta não tem acesso ao painel.');
      }
    } catch {
      setPinError('Não foi possível entrar. Verifique a conexão.');
    } finally {
      setSigningIn(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (nextPassword.length < 8) {
      setPasswordNotice('A nova senha precisa ter pelo menos 8 caracteres.');
      return;
    }
    if (nextPassword !== repeatPassword) {
      setPasswordNotice('As duas senhas não são iguais.');
      return;
    }
    setPasswordNotice('Salvando...');
    const { error } = await supabase.auth.updateUser({ password: nextPassword });
    if (error) {
      setPasswordNotice('Não foi possível trocar. Saia, entre de novo e tente outra vez.');
      return;
    }
    setNextPassword('');
    setRepeatPassword('');
    setPasswordNotice('Senha alterada.');
  };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(settings.pin)) {
      setUnlocked(true);
      setPinError('');
    } else {
      setPinError('PIN incorreto. Tente novamente.');
    }
  };

  const openNewProduct = () => {
    setEditingProduct(null);
    setProductForm({
      id: '',
      name: '',
      price: '',
      category: categories[0] || 'Buquês',
      description: '',
      stock: 1,
      status: 'Ativo',
      featured: false,
      image: '',
    });
    setShowProductForm(true);
  };

  const openEditProduct = (product) => {
    setEditingProduct(product.id);
    setProductForm({
      ...product,
      price: String(product.price),
      stock: String(product.stock),
    });
    setShowProductForm(true);
  };

  const handleImageUpload = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setUploadError('');
    try {
      const blob = await compressImage(file);
      let image;
      if (supabase) {
        image = await uploadPhoto(blob);
      } else {
        image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      }
      setProductForm((prev) => ({ ...prev, image }));
    } catch {
      setUploadError('Não consegui enviar essa foto. Tente outra ou verifique a conexão.');
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  const handleSaveProduct = (e) => {
    e.preventDefault();
    if (uploading || !productForm.name.trim() || !productForm.price) return;

    const payload = {
      id: editingProduct || `prod-${Date.now()}`,
      name: productForm.name.trim(),
      price: Math.max(0, Number(productForm.price) || 0),
      category: productForm.category || defaultCategory,
      description: productForm.description.trim(),
      stock: Math.max(0, parseInt(productForm.stock, 10) || 0),
      status: productForm.status,
      featured: Boolean(productForm.featured),
      image: productForm.image.trim() || './images/buque-lirios.jpg',
    };

    if (editingProduct) {
      setProducts((prev) => prev.map((p) => (p.id === editingProduct ? payload : p)));
    } else {
      setProducts((prev) => [payload, ...prev]);
    }
    setShowProductForm(false);
    setEditingProduct(null);
  };

  const handleDeleteProduct = (id) => {
    const product = products.find((p) => p.id === id);
    if (!window.confirm(`Excluir "${product?.name}"?`)) return;
    setProducts((prev) => prev.filter((p) => p.id !== id));
  };

  const handleAddAddon = (e) => {
    e.preventDefault();
    if (!addonName.trim() || addonPrice === '') return;
    setAddons((prev) => [
      ...prev,
      {
        id: `addon-${Date.now()}`,
        name: addonName.trim(),
        price: Math.max(0, Number(addonPrice) || 0),
      },
    ]);
    setAddonName('');
    setAddonPrice('');
  };

  const handleDeleteAddon = (id) => {
    setAddons((prev) => prev.filter((a) => a.id !== id));
  };

  const handleAddCategory = (e) => {
    e.preventDefault();
    const cleaned = newCategoryName.trim();
    if (!cleaned) return;
    if (
      cleaned.toLowerCase() === 'todos' ||
      categories.some((c) => c.toLowerCase() === cleaned.toLowerCase())
    ) {
      setCategoryError('Essa categoria já existe.');
      return;
    }
    setCategories((prev) => [...prev, cleaned]);
    setNewCategoryName('');
    setCategoryError('');
  };

  const handleDeleteCategory = (cat) => {
    if (categories.length <= 1) {
      setCategoryError('Mantenha pelo menos uma categoria ativa.');
      return;
    }
    if (products.some((p) => p.category === cat)) {
      setCategoryError('Há produtos nessa categoria. Mude-os de categoria antes de removê-la.');
      return;
    }
    setCategoryError('');
    setCategories((prev) => prev.filter((c) => c !== cat));
  };

  const handleSaveSettings = (e) => {
    e.preventDefault();
    const cleanPin = String(newPinInput || '').trim();
    if (!supabase && cleanPin.length < 4) {
      setSavedNotice('O PIN deve ter pelo menos 4 dígitos.');
      return;
    }
    setSettings((prev) => ({
      ...prev,
      whatsapp: whatsappInput.replace(/\D/g, '') || prev.whatsapp,
      ...(supabase ? {} : { pin: cleanPin }),
    }));
    setSavedNotice('Configurações salvas.');
    setTimeout(() => setSavedNotice(''), 3000);
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center px-5 py-12 relative z-10">
        <div className="w-full max-w-sm bg-white p-8 sm:p-10 border border-[#1C1C1E]/10 space-y-6">
          <div className="text-center space-y-2">
            <div className="inline-flex items-center justify-center w-10 h-10 rounded-full bg-[#FAF7F2] text-[#6D1D3A] mx-auto">
              <Lock className="w-4 h-4 stroke-[1.5]" />
            </div>
            <h1 className="font-editorial text-3xl text-[#1C1C1E]">
              Painel May Flowers
            </h1>
            <p className="text-xs text-[#1C1C1E]/55">
              Acesso da administradora
            </p>
          </div>

          {supabase ? (
          <form onSubmit={handleLogin} className="space-y-4">
            <input type="text" required autoComplete="username" autoCapitalize="none" autoCorrect="off" placeholder="Usuário" value={email}
              onChange={(e) => setEmail(e.target.value)} className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-4 py-3 text-base text-[#1C1C1E] focus:outline-none focus:border-[#6D1D3A]" />
            <input type="password" required autoComplete="current-password" placeholder="Senha" value={password}
              onChange={(e) => setPassword(e.target.value)} className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-4 py-3 text-base text-[#1C1C1E] focus:outline-none focus:border-[#6D1D3A]" />
            {pinError && <p className="text-xs text-[#6D1D3A] text-center">{pinError}</p>}
            <button type="submit" disabled={signingIn}
              className="w-full py-3 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.22em] hover:bg-[#54142B] disabled:opacity-60">
              {signingIn ? 'Entrando...' : 'Entrar no Painel'}
            </button>
          </form>
          ) : (
          <form onSubmit={handlePinSubmit} className="space-y-4">
            <input
              type="password"
              inputMode="numeric"
              value={pinInput}
              onChange={(e) => setPinInput(e.target.value)}
              placeholder="PIN"
              autoFocus
              className="w-full text-center tracking-[0.4em] bg-[#FAF7F2] border border-[#1C1C1E]/15 px-4 py-3 text-base text-[#1C1C1E] focus:outline-none focus:border-[#6D1D3A]"
            />
            {pinError && (
              <p className="text-xs text-[#6D1D3A] text-center">{pinError}</p>
            )}
            <button
              type="submit"
              className="w-full py-3 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.22em] hover:bg-[#54142B] transition-colors"
            >
              Entrar no Painel
            </button>
          </form>
          )}

          <button
            type="button"
            onClick={onBackToStore}
            className="w-full inline-flex items-center justify-center gap-2 text-[11px] uppercase tracking-[0.18em] text-[#1C1C1E]/55 hover:text-[#6D1D3A] transition-colors pt-2"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Voltar para a Loja
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#FAF7F2] relative z-10 pb-16">
      {/* Admin Top Bar */}
      <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md border-b border-[#1C1C1E]/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 h-14 sm:h-16 flex items-center justify-between">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onBackToStore}
              className="inline-flex items-center gap-1.5 text-[11px] uppercase tracking-[0.16em] text-[#1C1C1E]/65 hover:text-[#6D1D3A] transition-colors"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Vitrine
            </button>
            <span className="text-[#1C1C1E]/20">|</span>
            <span className="font-editorial text-lg sm:text-xl tracking-[0.14em] text-[#1C1C1E]">
              ADMIN MAY FLOWERS
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              supabase?.auth.signOut();
              setUnlocked(false);
              setPinInput('');
            }}
            className="text-[11px] uppercase tracking-[0.18em] text-[#1C1C1E]/55 hover:text-[#6D1D3A]"
          >
            Sair
          </button>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 sm:px-8 pt-6 sm:pt-8 space-y-6 sm:space-y-8">
        {!supabase && (
          <p className="text-xs border border-[#6D1D3A]/30 bg-white p-3 text-[#6D1D3A]">
            Modo local: as alterações aparecem somente neste aparelho. Os clientes não as veem.
          </p>
        )}
        {supabase && saveState && (
          <p role="status" className="text-xs text-[#6D1D3A]">
            {saveState === 'saving' && 'Salvando...'}
            {saveState === 'saved' && 'Alterações publicadas no site.'}
            {saveState === 'error' &&
              'NÃO foi salvo. Verifique a conexão, saia, entre de novo e repita a alteração.'}
          </p>
        )}

        {/* Tabs */}
        <div className="flex items-center gap-5 sm:gap-7 border-b border-[#1C1C1E]/10 overflow-x-auto no-scrollbar">
          {[
            { id: 'produtos', label: 'Produtos', icon: Package },
            { id: 'categorias', label: 'Categorias', icon: Tag },
            { id: 'adicionais', label: 'Adicionais', icon: Sparkles },
            { id: 'config', label: 'Configurações', icon: Settings },
          ].map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`inline-flex items-center gap-2 pb-3 text-[11px] sm:text-xs uppercase tracking-[0.18em] border-b-2 transition-colors whitespace-nowrap ${
                  active
                    ? 'border-[#6D1D3A] text-[#6D1D3A] font-medium'
                    : 'border-transparent text-[#1C1C1E]/55 hover:text-[#1C1C1E]'
                }`}
              >
                <Icon className="w-3.5 h-3.5 stroke-[1.5]" />
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* TAB: PRODUTOS */}
        {activeTab === 'produtos' && (
          <section className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="font-editorial text-2xl sm:text-3xl text-[#1C1C1E]">
                  Catálogo de Produtos
                </h2>
                <p className="text-xs text-[#1C1C1E]/60 mt-0.5">
                  {products.length} produtos cadastrados • alterações salvas automaticamente
                </p>
              </div>
              <button
                type="button"
                onClick={openNewProduct}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 sm:py-2.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B] transition-colors"
              >
                <Plus className="w-3.5 h-3.5" />
                Novo Produto
              </button>
            </div>

            {showProductForm && (
              <form
                onSubmit={handleSaveProduct}
                className="bg-white border border-[#1C1C1E]/10 p-5 sm:p-8 space-y-5"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-editorial text-2xl text-[#1C1C1E]">
                    {editingProduct ? 'Editar Produto' : 'Cadastrar Produto'}
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowProductForm(false)}
                    className="text-xs uppercase tracking-[0.16em] text-[#1C1C1E]/50 hover:text-[#1C1C1E]"
                  >
                    Cancelar
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      Nome do Produto *
                    </label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, name: e.target.value }))
                      }
                      placeholder="Ex: Buquê de Rosas Eternas"
                      className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                        Preço (R$) *
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        required
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, price: e.target.value }))
                        }
                        placeholder="85.00"
                        className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                      />
                    </div>
                    <div>
                      <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                        Estoque (0 = Encomenda)
                      </label>
                      <input
                        type="number"
                        min="0"
                        value={productForm.stock}
                        onChange={(e) =>
                          setProductForm((p) => ({ ...p, stock: e.target.value }))
                        }
                        className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      Categoria
                    </label>
                    <select
                      value={productForm.category}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, category: e.target.value }))
                      }
                      className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                    >
                      {categories.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      Status
                    </label>
                    <select
                      value={productForm.status}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, status: e.target.value }))
                      }
                      className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                    >
                      {PRODUCT_STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Image URL or Upload */}
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-end">
                  <div className="sm:col-span-8">
                    <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                      URL da Foto ou Upload do Celular
                    </label>
                    <input
                      type="text"
                      value={productForm.image}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, image: e.target.value }))
                      }
                      placeholder="https://... ou ./images/buque-lirios.jpg"
                      className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                    />
                  </div>
                  <div className="sm:col-span-4">
                    <label className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 border border-[#1C1C1E]/20 bg-[#FAF7F2] text-xs uppercase tracking-[0.16em] text-[#1C1C1E] hover:border-[#6D1D3A] hover:text-[#6D1D3A] cursor-pointer transition-colors">
                      <Upload className="w-3.5 h-3.5" />
                      {uploading ? 'Enviando...' : 'Enviar Foto'}
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageUpload}
                        className="sr-only"
                      />
                    </label>
                  </div>
                </div>

                {uploadError && <p className="text-xs text-[#6D1D3A]">{uploadError}</p>}

                <div>
                  <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                    Descrição
                  </label>
                  <textarea
                    rows={3}
                    value={productForm.description}
                    onChange={(e) =>
                      setProductForm((p) => ({ ...p, description: e.target.value }))
                    }
                    placeholder="Descreva os detalhes do arranjo..."
                    className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                  />
                </div>

                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                  <label className="inline-flex items-center gap-2.5 cursor-pointer text-sm text-[#1C1C1E]">
                    <input
                      type="checkbox"
                      checked={productForm.featured}
                      onChange={(e) =>
                        setProductForm((p) => ({ ...p, featured: e.target.checked }))
                      }
                      className="accent-[#6D1D3A] w-4 h-4"
                    />
                    Marcar como Destaque na Vitrine
                  </label>

                  <button
                    type="submit"
                    disabled={uploading}
                    className="px-7 py-3 sm:py-2.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B] transition-colors"
                  >
                    Salvar Produto
                  </button>
                </div>
              </form>
            )}

            {/* Products List */}
            <div className="bg-white border border-[#1C1C1E]/10 divide-y divide-[#1C1C1E]/8">
              {products.map((product) => (
                <div
                  key={product.id}
                  className="p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3.5 sm:gap-4">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-14 h-16 object-cover bg-[#FAF7F2] shrink-0"
                    />
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <h3 className="font-editorial text-xl text-[#1C1C1E]">
                          {product.name}
                        </h3>
                        {product.featured && (
                          <Star className="w-3.5 h-3.5 text-[#C5A059] fill-[#C5A059]" />
                        )}
                      </div>
                      <p className="text-xs text-[#1C1C1E]/60 mt-0.5">
                        {product.category} • {formatBRL(product.price)} • Estoque:{' '}
                        {product.stock} •{' '}
                        <span
                          className={
                            product.status === 'Ativo'
                              ? 'text-[#6D1D3A] font-medium'
                              : 'text-[#1C1C1E]/45'
                          }
                        >
                          {product.status}
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <button
                      type="button"
                      onClick={() => openEditProduct(product)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 sm:py-1.5 border border-[#1C1C1E]/15 text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E] hover:border-[#6D1D3A] hover:text-[#6D1D3A] transition-colors"
                    >
                      <Pencil className="w-3 h-3" />
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDeleteProduct(product.id)}
                      aria-label={`Excluir ${product.name}`}
                      className="p-2 border border-[#1C1C1E]/15 text-[#1C1C1E]/55 hover:border-[#6D1D3A] hover:text-[#6D1D3A] transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: CATEGORIAS */}
        {activeTab === 'categorias' && (
          <section className="space-y-6 max-w-2xl">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#1C1C1E]">
                Categorias da Loja
              </h2>
              <p className="text-xs text-[#1C1C1E]/60 mt-0.5">
                Adicione ou remova categorias exibidas no menu da vitrine e no cadastro de produtos.
              </p>
            </div>

            <form
              onSubmit={handleAddCategory}
              className="bg-white border border-[#1C1C1E]/10 p-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                value={newCategoryName}
                onChange={(e) => {
                  setNewCategoryName(e.target.value);
                  setCategoryError('');
                }}
                placeholder="Nova categoria (ex: Box de Luxo, Orquídeas)"
                className="flex-1 bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
              />
              <button
                type="submit"
                className="px-5 py-3 sm:py-2.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B] transition-colors"
              >
                Adicionar
              </button>
            </form>

            {categoryError && (
              <p className="text-xs text-[#6D1D3A]">{categoryError}</p>
            )}

            <div className="bg-white border border-[#1C1C1E]/10 divide-y divide-[#1C1C1E]/8">
              {categories.map((cat) => (
                <div
                  key={cat}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <span className="text-sm font-medium text-[#1C1C1E]">{cat}</span>
                  <button
                    type="button"
                    onClick={() => handleDeleteCategory(cat)}
                    aria-label={`Remover categoria ${cat}`}
                    className="p-2 text-[#1C1C1E]/45 hover:text-[#6D1D3A] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: ADICIONAIS */}
        {activeTab === 'adicionais' && (
          <section className="space-y-6 max-w-2xl">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#1C1C1E]">
                Adicionais Opcionais
              </h2>
              <p className="text-xs text-[#1C1C1E]/60 mt-0.5">
                Itens extras exibidos no modal do produto que somam ao valor final.
              </p>
            </div>

            <form
              onSubmit={handleAddAddon}
              className="bg-white border border-[#1C1C1E]/10 p-5 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                value={addonName}
                onChange={(e) => setAddonName(e.target.value)}
                placeholder="Nome do adicional (ex: Ferrero Rocher)"
                className="flex-1 bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
              />
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={addonPrice}
                onChange={(e) => setAddonPrice(e.target.value)}
                placeholder="Valor (R$)"
                className="sm:w-32 bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
              />
              <button
                type="submit"
                className="px-5 py-3 sm:py-2.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B] transition-colors"
              >
                Adicionar
              </button>
            </form>

            <div className="bg-white border border-[#1C1C1E]/10 divide-y divide-[#1C1C1E]/8">
              {addons.map((addon) => (
                <div
                  key={addon.id}
                  className="px-5 py-4 flex items-center justify-between gap-4"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1C1C1E]">
                      + {addon.name}
                    </p>
                    <p className="text-xs text-[#6D1D3A]">
                      {formatBRL(addon.price)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteAddon(addon.id)}
                    aria-label={`Remover ${addon.name}`}
                    className="p-2 text-[#1C1C1E]/45 hover:text-[#6D1D3A] transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* TAB: CONFIGURAÇÕES */}
        {activeTab === 'config' && (
          <section className="space-y-6 max-w-xl">
            <div>
              <h2 className="font-editorial text-2xl sm:text-3xl text-[#1C1C1E]">
                Configurações da Loja
              </h2>
              <p className="text-xs text-[#1C1C1E]/60 mt-0.5">
                Configure o WhatsApp que receberá os pedidos e as demais preferências.
              </p>
            </div>

            <form
              onSubmit={handleSaveSettings}
              className="bg-white border border-[#1C1C1E]/10 p-5 sm:p-6 space-y-5"
            >
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                  Número do WhatsApp (com DDI e DDD)
                </label>
                <input
                  type="text"
                  value={whatsappInput}
                  onChange={(e) => setWhatsappInput(e.target.value)}
                  placeholder="559684378422"
                  className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
                <p className="text-[11px] text-[#1C1C1E]/50 mt-1">
                  Link gerado: wa.me/{whatsappInput.replace(/\D/g, '') || '559684378422'}
                </p>
              </div>

              {!supabase && (
              <div>
                <label className="block text-[11px] uppercase tracking-[0.14em] text-[#1C1C1E]/60 mb-1.5">
                  PIN de Acesso do Painel (mínimo 4 dígitos)
                </label>
                <input
                  type="text"
                  inputMode="numeric"
                  value={newPinInput}
                  onChange={(e) => setNewPinInput(e.target.value)}
                  placeholder="1234"
                  className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
              </div>
              )}

              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2">
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3 sm:py-2.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B] transition-colors"
                >
                  <Check className="w-3.5 h-3.5" />
                  Salvar Alterações
                </button>

                {savedNotice && (
                  <span className="text-xs text-[#6D1D3A]">{savedNotice}</span>
                )}
              </div>
            </form>

            {supabase && (
              <form onSubmit={handleChangePassword} className="bg-white border border-[#1C1C1E]/10 p-5 sm:p-6 space-y-4">
                <h3 className="font-editorial text-xl text-[#1C1C1E]">Alterar senha</h3>
                <input type="password" autoComplete="new-password" placeholder="Nova senha" value={nextPassword}
                  onChange={(e) => setNextPassword(e.target.value)} className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]" />
                <input type="password" autoComplete="new-password" placeholder="Repita a nova senha" value={repeatPassword}
                  onChange={(e) => setRepeatPassword(e.target.value)} className="w-full bg-[#FAF7F2] border border-[#1C1C1E]/15 px-3.5 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]" />
                {passwordNotice && <p role="status" className="text-xs text-[#6D1D3A]">{passwordNotice}</p>}
                <button type="submit" className="px-6 py-3 sm:py-2.5 bg-[#6D1D3A] text-white text-[11px] uppercase tracking-[0.2em] hover:bg-[#54142B]">
                  Salvar nova senha
                </button>
              </form>
            )}

            <div className="pt-4 border-t border-[#1C1C1E]/10">
              <button
                type="button"
                onClick={() => {
                  if (window.confirm("Isso apaga as alterações do catálogo. Continuar?")) onResetDefaults();
                }}
                className="inline-flex items-center gap-2 text-xs text-[#1C1C1E]/55 hover:text-[#6D1D3A] transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Restaurar catálogo e configurações iniciais de demonstração
              </button>
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
