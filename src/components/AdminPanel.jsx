import React, { useState, useEffect } from 'react';
import { supabase, checkIsAdmin, uploadPhoto } from '../lib/supabase';
import { compressImage } from '../lib/image';
import { formatBRL } from '../utils/format';

// A May entra só com usuário e senha; o Supabase exige formato de e-mail por dentro.
const toLoginEmail = (value) => {
  const user = value.trim().toLowerCase();
  return user.includes('@') ? user : `${user}@mayflowers.local`;
};

const INPUT = 'w-full bg-white border border-[#1C1C1E]/20 px-4 py-3.5 text-base focus:outline-none focus:border-[#6D1D3A]';
const PRIMARY = 'w-full py-4 px-5 bg-[#6D1D3A] text-white text-sm uppercase tracking-[0.14em] disabled:opacity-40';
const SECONDARY = 'w-full py-4 px-5 bg-white border border-[#1C1C1E]/20 text-sm uppercase tracking-[0.14em]';
const CARD = 'bg-white border border-[#1C1C1E]/10 p-4';

// Aceita "85", "85,50", "R$ 90" e "1.250,00".
const money = (v) => {
  let t = String(v).replace(/[^\d.,]/g, '');
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  return Number(t) || 0;
};
const plain = (v) => String(v).normalize('NFD').replace(/[\u0300-\u036f]/g, '').trim().toLowerCase();
const newId = (p) => `${p}-${Date.now()}`;

const SITUATIONS = [
  { id: 'encomenda', title: 'Disponível para encomenda', help: 'Aparece no site e o cliente pode pedir.' },
  { id: 'esgotado', title: 'Esgotado', help: 'Aparece no site, mas não dá para pedir.' },
  { id: 'escondido', title: 'Esconder do site', help: 'Ninguém vê. Você pode mostrar depois.' },
];

const situationOf = (p) =>
  p.status === 'Pausado' ? 'escondido' : p.status === 'Esgotado' ? 'esgotado' : 'encomenda';

const fromSituation = (situation) => ({
  status: situation === 'escondido' ? 'Pausado' : situation === 'esgotado' ? 'Esgotado' : 'Ativo',
  stock: 0,
});

function Field({ label, help, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="block text-base font-medium">{label}</span>
      {help && <span className="block text-sm text-[#1C1C1E]/60">{help}</span>}
      {children}
    </label>
  );
}

// Troca um item de lugar com o vizinho.
const move = (list, index, step) => {
  const next = [...list];
  [next[index], next[index + step]] = [next[index + step], next[index]];
  return next;
};

function Arrows({ index, total, label, onMove }) {
  const style = 'px-4 py-2 border border-[#1C1C1E]/20 bg-white text-base disabled:opacity-25';
  return (
    <div className="flex gap-2">
      <button type="button" className={style} disabled={index === 0} aria-label={`Subir ${label}`} onClick={() => onMove(-1)}>↑</button>
      <button type="button" className={style} disabled={index === total - 1} aria-label={`Descer ${label}`} onClick={() => onMove(1)}>↓</button>
    </div>
  );
}

// Botão que escolhe uma foto do celular, envia e devolve o endereço dela.
function PhotoButton({ label, onPhoto, className = SECONDARY }) {
  const [state, setState] = useState('');
  const pick = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setState('sending');
    try {
      const blob = await compressImage(file);
      const image = supabase
        ? await uploadPhoto(blob)
        : await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
      onPhoto(image);
      setState('');
    } catch {
      setState('error');
    } finally {
      input.value = '';
    }
  };
  return (
    <div>
      <label className={`${className} block text-center cursor-pointer`}>
        {state === 'sending' ? 'Enviando a foto...' : label}
        <input type="file" accept="image/*" className="sr-only" disabled={state === 'sending'} onChange={pick} />
      </label>
      {state === 'error' && <p role="alert" className="text-sm text-[#6D1D3A] mt-1">Não consegui enviar. Veja a internet e tente de novo.</p>}
    </div>
  );
}

