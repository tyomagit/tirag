const PREFIX = 'ottisk:';

export const BRAND = {
  name: 'ОТТИСК',
  phone: '+7 495 123-45-67',
  phoneHref: 'tel:+74951234567',
  email: 'hello@ottisk.ru',
  address: 'Москва, Нижняя Сыромятническая, 10, стр. 9',
  metro: 'Курская или Чкаловская — 7–10 минут пешком',
  hours: 'Ежедневно 11:00–21:00',
  socials: {
    telegram: 'https://t.me/ottisk',
    vk: 'https://vk.com/ottisk',
    instagram: 'https://www.instagram.com/ottisk'
  }
};

function readRaw(key) {
  try {
    let raw = localStorage.getItem(PREFIX + key);
    return raw == null ? null : JSON.parse(raw);
  } catch (e) {
    return null;
  }
}

export function read(key, fallback) {
  const value = readRaw(key);
  return value == null ? fallback : value;
}

export function write(key, value) {
  try {
    localStorage.setItem(PREFIX + key, JSON.stringify(value));
  } catch (e) {}
}

export function remove(key) {
  try {
    localStorage.removeItem(PREFIX + key);
  } catch (e) {}
}

export function getData() {
  return window.OTTISK || { site: {}, sizes: [], frames: [], products: [], reviews: [], promo: {} };
}

export function getProducts() {
  const data = getData();
  return Array.isArray(data.products) ? data.products : [];
}

export function getSizes() {
  const data = getData();
  return Array.isArray(data.sizes) ? data.sizes : [];
}

export function getFrames() {
  const data = getData();
  return Array.isArray(data.frames) ? data.frames : [];
}

export function productBySlug(slug) {
  return getProducts().find((p) => p.slug === slug) || null;
}

export function sizeById(id) {
  const sizes = getSizes();
  return sizes.find((s) => s.id === id) || sizes[0] || { id: 's', label: '30 × 40 см', short: '30 × 40' };
}

export function frameById(id) {
  const frames = getFrames();
  return frames.find((f) => f.id === id) || frames[0] || { id: 'none', label: 'Без рамы', price: 0 };
}

export function getFavorites() {
  const list = read('favorites', []);
  const seen = {};
  return (Array.isArray(list) ? list : []).filter((slug) => {
    if (!slug || seen[slug] || !productBySlug(slug)) return false;
    seen[slug] = true;
    return true;
  });
}

export function saveFavorites(list) {
  write('favorites', list);
}

export function getCart() {
  const list = read('cart', []);
  return (Array.isArray(list) ? list : [])
    .filter((item) => item && productBySlug(item.slug) && Number(item.qty) > 0)
    .map((item) => ({
      slug: item.slug,
      size: item.size || 's',
      frame: item.frame || 'none',
      qty: Math.min(20, Math.max(1, parseInt(item.qty, 10) || 1))
    }));
}

export function cartCount() {
  return getCart().reduce((n, item) => n + item.qty, 0);
}

export function addToCart(slug, size = 'm', frame = 'none', qty = 1) {
  const product = productBySlug(slug);
  if (!product) return null;
  const cart = getCart();
  const found = cart.find((item) => item.slug === slug && item.size === size && item.frame === frame);
  if (found) found.qty = Math.min(20, found.qty + qty);
  else cart.push({ slug, size, frame, qty });
  write('cart', cart);
  return product;
}

export function getOrders() {
  const list = read('orders', []);
  return (Array.isArray(list) ? list : [])
    .filter((order) => order && order.number)
    .sort((a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime());
}

export function getProfile() {
  const profile = read('profile', null);
  if (!profile || typeof profile !== 'object') return null;
  if (!profile.name && !profile.email) return null;
  return profile;
}

export function saveProfile(profile) {
  write('profile', profile);
}

export function clearProfile() {
  remove('profile');
}

export function getLocalReviews() {
  const list = read('reviews', []);
  return (Array.isArray(list) ? list : [])
    .filter((review) => review && review.local && review.slug && review.text)
    .sort((a, b) => String(b.date || '').localeCompare(String(a.date || '')));
}
