import { useEffect, useRef, useState } from 'react';
import Header from './components/Header.jsx';
import Footer from './components/Footer.jsx';
import MobileBar from './components/MobileBar.jsx';
import Toast from './components/Toast.jsx';
import AccountView from './components/AccountView.jsx';
import FavoritesView from './components/FavoritesView.jsx';
import {
  getFavorites,
  saveFavorites,
  cartCount as readCartCount,
  addToCart as persistCartItem,
  getOrders,
  getProfile,
  saveProfile,
  clearProfile,
  getLocalReviews,
  productBySlug
} from './lib/store.js';
import { sizeLabel } from './lib/format.js';

const PAGE = document.getElementById('root') && document.getElementById('root').dataset.page === 'favorites' ? 'favorites' : 'account';

export default function App() {
  const [theme, setTheme] = useState(() => (document.documentElement.dataset.theme === 'dark' ? 'dark' : 'light'));
  const [profile, setProfile] = useState(getProfile);
  const [orders, setOrders] = useState(getOrders);
  const [favoriteSlugs, setFavoriteSlugs] = useState(getFavorites);
  const [cartTotal, setCartTotal] = useState(readCartCount);
  const [reviews, setReviews] = useState(getLocalReviews);
  const [toast, setToast] = useState(null);
  const toastId = useRef(0);

  useEffect(() => {
    const sync = () => {
      setProfile(getProfile());
      setOrders(getOrders());
      setFavoriteSlugs(getFavorites());
      setCartTotal(readCartCount());
      setReviews(getLocalReviews());
    };
    window.addEventListener('storage', sync);
    return () => window.removeEventListener('storage', sync);
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = window.setTimeout(() => setToast(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toast]);

  function notify(message, tone = 'ok') {
    toastId.current += 1;
    setToast({ id: toastId.current, message, tone });
  }

  function applyTheme(next) {
    document.documentElement.dataset.theme = next;
    try {
      localStorage.setItem('ottisk:theme', JSON.stringify(next));
    } catch (e) {}
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.content = next === 'dark' ? '#101114' : '#f2f1ec';
    setTheme(next);
  }

  function handleToggleTheme(event) {
    const next = theme === 'dark' ? 'light' : 'dark';
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduce || typeof document.startViewTransition !== 'function') {
      if (!reduce) {
        document.documentElement.classList.add('theme-anim');
        window.setTimeout(() => document.documentElement.classList.remove('theme-anim'), 420);
      }
      applyTheme(next);
      return;
    }
    let x = window.innerWidth / 2;
    let y = 40;
    if (event && event.currentTarget && event.currentTarget.getBoundingClientRect) {
      const rect = event.currentTarget.getBoundingClientRect();
      x = rect.left + rect.width / 2;
      y = rect.top + rect.height / 2;
    }
    document.documentElement.style.setProperty('--vt-x', Math.round(x) + 'px');
    document.documentElement.style.setProperty('--vt-y', Math.round(y) + 'px');
    const transition = document.startViewTransition(() => applyTheme(next));
    if (transition && transition.finished && transition.finished.catch) transition.finished.catch(() => {});
  }

  const favoriteProducts = favoriteSlugs.map(productBySlug).filter(Boolean);

  function handleRemoveFavorite(slug) {
    const next = favoriteSlugs.filter((item) => item !== slug);
    setFavoriteSlugs(next);
    saveFavorites(next);
    const product = productBySlug(slug);
    notify(product ? '«' + product.title + '» убрана из избранного' : 'Работа убрана из избранного');
  }

  function handleAddToCart(slug, size) {
    const chosenSize = size || 'm';
    const product = persistCartItem(slug, chosenSize, 'none', 1);
    if (!product) return;
    setCartTotal(readCartCount());
    notify('Добавлено в корзину: «' + product.title + '», ' + sizeLabel(chosenSize) + ', без рамы');
  }

  function handleSaveProfile(data) {
    const now = new Date().toISOString();
    const next = profile ? { ...profile, ...data, updatedAt: now } : { ...data, createdAt: now, updatedAt: now };
    saveProfile(next);
    setProfile(next);
    notify(profile ? 'Профиль обновлён' : 'Профиль создан — добро пожаловать!');
  }

  function handleLogout() {
    clearProfile();
    setProfile(null);
    notify('Вы вышли из профиля');
  }

  return (
    <>
      <a className="acc-skip" href="#main">Перейти к содержимому</a>
      <Header page={PAGE} theme={theme} onToggleTheme={handleToggleTheme} favCount={favoriteSlugs.length} cartCount={cartTotal} />
      {PAGE === 'favorites' ? (
        <FavoritesView products={favoriteProducts} profile={profile} onRemove={handleRemoveFavorite} onAdd={handleAddToCart} />
      ) : (
        <AccountView
          profile={profile}
          orders={orders}
          favorites={favoriteProducts}
          reviews={reviews}
          onSaveProfile={handleSaveProfile}
          onLogout={handleLogout}
          onRemoveFavorite={handleRemoveFavorite}
          onAddToCart={handleAddToCart}
        />
      )}
      <Footer />
      <MobileBar page={PAGE} favCount={favoriteSlugs.length} cartCount={cartTotal} />
      <Toast toast={toast} />
    </>
  );
}