const SHELVES = [
  { flag: 'isNew', key: 'newTitle', fallback: 'Novidades' },
  { flag: 'bestSeller', key: 'bestTitle', fallback: 'Mais vendidos' },
];

function Showcase({ products, setProducts, settings, setSettings }) {
  const saved = settings.home || {};
  const [home, setHome] = useState(saved);
  const patch = (id, change) => setProducts((prev) => prev.map((p) => (p.id === id ? { ...p, ...change } : p)));
  const saveHome = (change) => setSettings((prev) => ({ ...prev, home: { ...(prev.home || {}), ...change } }));
  const field = (name, label, placeholder) => (
    <Field label={label}>
      <input className={INPUT} maxLength={name === 'text' ? 160 : 45} value={home[name] || ''} placeholder={placeholder}
        onChange={(e) => setHome((h) => ({ ...h, [name]: e.target.value }))} />
    </Field>
  );

  return (
    <>
      <h1 className="font-editorial text-3xl">Página inicial</h1>

      <div className={`${CARD} space-y-3`}>
        <h2 className="text-lg font-medium">Foto de capa</h2>
        <img src={saved.image || './images/hero-editorial.jpg'} alt="Capa atual" className="w-40 mx-auto aspect-[4/5] object-cover" />
        <PhotoButton label="Trocar a foto de capa" onPhoto={(image) => saveHome({ image })} />
      </div>

      <form className={`${CARD} space-y-4`} onSubmit={(e) => {
        e.preventDefault();
        const { image, ...texts } = home;
        saveHome(texts);
      }}>
        <h2 className="text-lg font-medium">Textos</h2>
        <p className="text-sm text-[#1C1C1E]/60">Deixe em branco para usar o texto de sempre.</p>
        {field('title', 'Frase grande da capa', 'Flores que não murcham')}
        {field('text', 'Texto embaixo da frase', 'Buquês e arranjos de flores eternas...')}
        {SHELVES.map((s) => <React.Fragment key={s.key}>{field(s.key, `Nome da vitrine “${s.fallback}”`, s.fallback)}</React.Fragment>)}
        <button type="submit" className={PRIMARY}>Salvar textos</button>
      </form>

      {SHELVES.map(({ flag, key, fallback }) => {
        const title = saved[key] || fallback;
        const chosen = products.filter((p) => p[flag]);
        return (
          <section key={flag} aria-label={title} className={`${CARD} space-y-3`}>
            <h2 className="text-lg font-medium">{title} ({chosen.length})</h2>
            {chosen.map((p) => (
              <div key={p.id} className="flex gap-3 border-t border-[#1C1C1E]/10 pt-3">
                <img src={p.image} alt="" className="w-20 h-24 object-cover" />
                <div className="flex-1 space-y-2">
                  <p className="text-base">{p.name}{p.status === 'Pausado' ? ' (escondido, não aparece)' : p.status === 'Esgotado' ? ' (esgotado, não aparece)' : ''}</p>
                  <PhotoButton label="Trocar a foto" className="py-2 px-3 border border-[#1C1C1E]/20 text-sm" onPhoto={(image) => patch(p.id, { image, fit: undefined })} />
                  <button type="button" className="w-full py-2 px-3 border border-[#1C1C1E]/20 text-sm text-[#6D1D3A]" onClick={() => patch(p.id, { [flag]: false })}>Tirar daqui</button>
                </div>
              </div>
            ))}
            <select aria-label={`Colocar produto em ${title}`} className={INPUT} value="" onChange={(e) => e.target.value && patch(e.target.value, { [flag]: true })}>
              <option value="">+ Colocar um produto aqui</option>
              {products.filter((p) => !p[flag]).map((p) => <option key={p.id} value={p.id}>{p.name} — {formatBRL(p.price)}</option>)}
            </select>
          </section>
        );
      })}
    </>
  );
}

