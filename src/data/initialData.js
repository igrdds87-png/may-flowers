export const INITIAL_CATEGORIES = ['Buquês', 'Cestas', 'Vasos', 'Alianças'];

export const STORAGE_KEYS = {
  PRODUCTS: 'may_flowers_products_v1',
  ADDONS: 'may_flowers_addons_v1',
  CATEGORIES: 'may_flowers_categories_v1',
  SETTINGS: 'may_flowers_settings_v1',
  CART: 'may_flowers_cart_v1',
};

export const INITIAL_PRODUCTS = [
  {
    id: 'buque-eterno',
    name: 'Buquê Eterno de Rosas',
    price: 85,
    category: 'Buquês',
    description:
      'Rosas de cetim feitas à mão, que não murcham. Cores e tamanho a combinar.',
    stock: 0,
    status: 'Ativo',
    featured: true,
    image: './images/buque-eterno.jpg',
  },
  {
    id: 'buque-lirios',
    name: 'Buquê de Lírios',
    price: 85,
    category: 'Buquês',
    description:
      'Lírios eternos feitos à mão. Cores e tamanho a combinar.',
    stock: 0,
    status: 'Ativo',
    featured: true,
    image: './images/lirios.jpg',
  },
  {
    id: 'buque-personagem',
    name: 'Buquê de Rosas com Personagem',
    price: 85,
    category: 'Buquês',
    description:
      'Rosas eternas com o enfeite de um personagem no centro. Tamanho a combinar.',
    stock: 0,
    status: 'Ativo',
    featured: true,
    image: './images/buque-personagem.jpg',
  },
  {
    id: 'cesta-presente',
    hiddenAddons: ['addon-balao'],
    name: 'Cesta Presente',
    price: 90,
    category: 'Cestas',
    description:
      'Cesta com chocolates, flores eternas e balão de coração. Montagem a combinar.',
    stock: 0,
    status: 'Ativo',
    featured: false,
    image: './images/cesta.jpg',
  },
  {
    id: 'vaso-decorativo',
    name: 'Vaso Decorativo',
    price: 45,
    category: 'Vasos',
    description:
      'Vasinho com flor feita à mão, para decorar ou presentear.',
    stock: 0,
    status: 'Ativo',
    featured: false,
    image: './images/vaso.jpg',
  },
  {
    id: 'aliancas-compromisso',
    name: 'Alianças de Compromisso',
    price: 30,
    category: 'Alianças',
    description:
      'Unidade R$ 30, par R$ 60, trio com unitária R$ 85.',
    stock: 0,
    status: 'Ativo',
    featured: false,
    image: './images/aliancas.jpg',
  },
];

export const INITIAL_ADDONS = [
  { id: 'addon-ferrero', name: 'Ferrero Rocher (8 un.)', price: 28 },
  { id: 'addon-pelucia', name: 'Pelúcia Clássica Creme', price: 35 },
  { id: 'addon-cartao', name: 'Cartão Personalizado Editorial', price: 8 },
  { id: 'addon-balao', name: 'Balão Coração Metalizado', price: 15 },
];

export const INITIAL_SETTINGS = {
  whatsapp: '559684378422',
  pin: '1234',
  instagram: '@may_flowers_mcp',
  city: 'Macapá, AP',
  delivery: [
    { id: 'zona-1', name: 'Açaí', price: 10 },
    { id: 'zona-2', name: 'Brasil Novo', price: 5 },
    { id: 'zona-3', name: 'Buritizal', price: 15 },
    { id: 'zona-4', name: 'Centro', price: 10 },
    { id: 'zona-5', name: 'Infraero', price: 10 },
    { id: 'zona-6', name: 'Ipê', price: 5 },
    { id: 'zona-7', name: 'Jardim Felicidade', price: 5 },
    { id: 'zona-8', name: 'Macapaba', price: 10 },
    { id: 'zona-9', name: 'Nova Colina', price: 5 },
    { id: 'zona-10', name: 'Novo Buritizal', price: 15 },
    { id: 'zona-11', name: 'Novo Horizonte', price: 5 },
    { id: 'zona-12', name: 'Pacoval', price: 10 },
    { id: 'zona-13', name: 'Perpétuo Socorro', price: 10 },
    { id: 'zona-14', name: 'Santa Rita', price: 10 },
    { id: 'zona-15', name: 'São Lázaro', price: 5 },
  ],
};

export function loadFromStorage(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function saveToStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors gracefully
  }
}

export function getProductAvailability(product) {
  if (product.status === 'Esgotado') {
    return { label: 'Esgotado', available: false, tone: 'muted' };
  }
  if (product.stock > 0) {
    return { label: 'Pronta Entrega', available: true, tone: 'ready' };
  }
  return { label: 'Sob Encomenda', available: true, tone: 'order' };
}
