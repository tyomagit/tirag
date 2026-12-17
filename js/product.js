/* ОТТИСК — страница работы: цена, размер, рама, отзывы */
(function () {
  'use strict';
  var UI = window.OTTISKUI;
  var root = document.querySelector('[data-product-info]');
  if (!root) return;
  var slug = root.getAttribute('data-slug');
  var product = UI.productsBySlug[slug];
  if (!product) return;

  var state = { size: 's', frame: 'none' };

  function sizeIndex(id) {
    for (var i = 0; i < UI.data.sizes.length; i++) if (UI.data.sizes[i].id === id) return i;
    return 0;
  }
  function framePrice(id) {
    var f = UI.frameById(id);
    return f ? f.price : 0;
  }
  function unitPrice() {
    return product.prices[sizeIndex(state.size)] + framePrice(state.frame);
  }
  function updatePrice() {
    var price = UI.money(unitPrice());
    var main = root.querySelector('[data-product-price]');
    if (main) main.textContent = price;
    var note = root.querySelector('[data-price-note]');
    if (note) {
      var size = UI.data.sizes[sizeIndex(state.size)];
      var frame = UI.frameById(state.frame);
      note.textContent = size.label + ' · ' + (frame.price ? frame.label.toLowerCase() : 'без рамы');
    }
    var buybar = document.querySelector('[data-buybar-price]');
    if (buybar) buybar.textContent = price;
  }

  root.querySelectorAll('[data-size]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.size = btn.getAttribute('data-size');
      root.querySelectorAll('[data-size]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      updatePrice();
    });
  });
  root.querySelectorAll('[data-frame]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      state.frame = btn.getAttribute('data-frame');
      root.querySelectorAll('[data-frame]').forEach(function (b) {
        b.classList.toggle('is-active', b === btn);
        b.setAttribute('aria-pressed', b === btn ? 'true' : 'false');
      });
      updatePrice();
    });
  });

  document.querySelectorAll('[data-add-to-cart]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      UI.addToCart(slug, state.size, state.frame, 1);
      UI.renderCartDrawer();
      UI.openOverlay(document.querySelector('[data-cart-drawer]'));
    });
  });

  var mainImg = document.querySelector('[data-gallery-main]');
  document.querySelectorAll('[data-gallery]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (!mainImg) return;
      mainImg.removeAttribute('srcset');
      mainImg.removeAttribute('sizes');
      mainImg.src = btn.getAttribute('data-gallery');
      mainImg.alt = btn.getAttribute('data-gallery').indexOf('-detail') > -1
        ? 'Фрагмент репродукции «' + product.title + '»'
        : 'Репродукция картины «' + product.title + '» — ' + product.artist + ', ' + product.year;
      document.querySelectorAll('[data-gallery]').forEach(function (b) { b.classList.toggle('is-active', b === btn); });
    });
  });

  /* ---------- отзывы ---------- */
  function localReviews() {
    var all = UI.store.get('reviews', []);
    return Array.isArray(all) ? all.filter(function (r) { return r && r.slug === slug; }) : [];
  }
  function allReviews() {
    var seed = (UI.data.reviews || []).filter(function (r) { return r.slug === slug; });
    return seed.concat(localReviews()).sort(function (a, b) { return (b.date || '').localeCompare(a.date || ''); });
  }
  function months() {
    return ['января','февраля','марта','апреля','мая','июня','июля','августа','сентября','октября','ноября','декабря'];
  }
  function fmtDate(iso) {
    if (!iso) return '';
    var p = iso.split('-');
    return parseInt(p[2], 10) + ' ' + months()[parseInt(p[1], 10) - 1] + ' ' + p[0];
  }
  function renderReviews() {
    var list = allReviews();
    var avg = list.length ? list.reduce(function (s, r) { return s + (+r.rating || 5); }, 0) / list.length : 5;
    var avgEl = document.querySelector('[data-reviews-avg]');
    var countEl = document.querySelector('[data-reviews-count]');
    if (avgEl) avgEl.textContent = avg.toFixed(1).replace('.', ',');
    if (countEl) countEl.textContent = list.length + ' ' + UI.plural(list.length, 'отзыв', 'отзыва', 'отзывов');
    var listEl = document.querySelector('[data-reviews-list]');
    if (listEl) {
      listEl.innerHTML = list.map(function (r) {
        return '<article class="review"><div class="review__head"><span class="review__author">' + UI.esc(r.name) + '</span><span class="review__badge">' + (r.local ? 'Новый отзыв' : 'Покупка подтверждена') + '</span><span class="review__date">' + fmtDate(r.date) + '</span></div>' +
          UI.starsHTML(+r.rating || 5) +
          '<p class="review__text">' + UI.esc(r.text) + '</p></article>';
      }).join('');
    }
    var summary = document.querySelector('[data-reviews-summary]');
    if (summary) {
      var bars = summary.querySelectorAll('.rating-bar');
      bars.forEach(function (bar, i) {
        var star = 5 - i;
        var n = list.filter(function (r) { return (+r.rating || 5) === star; }).length;
        var fill = bar.querySelector('.rating-bar__fill');
        if (fill) fill.style.width = Math.round(n / Math.max(1, list.length) * 100) + '%';
      });
    }
  }

  var ratingInput = document.querySelector('[data-rating-input]');
  var ratingValue = 5;
  if (ratingInput) {
    ratingInput.querySelectorAll('[data-rating-value]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        ratingValue = parseInt(btn.getAttribute('data-rating-value'), 10);
        ratingInput.querySelectorAll('[data-rating-value]').forEach(function (b) {
          var on = (+b.getAttribute('data-rating-value')) <= ratingValue;
          b.classList.toggle('is-active', on);
          b.setAttribute('aria-pressed', on ? 'true' : 'false');
        });
      });
    });
  }

  var reviewForm = document.querySelector('[data-review-form]');
  if (reviewForm) {
    reviewForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = reviewForm.querySelector('[name="name"]');
      var text = reviewForm.querySelector('[name="text"]');
      var ok = true;
      if (name.value.trim().length < 2) { UI.fieldError(name, true); ok = false; } else UI.fieldError(name, false);
      if (text.value.trim().length < 3) { UI.fieldError(text, true); ok = false; } else UI.fieldError(text, false);
      if (!ok) return;
      var all = UI.store.get('reviews', []);
      all.push({
        slug: slug, name: name.value.trim(), text: text.value.trim(), rating: ratingValue,
        date: new Date().toISOString().slice(0, 10), local: true
      });
      UI.store.set('reviews', all);
      reviewForm.reset();
      ratingValue = 5;
      if (ratingInput) ratingInput.querySelectorAll('[data-rating-value]').forEach(function (b) { b.classList.add('is-active'); });
      renderReviews();
      UI.toast('Спасибо — отзыв опубликован');
    });
  }

  updatePrice();
  renderReviews();
})();