// Preço que dá para corrigir direto na lista.
function QuickPrice({ product, onSave }) {
  const [value, setValue] = useState(String(product.price));
  const changed = money(value) > 0 && money(value) !== Number(product.price);
  return (
    <form className="flex items-center gap-2" onSubmit={(e) => { e.preventDefault(); if (changed) onSave(money(value)); }}>
      <label className="text-sm text-[#1C1C1E]/60" htmlFor={`preco-${product.id}`}>R$</label>
      <input id={`preco-${product.id}`} aria-label={`Preço de ${product.name}`} inputMode="decimal" className="w-28 border border-[#1C1C1E]/20 px-3 py-2 text-base" value={value} onChange={(e) => setValue(e.target.value)} />
      {changed && <button type="submit" className="px-3 py-2 bg-[#6D1D3A] text-white text-sm">Salvar preço</button>}
    </form>
  );
}

function ProductWizard({ product, categories, addons, onSave, onCancel }) {
  const [step, setStep] = useState(0);
  const [form, setForm] = useState(() => ({
    name: product?.name || '',
    description: product?.description || '',
    price: product ? String(product.price) : '',
    category: product ? product.category || '' : categories[0],
    image: product?.image || '',
    featured: Boolean(product?.featured),
    bestSeller: Boolean(product?.bestSeller),
    isNew: Boolean(product?.isNew),
    situation: product ? situationOf(product) : 'encomenda',
    hiddenAddons: product?.hiddenAddons || [],
  }));
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');
  const set = (patch) => setForm((f) => ({ ...f, ...patch }));
  const steps = ['Foto', 'Nome e descrição', 'Preço', 'Conferir'];
  const ok = [Boolean(form.image), Boolean(form.name.trim()), money(form.price) > 0, true];

  const handlePhoto = async (e) => {
    const input = e.target;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const blob = await compressImage(file);
      const image = supabase
        ? await uploadPhoto(blob)
        : await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = reject;
            reader.readAsDataURL(blob);
          });
      set({ image, fit: undefined });
    } catch {
      setError('Não consegui enviar essa foto. Tente outra ou veja se está com internet.');
    } finally {
      setUploading(false);
      input.value = '';
    }
  };

  const save = () => {
    const { situation, ...rest } = form;
    onSave({
      ...product,
      ...rest,
      ...fromSituation(situation),
      id: product?.id || newId('prod'),
      name: form.name.trim(),
      description: form.description.trim(),
      price: money(form.price),
    });
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-sm text-[#6D1D3A]">Passo {step + 1} de {steps.length}</p>
        <h2 className="font-editorial text-3xl">{steps[step]}</h2>
        <div className="flex gap-1.5 mt-3">
          {steps.map((s, i) => (
            <span key={s} className={`h-1.5 flex-1 ${i <= step ? 'bg-[#6D1D3A]' : 'bg-[#1C1C1E]/10'}`} />
          ))}
        </div>
      </div>

      {step === 0 && (
        <div className="space-y-4">
          <p className="text-base">Tire a foto perto de uma janela, com fundo liso.</p>
          {form.image && <img src={form.image} alt="Foto escolhida" className="w-full max-w-xs mx-auto aspect-[4/5] object-cover" />}
          <label className={`${form.image ? SECONDARY : PRIMARY} block text-center cursor-pointer`}>
            {uploading ? 'Enviando a foto...' : form.image ? 'Trocar a foto' : 'Escolher foto do celular'}
            <input type="file" accept="image/*" className="sr-only" disabled={uploading} onChange={handlePhoto} />
          </label>
          {error && <p className="text-sm text-[#6D1D3A]">{error}</p>}
        </div>
      )}

      {step === 1 && (
        <div className="space-y-5">
          <Field label="Nome do produto">
            <input className={INPUT} value={form.name} placeholder="Ex: Buquê de Rosas" onChange={(e) => set({ name: e.target.value })} />
          </Field>
          <Field label="Descrição" help="Conte o que vem junto, as cores e o tamanho.">
            <textarea rows={4} className={INPUT} value={form.description} onChange={(e) => set({ description: e.target.value })} />
          </Field>
          <Field label="Categoria">
            <select className={INPUT} value={form.category} onChange={(e) => set({ category: e.target.value })}>
              <option value="">Sem categoria (só em Todos)</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
        </div>
      )}

      {step === 2 && (
        <div className="space-y-5">
          <Field label="Preço em reais" help="Só o número. Ex: 85 ou 85,50">
            <input className={INPUT} inputMode="decimal" value={form.price} placeholder="0,00" onChange={(e) => set({ price: e.target.value })} />
          </Field>
          <div className="space-y-2">
            <p className="text-base font-medium">Como está este produto?</p>
            {SITUATIONS.map((s) => (
              <button key={s.id} type="button" aria-pressed={form.situation === s.id} onClick={() => set({ situation: s.id })}
                className={`w-full text-left p-4 border-2 bg-white ${form.situation === s.id ? 'border-[#6D1D3A]' : 'border-[#1C1C1E]/10'}`}>
                <span className="block text-base font-medium">{form.situation === s.id ? '✓ ' : ''}{s.title}</span>
                <span className="block text-sm text-[#1C1C1E]/60">{s.help}</span>
              </button>
            ))}
          </div>
          {addons.length > 0 && (
            <div className="space-y-2">
              <p className="text-base font-medium">Quais extras oferecer neste produto?</p>
              {addons.map((a) => (
                <label key={a.id} className={`${CARD} flex items-center gap-3 text-base`}>
                  <input type="checkbox" className="w-5 h-5 accent-[#6D1D3A]" checked={!form.hiddenAddons.includes(a.id)}
                    onChange={(e) => set({ hiddenAddons: e.target.checked ? form.hiddenAddons.filter((id) => id !== a.id) : [...form.hiddenAddons, a.id] })} />
                  {a.name}
                </label>
              ))}
            </div>
          )}
        </div>
      )}

      {step === 3 && (
        <div className={`${CARD} space-y-3`}>
          <img src={form.image} alt="" className="w-full max-w-xs mx-auto aspect-[4/5] object-cover" />
          <p className="font-editorial text-2xl">{form.name}</p>
          <p className="text-lg text-[#6D1D3A]">{formatBRL(money(form.price))}</p>
          <p className="text-sm">{form.category || 'Sem categoria'} • {SITUATIONS.find((s) => s.id === form.situation).title}</p>
          <p className="text-sm text-[#1C1C1E]/70">{form.description}</p>
          <label className="flex items-center gap-3 text-base pt-2">
            <input type="checkbox" className="w-5 h-5 accent-[#6D1D3A]" checked={form.bestSeller} onChange={(e) => set({ bestSeller: e.target.checked })} />
            Mostrar em “Mais vendidos”
          </label>
          <label className="flex items-center gap-3 text-base pt-2">
            <input type="checkbox" className="w-5 h-5 accent-[#6D1D3A]" checked={form.isNew} onChange={(e) => set({ isNew: e.target.checked })} />
            Mostrar em “Novidades”
          </label>
        </div>
      )}

      <div className="space-y-2">
        {step < 3 ? (
          <button type="button" className={PRIMARY} disabled={!ok[step] || uploading} onClick={() => setStep(step + 1)}>Continuar</button>
        ) : (
          <button type="button" className={PRIMARY} onClick={save}>Publicar no site</button>
        )}
        {product && step < 3 && ok.every(Boolean) && (
          <button type="button" className={SECONDARY} disabled={uploading} onClick={save}>Salvar agora</button>
        )}
        <button type="button" className={SECONDARY} onClick={step === 0 ? onCancel : () => setStep(step - 1)}>
          {step === 0 ? 'Cancelar' : 'Voltar um passo'}
        </button>
      </div>
    </div>
  );
}

