/* ОТТИСК — общий слой: тема, избранное, корзина, поиск, модальные окна, формы */
(function () {
  'use strict';

  var DATA = window.OTTISK || { products: [], sizes: [], frames: [], promo: {}, site: {} };
  var PRODUCTS = DATA.products || [];
  var SIZES = DATA.sizes || [];
  var FRAMES = DATA.frames || [];
  var productsBySlug = {};
  PRODUCTS.forEach(function (p) { productsBySlug[p.slug] = p; });

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function money(n) {
    return Math.round(n).toLocaleString('ru-RU').replace(/\u00A0/g, ' ') + ' ₽';
  }
  function icon(name, cls) {
    return '<svg class="icon ' + (cls || '') + '" aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  }
  function plural(n, one, few, many) {
    n = Math.abs(n) % 100;
    if (n >= 11 && n <= 19) return many;
    n %= 10;
    if (n === 1) return one;
    if (n >= 2 && n <= 4) return few;
    return many;
  }
  function starsHTML(avg, cls) {
    var filled = Math.max(0, Math.min(5, Math.round(avg)));
    var out = '<span class="stars ' + (cls || '') + '">';
    for (var i = 0; i < 5; i++) out += icon('star', i < filled ? '' : 'icon--empty');
    return out + '</span>';
  }

  /* ---------- storage ---------- */
  var store = {
    get: function (key, fallback) {
      try {
        var raw = localStorage.getItem('ottisk:' + key);
        return raw ? JSON.parse(raw) : fallback;
      } catch (e) { return fallback; }
    },
    set: function (key, value) {
      try { localStorage.setItem('ottisk:' + key, JSON.stringify(value)); } catch (e) {}
    },
    del: function (key) {
      try { localStorage.removeItem('ottisk:' + key); } catch (e) {}
    }
  };

  /* ---------- theme ---------- */
  function currentTheme() {
    return document.documentElement.getAttribute('data-theme') === 'dark' ? 'dark' : 'light';
  }
  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    var meta = $('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', theme === 'dark' ? '#14120d' : '#f2ece1');
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.setAttribute('aria-label', theme === 'dark' ? 'Переключить на светлую тему' : 'Переключить на тёмную тему');
    });
  }

  function switchTheme(next, x, y) {
    const root = document.documentElement;
    const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const commit = function () {
      applyTheme(next);
      store.set('theme', next);
    };
    if (reduce || !document.startViewTransition) {
      if (!reduce) {
        root.classList.add('theme-anim');
        window.setTimeout(function () { root.classList.remove('theme-anim'); }, 420);
      }
      commit();
      return;
    }
    root.style.setProperty('--vt-x', Math.round(x) + 'px');
    root.style.setProperty('--vt-y', Math.round(y) + 'px');
    const transition = document.startViewTransition(commit);
    if (transition && transition.finished && transition.finished.catch) transition.finished.catch(function () {});
  }
  function initTheme() {
    applyTheme(currentTheme());
    $$('[data-theme-toggle]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        const next = currentTheme() === 'dark' ? 'light' : 'dark';
        const rect = btn.getBoundingClientRect();
        switchTheme(next, rect.left + rect.width / 2, rect.top + rect.height / 2);
      });
    });
  }

  /* ---------- favorites ---------- */
  function getFavs() {
    var list = store.get('favorites', []);
    return Array.isArray(list) ? list.filter(function (slug) { return productsBySlug[slug]; }) : [];
  }
  function isFav(slug) { return getFavs().indexOf(slug) > -1; }
  function saveFavs(list) {
    store.set('favorites', list);
    syncFavs();
    document.dispatchEvent(new CustomEvent('ottisk:favorites'));
  }
  function toggleFav(slug) {
    var list = getFavs();
    var i = list.indexOf(slug);
    if (i > -1) { list.splice(i, 1); toast('Убрано из избранного'); }
    else { list.push(slug); toast('Добавлено в избранное'); }
    saveFavs(list);
    return i === -1;
  }
  function syncFavs() {
    var count = getFavs().length;
    $$('[data-fav-count]').forEach(function (el) {
      el.textContent = count;
      el.hidden = count === 0;
    });
    $$('.mobile-bar').forEach(function (bar) {
      var link = bar.querySelector('a[href="favorites.html"]');
      if (link) link.classList.toggle('is-active', count > 0 && location.pathname.indexOf('favorites') > -1);
    });
    $$('[data-fav]').forEach(function (btn) {
      var slug = btn.getAttribute('data-fav');
      var active = isFav(slug);
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  /* ---------- cart ---------- */
  function sizeById(id) {
    for (var i = 0; i < SIZES.length; i++) if (SIZES[i].id === id) return { size: SIZES[i], index: i };
    return { size: SIZES[0], index: 0 };
  }
  function frameById(id) {
    for (var i = 0; i < FRAMES.length; i++) if (FRAMES[i].id === id) return FRAMES[i];
    return FRAMES[0];
  }
  function linePrice(item) {
    var p = productsBySlug[item.slug];
    if (!p) return 0;
    var s = sizeById(item.size);
    var f = frameById(item.frame);
    return p.prices[s.index] + (f ? f.price : 0);
  }
  function getCart() {
    var list = store.get('cart', []);
    if (!Array.isArray(list)) return [];
    return list.filter(function (item) {
      return item && productsBySlug[item.slug] && item.qty > 0;
    }).map(function (item) {
      return { slug: item.slug, size: item.size || 's', frame: item.frame || 'none', qty: Math.min(20, Math.max(1, parseInt(item.qty, 10) || 1)) };
    });
  }
  function saveCart(list) {
    store.set('cart', list);
    updateCartBadges();
    document.dispatchEvent(new CustomEvent('ottisk:cart'));
    renderCartDrawer();
  }
  function cartCount() {
    return getCart().reduce(function (n, item) { return n + item.qty; }, 0);
  }
  function addToCart(slug, size, frame, qty) {
    var p = productsBySlug[slug];
    if (!p) return false;
    size = size || 's'; frame = frame || 'none'; qty = qty || 1;
    var cart = getCart();
    var found = null;
    cart.forEach(function (item) {
      if (item.slug === slug && item.size === size && item.frame === frame) found = item;
    });
    if (found) found.qty = Math.min(20, found.qty + qty);
    else cart.push({ slug: slug, size: size, frame: frame, qty: qty });
    saveCart(cart);
    toast('Добавлено в корзину: ' + p.title);
    return true;
  }
  function setQty(slug, size, frame, qty) {
    var cart = getCart();
    cart.forEach(function (item) {
      if (item.slug === slug && item.size === size && item.frame === frame) item.qty = Math.min(20, Math.max(1, qty));
    });
    saveCart(cart);
  }
  function removeLine(slug, size, frame) {
    var cart = getCart().filter(function (item) {
      return !(item.slug === slug && item.size === size && item.frame === frame);
    });
    saveCart(cart);
    toast('Работа убрана из корзины');
  }
  function clearCart() {
    store.del('cart');
    store.del('promo');
    updateCartBadges();
    document.dispatchEvent(new CustomEvent('ottisk:cart'));
    renderCartDrawer();
  }
  function subtotal() {
    return getCart().reduce(function (sum, item) { return sum + linePrice(item) * item.qty; }, 0);
  }
  function getPromo() {
    var code = store.get('promo', '');
    return code && DATA.promo[code] ? code : '';
  }
  function promoInfo() {
    var code = getPromo();
    return code ? { code: code, info: DATA.promo[code] } : null;
  }
  function discount() {
    var pr = promoInfo();
    if (!pr) return 0;
    if (pr.info.min && subtotal() < pr.info.min) return 0;
    return Math.round(subtotal() * pr.info.value / 100);
  }
  function shippingCost(sub) {
    var free = DATA.site.freeShipping || 5000;
    if (sub <= 0) return 0;
    return sub >= free ? 0 : 390;
  }
  function totals(options) {
    options = options || {};
    var sub = subtotal();
    var disc = discount();
    var ship = options.shipping != null ? options.shipping : shippingCost(sub);
    return {
      count: cartCount(),
      subtotal: sub,
      discount: disc,
      shipping: ship,
      total: Math.max(0, sub - disc) + ship,
      freeFrom: DATA.site.freeShipping || 5000,
      left: Math.max(0, (DATA.site.freeShipping || 5000) - sub)
    };
  }
  function setPromo(code, silent) {
    code = (code || '').trim().toUpperCase();
    if (!code) { store.del('promo'); return { ok: true, removed: true }; }
    var info = DATA.promo[code];
    if (!info) return { ok: false, message: 'Такого промокода нет. Проверьте написание.' };
    if (info.min && subtotal() < info.min) {
      return { ok: false, message: 'Промокод действует при заказе от ' + money(info.min) + '.' };
    }
    store.set('promo', code);
    if (!silent) toast('Промокод ' + code + ' применён: ' + info.hint);
    return { ok: true, code: code, info: info };
  }
  function updateCartBadges() {
    var count = cartCount();
    $$('[data-cart-count]').forEach(function (el) {
      el.textContent = count;
      el.hidden = count === 0;
    });
    $$('[data-cart-open].icon-btn').forEach(function (btn) {
      btn.setAttribute('aria-label', count > 0 ? 'Открыть корзину, товаров: ' + count : 'Открыть корзину');
    });
  }

  /* ---------- toast ---------- */
  function toast(message, type) {
    var stack = $('[data-toasts]');
    if (!stack) return;
    var el = document.createElement('div');
    el.className = 'toast' + (type === 'error' ? ' toast--error' : '');
    el.innerHTML = icon(type === 'error' ? 'close' : 'check') + '<span>' + esc(message) + '</span>';
    stack.appendChild(el);
    setTimeout(function () {
      el.classList.add('is-out');
      setTimeout(function () { el.remove(); }, 320);
    }, 3200);
  }

  /* ---------- overlays ---------- */
  var lastFocused = null;
  function lockScroll(lock) {
    document.body.classList.toggle('no-scroll', !!lock);
  }
  function anyOpen() {
    return $$('.search-panel:not([hidden]), .cart-drawer:not([hidden]), .mobile-menu:not([hidden]), .modal:not([hidden])').length > 0;
  }
  function focusFirst(container) {
    var target = container.querySelector('[autofocus], input, button, a[href]');
    if (target) setTimeout(function () { target.focus(); }, 60);
  }
  function trapFocus(container) {
    container.addEventListener('keydown', function (e) {
      if (e.key !== 'Tab') return;
      var f = Array.prototype.slice.call(container.querySelectorAll('a[href], button:not([disabled]), input, select, textarea, [tabindex]:not([tabindex="-1"])')).filter(function (el) {
        return el.offsetParent !== null;
      });
      if (!f.length) return;
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    });
  }
  function openOverlay(el) {
    if (!el) return;
    lastFocused = document.activeElement;
    el.hidden = false;
    lockScroll(true);
    focusFirst(el);
    if (!el.dataset.trapped) { trapFocus(el); el.dataset.trapped = '1'; }
  }
  function closeOverlay(el) {
    if (!el) return;
    el.hidden = true;
    if (!anyOpen()) lockScroll(false);
    if (lastFocused && lastFocused.focus) { lastFocused.focus(); lastFocused = null; }
  }
  function closeAll() {
    $$('.search-panel:not([hidden]), .cart-drawer:not([hidden]), .mobile-menu:not([hidden]), .modal:not([hidden])').forEach(function (el) { closeOverlay(el); });
  }

  /* ---------- product cards (for JS pages) ---------- */
  function cardHTML(p) {
    var badge = '';
    if (p.badge) badge = '<span class="product-card__badge ' + (p.badge === 'Новинка' ? 'product-card__badge--accent' : '') + '">' + esc(p.badge) + '</span>';
    return '<article class="product-card" data-product="' + p.slug + '">' +
      '<div class="product-card__visual" style="--tone:' + (p.tone || '#d8cbb6') + '">' + badge +
      '<button class="product-card__fav' + (isFav(p.slug) ? ' is-active' : '') + '" type="button" data-fav="' + p.slug + '" aria-label="Добавить «' + esc(p.title) + '» в избранное" aria-pressed="' + (isFav(p.slug) ? 'true' : 'false') + '">' + icon('heart') + '</button>' +
      '<a class="product-card__frame" href="' + p.url + '" aria-label="Открыть страницу работы: ' + esc(p.title) + ', ' + esc(p.artist) + '">' +
      '<img src="' + p.image + '" srcset="' + p.image.replace('.webp', '-480.webp') + ' 480w, ' + p.image.replace('.webp', '-800.webp') + ' 800w, ' + p.image + ' ' + p.width + 'w" sizes="(max-width: 540px) 46vw, (max-width: 760px) 46vw, (max-width: 980px) 31vw, 23vw" alt="' + esc(p.alt) + '" loading="lazy" decoding="async"></a>' +
      '<button class="product-card__quick" type="button" data-quick-view="' + p.slug + '">Быстрый просмотр</button></div>' +
      '<div class="product-card__info"><p class="product-card__meta">' + esc(p.artist) + ' · ' + esc(p.year) + '</p>' +
      '<h2 class="product-card__title"><a href="' + p.url + '">' + esc(p.title) + '</a></h2>' +
      '<div class="product-card__bottom"><p class="product-card__price"><small>от</small>' + money(p.priceMin) + '</p>' +
      '<span class="product-card__rating">' + icon('star') + String(p.rating).replace('.', ',') + '</span></div></div></article>';
  }

  /* ---------- cart drawer ---------- */
  function cartLineHTML(item) {
    var p = productsBySlug[item.slug];
    var s = sizeById(item.size).size;
    var f = frameById(item.frame);
    var price = linePrice(item);
    return '<div class="cart-line">' +
      '<a class="cart-line__media" href="' + p.url + '" aria-label="Открыть ' + esc(p.title) + '"><img src="' + p.image + '" alt="' + esc(p.alt) + '" loading="lazy"></a>' +
      '<div><h3 class="cart-line__title"><a href="' + p.url + '">' + esc(p.title) + '</a></h3>' +
      '<p class="cart-line__meta">' + s.label + (f && f.price ? ' · ' + f.label : ' · без рамы') + '</p>' +
      '<div class="cart-line__bottom"><div class="qty">' +
      '<button type="button" data-cart-dec data-slug="' + item.slug + '" data-size="' + item.size + '" data-frame="' + item.frame + '" aria-label="Уменьшить количество">' + icon('minus') + '</button>' +
      '<span>' + item.qty + '</span>' +
      '<button type="button" data-cart-inc data-slug="' + item.slug + '" data-size="' + item.size + '" data-frame="' + item.frame + '" aria-label="Увеличить количество">' + icon('plus') + '</button></div>' +
      '<span class="cart-line__price">' + money(price * item.qty) + '</span></div></div>' +
      '<button class="cart-line__remove" type="button" data-cart-remove data-slug="' + item.slug + '" data-size="' + item.size + '" data-frame="' + item.frame + '" aria-label="Удалить ' + esc(p.title) + ' из корзины">' + icon('trash') + '</button></div>';
  }
  function renderCartDrawer() {
    var body = $('[data-drawer-body]');
    var foot = $('[data-drawer-foot]');
    if (!body || !foot) return;
    var cart = getCart();
    var t = totals();
    $('[data-drawer-count]').textContent = '(' + cartCount() + ')';
    if (!cart.length) {
      body.innerHTML = '<div class="cart-drawer__empty"><h3>' + esc(DATA.copy.cartEmptyTitle) + '</h3><p>' + esc(DATA.copy.cartEmptyText) + '</p><a class="btn" href="catalog.html">В каталог</a></div>';
      foot.innerHTML = '';
      return;
    }
    body.innerHTML = cart.map(cartLineHTML).join('');
    var left = t.left;
    var progress = Math.min(100, Math.round(t.subtotal / t.freeFrom * 100));
    foot.innerHTML =
      '<div class="cart-progress"><div class="cart-progress__label"><span>' + (left > 0 ? 'До бесплатной доставки' : 'Доставка бесплатная') + '</span><b>' + (left > 0 ? money(left) : icon('check')) + '</b></div>' +
      '<div class="cart-progress__track"><div class="cart-progress__fill" style="width:' + progress + '%"></div></div></div>' +
      '<div class="cart-total-row"><span>Итого</span><b>' + money(t.total) + '</b></div>' +
      '<a class="btn btn--wide" href="checkout.html">Оформить заказ ' + icon('arrow-right') + '</a>' +
      '<a class="cart-drawer__link" href="cart.html">Перейти в корзину</a>';
  }

  /* ---------- search ---------- */
  function searchResults(query) {
    var q = query.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter(function (p) {
      var hay = [p.title, p.artist, p.year, p.style, p.era, (DATA.collections.filter(function (c) { return c.id === p.collection; })[0] || {}).title || ''].join(' ').toLowerCase();
      return hay.indexOf(q) > -1;
    }).slice(0, 8);
  }
  function renderSearch(query) {
    var results = $('[data-search-results]');
    var hint = $('[data-search-hint]');
    if (!results) return;
    var list = searchResults(query);
    if (!query.trim()) {
      results.innerHTML = '';
      if (hint) hint.hidden = false;
      return;
    }
    if (hint) hint.hidden = true;
    if (!list.length) {
      results.innerHTML = '<li class="search-empty">Ничего не нашлось. Попробуйте фамилию художника или коллекцию — например, «Моне» или «Русская живопись».</li>';
      return;
    }
    results.innerHTML = list.map(function (p) {
      return '<li><a class="search-result" href="' + p.url + '">' +
        '<span class="search-result__media"><img src="' + p.image + '" alt="' + esc(p.alt) + '"></span>' +
        '<span><span class="search-result__artist">' + esc(p.artist) + ' · ' + esc(p.year) + '</span><span class="search-result__title">' + esc(p.title) + '</span></span>' +
        '<span class="search-result__price">' + money(p.priceMin) + '</span></a></li>';
    }).join('');
  }
  function openSearch() {
    var panel = $('[data-search-panel]');
    if (!panel) return;
    openOverlay(panel);
    var input = $('[data-search-input]');
    if (input) { input.value = ''; setTimeout(function () { input.focus(); }, 80); }
    renderSearch('');
  }

  /* ---------- quick view ---------- */
  function openQuickView(slug) {
    var p = productsBySlug[slug];
    if (!p) return;
    var modal = $('[data-modal="quick-view"]');
    var content = modal.querySelector('[data-modal-content]');
    var sizes = SIZES.map(function (s, i) {
      return '<button class="size-option' + (i === 0 ? ' is-active' : '') + '" type="button" data-qv-size="' + s.id + '" data-price="' + p.prices[i] + '" aria-pressed="' + (i === 0 ? 'true' : 'false') + '"><b>' + s.label + '</b><span>' + money(p.prices[i]) + '</span></button>';
    }).join('');
    content.innerHTML = '<div class="quick-view" data-qv data-slug="' + p.slug + '">' +
      '<div class="quick-view__media"><div class="quick-view__frame"><img src="' + p.image + '" alt="' + esc(p.alt) + '" width="' + p.width + '" height="' + p.height + '"></div></div>' +
      '<div><p class="quick-view__artist">' + esc(p.artist) + ' · ' + esc(p.year) + ' · ' + esc(p.style) + '</p>' +
      '<h2 class="quick-view__title">' + esc(p.title) + '</h2>' +
      '<p class="quick-view__tagline">' + esc(p.tagline) + '</p>' +
      '<div class="product-rating">' + starsHTML(p.rating) + '<b>' + String(p.rating).replace('.', ',') + '</b><span>' + p.reviewsCount + ' ' + plural(p.reviewsCount, 'отзыв', 'отзыва', 'отзывов') + '</span></div>' +
      '<div class="quick-view__price"><small>Цена</small><b data-qv-price>' + money(p.prices[0]) + '</b></div>' +
      '<div class="size-options" role="group" aria-label="Размер">' + sizes + '</div>' +
      '<div class="quick-view__actions"><button class="btn" type="button" data-qv-add>В корзину ' + icon('bag') + '</button>' +
      '<button class="icon-btn' + (isFav(p.slug) ? ' is-active' : '') + '" type="button" data-fav="' + p.slug + '" aria-label="Добавить в избранное" aria-pressed="' + (isFav(p.slug) ? 'true' : 'false') + '">' + icon('heart') + '</button></div>' +
      '<a class="quick-view__link" href="' + p.url + '">Все детали и отзывы ' + icon('arrow-right') + '</a></div></div>';
    openOverlay(modal);
    syncFavs();
  }

  /* ---------- quick order ---------- */
  function openQuickOrder(slug) {
    var p = productsBySlug[slug];
    if (!p) return;
    var modal = $('[data-modal="quick-order"]');
    var content = modal.querySelector('[data-modal-content]');
    content.innerHTML = '<h2 class="modal-title">Быстрый заказ</h2>' +
      '<p class="modal-lead">Оставьте имя и телефон — менеджер перезвонит в течение 15 минут и поможет с размером и рамой.</p>' +
      '<div class="quick-order__product"><img src="' + p.image + '" alt="' + esc(p.alt) + '"><div><b>' + esc(p.title) + '</b><span>' + esc(p.artist) + ', ' + esc(p.year) + ' · от ' + money(p.priceMin) + '</span></div></div>' +
      '<form class="quick-order__form" data-quick-order-form novalidate>' +
      '<div class="field"><label class="field__label" for="qo-name">Имя</label><input class="field__input" id="qo-name" name="name" autocomplete="name" required><span class="field__error">Укажите имя</span></div>' +
      '<div class="field"><label class="field__label" for="qo-phone">Телефон</label><input class="field__input" id="qo-phone" name="phone" type="tel" inputmode="tel" autocomplete="tel" placeholder="+7 ___ ___-__-__" required><span class="field__error">Введите телефон</span></div>' +
      '<label class="checkbox"><input type="checkbox" checked name="agreement"><span>Согласен на обработку персональных данных</span></label>' +
      '<button class="btn btn--wide" type="submit">Жду звонка</button></form>';
    openOverlay(modal);
  }
  function orderNumber() {
    var n = Math.floor(10000 + Math.random() * 89999);
    return 'OT-' + new Date().getFullYear() + '-' + n;
  }
  function openSuccess(html) {
    var modal = $('[data-modal="order-success"]');
    modal.querySelector('[data-modal-content]').innerHTML = html;
    openOverlay(modal);
  }

  /* ---------- forms ---------- */
  function validEmail(v) { return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v); }
  function validPhone(v) { var d = v.replace(/\D/g, ''); return d.length >= 10; }
  function fieldError(input, on) {
    var field = input.closest('.field');
    if (field) field.classList.toggle('field--error', !!on);
  }

  function initNewsletter() {
    $$('[data-newsletter]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var input = form.querySelector('input[type="email"]');
        if (!input || !validEmail(input.value)) {
          if (input) fieldError(input, true);
          toast('Проверьте адрес почты', 'error');
          return;
        }
        fieldError(input, false);
        var subs = store.get('subscribers', []);
        subs.push({ email: input.value, date: new Date().toISOString() });
        store.set('subscribers', subs);
        form.closest('.newsletter').classList.add('is-done');
        toast('Подписка оформлена');
      });
    });
  }

  function initContactForm() {
    $$('[data-contact-form]').forEach(function (form) {
      form.addEventListener('submit', function (e) {
        e.preventDefault();
        var ok = true;
        ['name', 'email', 'message'].forEach(function (name) {
          var input = form.querySelector('[name="' + name + '"]');
          if (!input) return;
          var valid = input.value.trim().length > 1 && (name !== 'email' || validEmail(input.value));
          fieldError(input, !valid);
          if (!valid) ok = false;
        });
        if (!ok) return;
        var data = {};
        new FormData(form).forEach(function (v, k) { data[k] = v; });
        var list = store.get('messages', []);
        list.push({ data: data, date: new Date().toISOString() });
        store.set('messages', list);
        form.reset();
        var success = form.querySelector('[data-contact-success]') || document.querySelector('[data-contact-success]');
        if (success) success.classList.add('is-visible');
        toast('Сообщение отправлено');
      });
    });
  }

  /* ---------- reveal ---------- */
  var revealObserver = null;
  function initReveal() {
    if (!('IntersectionObserver' in window)) {
      $$('[data-reveal]').forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    revealObserver = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          revealObserver.unobserve(entry.target);
        }
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    observeReveal();
  }
  function observeReveal() {
    $$('[data-reveal]:not(.is-visible)').forEach(function (el) { revealObserver.observe(el); });
  }

  /* ---------- page UI ---------- */
  function initHeader() {
    var header = $('[data-header]');
    if (!header) return;
    var onScroll = function () { header.classList.toggle('is-scrolled', window.scrollY > 12); };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
  }
  function initToTop() {
    var btn = $('[data-to-top]');
    if (!btn) return;
    var onScroll = function () {
      btn.classList.toggle('is-visible', window.scrollY > 700);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    btn.addEventListener('click', function () {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }
  function initMobileMenu() {
    var menu = $('[data-mobile-menu]');
    var open = $('[data-menu-open]');
    if (!menu || !open) return;
    open.addEventListener('click', function () {
      openOverlay(menu);
      open.setAttribute('aria-expanded', 'true');
    });
    $$('[data-menu-close]').forEach(function (b) {
      b.addEventListener('click', function () {
        closeOverlay(menu);
        open.setAttribute('aria-expanded', 'false');
      });
    });
    $$('a', menu).forEach(function (a) {
      a.addEventListener('click', function () { closeOverlay(menu); open.setAttribute('aria-expanded', 'false'); });
    });
  }

  /* ---------- global bindings ---------- */
  function bindEvents() {
    document.addEventListener('click', function (e) {
      var t = e.target;
      var theme = t.closest('[data-theme-toggle]');
      if (theme) { return; }

      var fav = t.closest('[data-fav]');
      if (fav) {
        e.preventDefault();
        toggleFav(fav.getAttribute('data-fav'));
        return;
      }
      var searchOpen = t.closest('[data-search-open]');
      if (searchOpen) { e.preventDefault(); openSearch(); return; }
      if (t.closest('[data-search-close]')) { closeOverlay($('[data-search-panel]')); return; }
      var chip = t.closest('[data-search-chip]');
      if (chip) {
        var input = $('[data-search-input]');
        if (input) { input.value = chip.getAttribute('data-search-chip'); renderSearch(input.value); input.focus(); }
        return;
      }
      var cartOpen = t.closest('[data-cart-open]');
      if (cartOpen) { e.preventDefault(); renderCartDrawer(); openOverlay($('[data-cart-drawer]')); return; }
      if (t.closest('[data-cart-close]')) { closeOverlay($('[data-cart-drawer]')); return; }
      var qv = t.closest('[data-quick-view]');
      if (qv) { e.preventDefault(); openQuickView(qv.getAttribute('data-quick-view')); return; }
      var qo = t.closest('[data-quick-order]');
      if (qo) { e.preventDefault(); openQuickOrder(qo.getAttribute('data-quick-order')); return; }
      if (t.closest('[data-modal-close]')) {
        var m = t.closest('.modal');
        if (m) closeOverlay(m);
        return;
      }
      var share = t.closest('[data-share]');
      if (share) { e.preventDefault(); sharePage(); return; }
      var inc = t.closest('[data-cart-inc], [data-cart-dec]');
      if (inc) {
        var cart = getCart();
        cart.forEach(function (item) {
          if (item.slug === inc.getAttribute('data-slug') && item.size === inc.getAttribute('data-size') && item.frame === inc.getAttribute('data-frame')) {
            item.qty = inc.hasAttribute('data-cart-inc') ? Math.min(20, item.qty + 1) : Math.max(0, item.qty - 1);
          }
        });
        var filtered = cart.filter(function (i) { return i.qty > 0; });
        saveCart(filtered);
        return;
      }
      var rm = t.closest('[data-cart-remove]');
      if (rm) {
        removeLine(rm.getAttribute('data-slug'), rm.getAttribute('data-size'), rm.getAttribute('data-frame'));
        return;
      }
      var add = t.closest('[data-qv-add]');
      if (add) {
        var qvRoot = add.closest('[data-qv]');
        var active = qvRoot.querySelector('.size-option.is-active');
        addToCart(qvRoot.getAttribute('data-slug'), active ? active.getAttribute('data-qv-size') : 's', 'none', 1);
        closeOverlay($('[data-modal="quick-view"]'));
        renderCartDrawer();
        return;
      }
      var qvSize = t.closest('[data-qv-size]');
      if (qvSize) {
        var root = qvSize.closest('[data-qv]');
        $$('.size-option', root).forEach(function (b) { b.classList.remove('is-active'); b.setAttribute('aria-pressed', 'false'); });
        qvSize.classList.add('is-active');
        qvSize.setAttribute('aria-pressed', 'true');
        var priceEl = root.querySelector('[data-qv-price]');
        if (priceEl) priceEl.textContent = money(parseInt(qvSize.getAttribute('data-price'), 10));
        return;
      }
    });

    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeAll();
    });

    window.addEventListener('storage', function (e) {
      if (!e.key) return;
      if (e.key === 'ottisk:cart') { updateCartBadges(); renderCartDrawer(); document.dispatchEvent(new CustomEvent('ottisk:cart')); }
      if (e.key === 'ottisk:favorites') { syncFavs(); document.dispatchEvent(new CustomEvent('ottisk:favorites')); }
    });

    var searchInput = $('[data-search-input]');
    if (searchInput) {
      var timer = null;
      searchInput.addEventListener('input', function () {
        clearTimeout(timer);
        var value = searchInput.value;
        timer = setTimeout(function () { renderSearch(value); }, 120);
      });
    }

    var quickForm = document.querySelector('[data-modal="quick-order"]');
    if (quickForm) {
      quickForm.addEventListener('submit', function () {
        var form = quickForm.querySelector('[data-quick-order-form]');
        if (!form) return;
        var name = form.querySelector('[name="name"]');
        var phone = form.querySelector('[name="phone"]');
        var ok = true;
        if (!name.value.trim()) { fieldError(name, true); ok = false; } else fieldError(name, false);
        if (!validPhone(phone.value)) { fieldError(phone, true); ok = false; } else fieldError(phone, false);
        if (!ok) return;
        var num = orderNumber();
        closeOverlay(quickForm);
        openSuccess('<div class="success-block"><div class="success-block__mark">' + icon('check') + '</div><h2>Заявка принята</h2><p>Перезвоним в течение 15 минут в рабочее время, чтобы согласовать размер, раму и доставку.</p><p class="success-block__num">Номер заявки: <b>' + num + '</b></p><button class="btn" type="button" data-modal-close>Хорошо</button></div>');
      });
    }

    var qvModal = document.querySelector('[data-modal="quick-view"]');
    if (qvModal) {
      qvModal.addEventListener('submit', function (e) { e.preventDefault(); });
    }
  }

  function initMobileBarState() {
    var path = location.pathname.split('/').pop() || 'index.html';
    $$('.mobile-bar a').forEach(function (link) {
      var href = link.getAttribute('href') || '';
      if (href === path || (path.indexOf('product-') === 0 && href === 'catalog.html')) {
        link.classList.add('is-active');
        link.setAttribute('aria-current', 'page');
      }
    });
  }

  function sharePage() {
    var title = document.title;
    var url = location.href;
    if (navigator.share) {
      navigator.share({ title: title, url: url }).catch(function () {});
      return;
    }
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).then(function () { toast('Ссылка скопирована'); }).catch(function () { toast('Не удалось скопировать ссылку', 'error'); });
    }
  }


  /* ---------- Товар, цены и скидки (практика №15) ---------- */
  function formatPrice(price) {
    if (typeof price !== 'number' || !isFinite(price) || price < 0) return 'Цена не указана';
    return money(price);
  }

  function calculateDiscount(price, discountPercent) {
    const percent = Number(discountPercent) || 0;
    if (typeof price !== 'number' || percent <= 0 || percent > 100) return 0;
    return Math.round(price * percent / 100);
  }

  function calculateFinalPrice(price, discountPercent) {
    if (typeof price !== 'number' || price < 0) return 0;
    return Math.max(0, price - calculateDiscount(price, discountPercent));
  }

  function getProductStatus(item) {
    const validPrice = item && typeof item.price === 'number' && item.price > 0;
    if (!validPrice) return 'Цена не указана';
    return item.isAvailable ? 'В наличии' : 'Нет в наличии';
  }

  function createProductSummary(item) {
    if (!item) return '';
    const status = getProductStatus(item);
    let summary = '«' + item.title + '» — ' + formatPrice(calculateFinalPrice(item.price, item.discountPercent));
    if (item.discountPercent > 0) {
      summary += ' со скидкой ' + item.discountPercent + '%' + (item.promoCode ? ' по промокоду ' + item.promoCode : '');
    }
    return summary + '. ' + status + '.';
  }

  function initProductSummary() {
    const item = window.SHOP_PRODUCT;
    if (!item) return;

    const message = $('.js-message');
    const output = $('.product-output');
    if (message) message.textContent = 'Каталог обновлён: ' + PRODUCTS.length + ' работ в наличии.';
    if (output) output.textContent = createProductSummary(item);

    console.log('Товар:', item);
    console.log('Цена без скидки:', formatPrice(item.price));
    console.log('Скидка ' + item.discountPercent + '%:', formatPrice(calculateDiscount(item.price, item.discountPercent)));
    console.log('Цена со скидкой:', formatPrice(calculateFinalPrice(item.price, item.discountPercent)));
    console.log('Статус:', getProductStatus(item));
    console.log('Краткое описание:', createProductSummary(item));
  }

  /* ---------- init ---------- */
  function init() {
    initTheme();
    updateCartBadges();
    syncFavs();
    renderCartDrawer();
    bindEvents();
    initHeader();
    initMobileMenu();
    initToTop();
    initNewsletter();
    initContactForm();
    initReveal();
    initMobileBarState();
    initProductSummary();
    document.dispatchEvent(new CustomEvent('ottisk:ready'));
  }

  window.OTTISKUI = {
    data: DATA,
    productsBySlug: productsBySlug,
    money: money,
    icon: icon,
    esc: esc,
    plural: plural,
    starsHTML: starsHTML,
    store: store,
    getCart: getCart,
    addToCart: addToCart,
    setQty: setQty,
    removeLine: removeLine,
    clearCart: clearCart,
    linePrice: linePrice,
    sizeById: sizeById,
    frameById: frameById,
    subtotal: subtotal,
    discount: discount,
    getPromo: getPromo,
    promoInfo: promoInfo,
    setPromo: setPromo,
    totals: totals,
    shippingCost: shippingCost,
    getFavs: getFavs,
    isFav: isFav,
    toggleFav: toggleFav,
    syncFavs: syncFavs,
    toast: toast,
    openOverlay: openOverlay,
    closeOverlay: closeOverlay,
    closeAll: closeAll,
    openQuickView: openQuickView,
    openQuickOrder: openQuickOrder,
    openSuccess: openSuccess,
    orderNumber: orderNumber,
    cardHTML: cardHTML,
    observeReveal: observeReveal,
    validEmail: validEmail,
    validPhone: validPhone,
    fieldError: fieldError,
    renderCartDrawer: renderCartDrawer,
    updateCartBadges: updateCartBadges,
    updateFavCounters: syncFavs
  };

  window.OTTISK_JS = {
    product: window.SHOP_PRODUCT || null,
    formatPrice: formatPrice,
    calculateDiscount: calculateDiscount,
    calculateFinalPrice: calculateFinalPrice,
    getProductStatus: getProductStatus,
    createProductSummary: createProductSummary
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