// Lista simples de "nome + valor", usada no frete e nos extras.
function PriceList({ items, onChange, nameLabel, valueLabel, addLabel, prefix, photos = false }) {
  const [name, setName] = useState('');
  const [value, setValue] = useState('');
  const [editing, setEditing] = useState(null);
  const [image, setImage] = useState('');
  const [warning, setWarning] = useState('');
  const reset = () => { setName(''); setValue(''); setImage(''); setEditing(null); setWarning(''); };
  const submit = (e) => {
    e.preventDefault();
    if (!name.trim() || value === '') return;
    if (!/\d/.test(value)) return setWarning('No valor, digite um número. Ex: 10 ou 10,50');
    if (items.some((i) => i.id !== editing && plain(i.name) === plain(name))) return setWarning('Já existe um com esse nome. Use o botão “Mudar” dele.');
    const item = { id: editing || newId(prefix), name: name.trim(), price: money(value), ...(image && { image }) };
    onChange(editing ? items.map((i) => (i.id === editing ? item : i)) : [...items, item]);
    reset();
  };
  return (
    <div className="space-y-4">
      <form onSubmit={submit} className={`${CARD} space-y-4`}>
        <Field label={nameLabel}><input required className={INPUT} value={name} onChange={(e) => setName(e.target.value)} /></Field>
        <Field label={valueLabel}><input required className={INPUT} inputMode="decimal" value={value} onChange={(e) => setValue(e.target.value)} /></Field>
        {photos && (
          <div className="space-y-2">
            <p className="text-base font-medium">Foto (se quiser)</p>
            {image && <img src={image} alt="Foto do extra" className="w-24 h-24 object-cover" />}
            <PhotoButton label={image ? 'Trocar a foto' : 'Escolher foto do celular'} onPhoto={setImage} />
            {image && <button type="button" className={SECONDARY} onClick={() => setImage('')}>Tirar a foto</button>}
          </div>
        )}
        <button type="submit" className={PRIMARY}>{editing ? 'Salvar mudança' : addLabel}</button>
        {editing && <button type="button" className={SECONDARY} onClick={reset}>Cancelar</button>}
        {warning && <p role="alert" className="text-sm text-[#6D1D3A]">{warning}</p>}
      </form>
      {items.map((i) => (
        <div key={i.id} className={`${CARD} flex items-center gap-3`}>
          {i.image && <img src={i.image} alt="" className="w-14 h-14 object-cover" />}
          <div className="flex-1">
            <p className="text-base font-medium">{i.name}</p>
            <p className="text-sm text-[#6D1D3A]">{formatBRL(i.price)}</p>
          </div>
          <button type="button" className="px-3 py-2 border border-[#1C1C1E]/20 text-sm"
            onClick={() => { setEditing(i.id); setName(i.name); setValue(String(i.price)); setImage(i.image || ''); setWarning(''); window.scrollTo(0, 0); }}>Mudar</button>
          <button type="button" className="px-3 py-2 border border-[#1C1C1E]/20 text-sm text-[#6D1D3A]"
            onClick={() => window.confirm(`Apagar "${i.name}"?`) && onChange(items.filter((x) => x.id !== i.id))}>Apagar</button>
        </div>
      ))}
    </div>
  );
}

export default function AdminPanel({
  products, setProducts, addons, setAddons, categories, setCategories,
  settings, setSettings, onBackToStore, saveState,
}) {
  const [unlocked, setUnlocked] = useState(false);
  const [pinInput, setPinInput] = useState('');
  const [pinError, setPinError] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [signingIn, setSigningIn] = useState(false);
  const [screen, setScreen] = useState('inicio');
  const [editing, setEditing] = useState(null);
  const [category, setCategory] = useState('');
  const [notice, setNotice] = useState('');
  const [search, setSearch] = useState('');
  const [whatsapp, setWhatsapp] = useState(settings.whatsapp);
  const [banner, setBanner] = useState(settings.notice || '');
  const [nextPassword, setNextPassword] = useState('');
  const [repeatPassword, setRepeatPassword] = useState('');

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

  const go = (next) => { setScreen(next); setNotice(''); window.scrollTo(0, 0); };

  const handlePinSubmit = (e) => {
    e.preventDefault();
    if (pinInput.trim() === String(settings.pin)) setUnlocked(true);
    else setPinError('PIN incorreto.');
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (nextPassword.length < 8) return setNotice('A nova senha precisa ter pelo menos 8 letras ou números.');
    if (nextPassword !== repeatPassword) return setNotice('As duas senhas não são iguais.');
    const { error } = await supabase.auth.updateUser({ password: nextPassword });
    if (error) return setNotice('Não foi possível trocar. Saia, entre de novo e tente outra vez.');
    setNextPassword('');
    setRepeatPassword('');
    setNotice('Senha alterada.');
  };

  if (!unlocked) {
    return (
      <div className="min-h-screen bg-[#FAF7F2] flex flex-col items-center justify-center px-5 py-10">
        <div className="w-full max-w-sm bg-white border border-[#1C1C1E]/10 p-7 space-y-5">
          <h1 className="font-editorial text-3xl text-center">Painel May Flowers</h1>
          {supabase ? (
            <form onSubmit={handleLogin} className="space-y-4">
              <input required className={INPUT} placeholder="Usuário" autoComplete="username" autoCapitalize="none" autoCorrect="off" value={email} onChange={(e) => setEmail(e.target.value)} />
              <input required type="password" className={INPUT} placeholder="Senha" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
              <button type="submit" className={PRIMARY} disabled={signingIn}>{signingIn ? 'Entrando...' : 'Entrar no Painel'}</button>
            </form>
          ) : (
            <form onSubmit={handlePinSubmit} className="space-y-4">
              <input type="password" className={INPUT} placeholder="PIN" value={pinInput} onChange={(e) => setPinInput(e.target.value)} />
              <button type="submit" className={PRIMARY}>Entrar no Painel</button>
            </form>
          )}
          {pinError && <p className="text-sm text-[#6D1D3A] text-center">{pinError}</p>}
          <button type="button" className={SECONDARY} onClick={onBackToStore}>Voltar para a loja</button>
        </div>
      </div>
    );
  }

  const zones = settings.delivery || [];
  const MENU = [
    ['novo', 'Colocar um produto novo', 'Foto, nome e preço, um passo de cada vez'],
    ['vitrine', 'Arrumar a página inicial', 'Capa, textos, novidades e mais vendidos'],
    ['produtos', 'Mudar meus produtos', `Preço, foto, ordem ou mais vendidos (${products.length})`],
    ['frete', 'Preço da entrega', zones.length ? `${zones.length} bairros cadastrados` : 'Nenhum bairro cadastrado ainda'],
    ['extras', 'Extras', 'Chocolate, pelúcia, cartão'],
    ['categorias', 'Categorias', 'Nomes e ordem do menu do site'],
    ['loja', 'WhatsApp, aviso e senha', 'Dados da loja'],
  ];

  return (
    <div className="min-h-screen bg-[#FAF7F2] pb-16">
      <header className="sticky top-0 z-30 bg-white border-b border-[#1C1C1E]/10">
        <div className="max-w-xl mx-auto px-4 h-14 flex items-center justify-between">
          <button type="button" className="text-base" onClick={() => (screen === 'inicio' ? onBackToStore() : go('inicio'))}>
            {screen === 'inicio' ? '← Ver o site' : '← Início'}
          </button>
          <button type="button" className="text-sm text-[#1C1C1E]/60"
            onClick={() => { supabase?.auth.signOut(); setUnlocked(false); setPinInput(''); }}>Sair</button>
        </div>
        {saveState && (
          <p role="status" className={`text-center text-sm py-2 ${saveState === 'error' ? 'bg-[#6D1D3A] text-white' : 'bg-[#FAF7F2]'}`}>
            {saveState === 'saving' && 'Salvando...'}
            {saveState === 'saved' && '✓ Salvo. Já está no site.'}
            {saveState === 'error' && 'NÃO salvou. Veja a internet, saia, entre de novo e repita.'}
          </p>
        )}
      </header>

      <main className="max-w-xl mx-auto px-4 pt-6 space-y-5">
        {!supabase && <p className="text-sm text-[#6D1D3A]">Modo local: as mudanças só aparecem neste aparelho.</p>}

        {screen === 'inicio' && (
          <>
            <h1 className="font-editorial text-3xl">O que você quer fazer?</h1>
            {MENU.map(([id, title, help]) => (
              <button key={id} type="button" className={`${CARD} w-full text-left`} onClick={() => { setEditing(null); go(id); }}>
                <span className="block text-lg font-medium">{title}</span>
                <span className="block text-sm text-[#1C1C1E]/60">{help}</span>
              </button>
            ))}
          </>
        )}

        {screen === 'vitrine' && (
          <Showcase products={products} setProducts={setProducts} settings={settings} setSettings={setSettings} />
        )}

        {screen === 'novo' && (
          <ProductWizard
            key={editing?.id || 'novo'}
            product={editing}
            categories={categories}
            addons={addons}
            onCancel={() => go(editing ? 'produtos' : 'inicio')}
            onSave={(saved) => {
              setProducts((prev) => editing ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev]);
              go('produtos');
            }}
          />
        )}

        {screen === 'produtos' && (
          <>
            <h1 className="font-editorial text-3xl">Meus produtos</h1>
            <p className="text-base">As setas mudam a ordem em que aparecem no site.</p>
            <input type="search" aria-label="Procurar produto" className={INPUT} placeholder="Procurar pelo nome ou categoria" value={search} onChange={(e) => setSearch(e.target.value)} />
            {products.map((p, index) => ({ p, index }))
              .filter(({ p }) => `${p.name} ${p.category}`.toLowerCase().includes(search.trim().toLowerCase()))
              .map(({ p, index }) => (
              <div key={p.id} className={`${CARD} space-y-3`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#1C1C1E]/60">Posição {index + 1}{p.bestSeller ? ' • Mais vendido' : ''}</span>
                  <Arrows index={index} total={products.length} label={p.name} onMove={(step) => setProducts((prev) => move(prev, index, step))} />
                </div>
                <div className="flex gap-3">
                  <img src={p.image} alt="" className="w-20 h-24 object-cover" />
                  <div>
                    <p className="text-lg font-medium">{p.name}</p>
                    <QuickPrice key={p.price} product={p} onSave={(price) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, price } : x)))} />
                    <p className="text-sm text-[#1C1C1E]/60">{SITUATIONS.find((s) => s.id === situationOf(p)).title}</p>
                  </div>
                </div>
                <PhotoButton label="Trocar só a foto" onPhoto={(image) => setProducts((prev) => prev.map((x) => (x.id === p.id ? { ...x, image, fit: undefined } : x)))} />
                {index > 0 && (
                  <button type="button" className={SECONDARY} onClick={() => setProducts((prev) => [p, ...prev.filter((x) => x.id !== p.id)])}>Colocar em primeiro</button>
                )}
                <div className="grid grid-cols-2 gap-2">
                  <button type="button" className={SECONDARY} onClick={() => { setEditing(p); go('novo'); }}>Mudar</button>
                  <button type="button" className={`${SECONDARY} text-[#6D1D3A]`}
                    onClick={() => window.confirm(`Apagar "${p.name}"? Não dá para desfazer.`) && setProducts((prev) => prev.filter((x) => x.id !== p.id))}>Apagar</button>
                </div>
              </div>
            ))}
          </>
        )}

        {screen === 'frete' && (
          <>
            <h1 className="font-editorial text-3xl">Preço da entrega</h1>
            <p className="text-base">Cadastre cada bairro e quanto custa entregar lá. O cliente escolhe o bairro e o valor entra no total.</p>
            <PriceList items={zones} prefix="zona" nameLabel="Nome do bairro" valueLabel="Valor da entrega (R$)" addLabel="Adicionar bairro"
              onChange={(delivery) => setSettings((prev) => ({ ...prev, delivery }))} />
          </>
        )}

        {screen === 'extras' && (
          <>
            <h1 className="font-editorial text-3xl">Extras</h1>
            <p className="text-base">Coisas que o cliente pode acrescentar a um produto.</p>
            <PriceList items={addons} prefix="addon" photos nameLabel="Nome do extra" valueLabel="Preço (R$)" addLabel="Adicionar extra" onChange={setAddons} />
          </>
        )}

        {screen === 'categorias' && (
          <>
            <h1 className="font-editorial text-3xl">Categorias</h1>
            <form className={`${CARD} space-y-4`} onSubmit={(e) => {
              e.preventDefault();
              const name = category.trim();
              if (!name) return;
              if (['todos', ...categories.map((c) => c.toLowerCase())].includes(name.toLowerCase())) return setNotice('Essa categoria já existe.');
              setCategories((prev) => [...prev, name]);
              setCategory('');
              setNotice('');
            }}>
              <Field label="Nova categoria"><input required className={INPUT} value={category} placeholder="Ex: Orquídeas" onChange={(e) => setCategory(e.target.value)} /></Field>
              <button type="submit" className={PRIMARY}>Adicionar categoria</button>
            </form>
            {notice && <p className="text-sm text-[#6D1D3A]">{notice}</p>}
            {categories.map((c, index) => (
              <div key={c} className={`${CARD} flex items-center gap-3`}>
                <Arrows index={index} total={categories.length} label={c} onMove={(step) => setCategories((prev) => move(prev, index, step))} />
                <span className="text-base flex-1">{c}</span>
                <button type="button" aria-label={`Renomear ${c}`} className="px-3 py-2 border border-[#1C1C1E]/20 text-sm" onClick={() => {
                  const name = window.prompt('Novo nome da categoria', c)?.trim();
                  if (!name || name === c) return;
                  if (['todos', ...categories.filter((x) => x !== c).map(plain)].includes(plain(name))) return setNotice('Essa categoria já existe.');
                  setCategories((prev) => prev.map((x) => (x === c ? name : x)));
                  setProducts((prev) => prev.map((p) => (p.category === c ? { ...p, category: name } : p)));
                  setNotice('');
                }}>Renomear</button>
                <button type="button" className="px-3 py-2 border border-[#1C1C1E]/20 text-sm text-[#6D1D3A]" onClick={() => {
                  if (categories.length <= 1) return setNotice('Precisa ficar pelo menos uma categoria.');
                  if (products.some((p) => p.category === c)) return setNotice(`Há produtos em "${c}". Mude a categoria deles antes.`);
                  if (window.confirm(`Apagar a categoria "${c}"?`)) setCategories((prev) => prev.filter((x) => x !== c));
                }}>Apagar</button>
              </div>
            ))}
          </>
        )}

        {screen === 'loja' && (
          <>
            <h1 className="font-editorial text-3xl">Dados da loja</h1>
            <form className={`${CARD} space-y-4`} onSubmit={(e) => {
              e.preventDefault();
              let phone = whatsapp.replace(/\D/g, '');
              if (phone.length === 10 || phone.length === 11) phone = `55${phone}`;
              if (!/^55\d{10,11}$/.test(phone)) return setNotice('Confira o WhatsApp: DDD e número. Nada foi salvo.');
              setWhatsapp(phone);
              setSettings((prev) => ({ ...prev, whatsapp: phone, notice: banner.trim() }));
              setNotice('Dados salvos.');
            }}>
              <Field label="WhatsApp que recebe os pedidos" help="Com 55 e o DDD."><input className={INPUT} inputMode="numeric" value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} /></Field>
              <Field label="Aviso no topo do site" help="Ex: Encomendas de Natal até dia 23. Deixe vazio para não aparecer."><input className={INPUT} maxLength={90} value={banner} onChange={(e) => setBanner(e.target.value)} /></Field>
              <button type="submit" className={PRIMARY}>Salvar</button>
            </form>
            {supabase && (
              <form className={`${CARD} space-y-4`} onSubmit={changePassword}>
                <h2 className="text-lg font-medium">Trocar minha senha</h2>
                <input type="password" autoComplete="new-password" className={INPUT} placeholder="Nova senha" value={nextPassword} onChange={(e) => setNextPassword(e.target.value)} />
                <input type="password" autoComplete="new-password" className={INPUT} placeholder="Repita a nova senha" value={repeatPassword} onChange={(e) => setRepeatPassword(e.target.value)} />
                <button type="submit" className={PRIMARY}>Salvar nova senha</button>
              </form>
            )}
            {notice && <p role="status" className="text-base text-[#6D1D3A]">{notice}</p>}
          </>
        )}
      </main>
    </div>
  );
}
