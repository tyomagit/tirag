/* ОТТИСК — страница корзины */
(function () {
  'use strict';
  var UI = window.OTTISKUI;
  var listEl = document.querySelector('[data-cart-list]');
  if (!listEl) return;
  var emptyEl = document.querySelector('[data-cart-empty]');
  var aside = document.querySelector('[data-cart-aside]');
  var promoForm = document.querySelector('[data-promo-form]');
  var promoMsg = document.querySelector('[data-promo-message]');
  var promoInput = document.querySelector('[data-promo-input]');

  function lineHTML(item) {
    var p = UI.productsBySlug[item.slug];
    var size = UI.sizeById(item.size).size;
    var frame = UI.frameById(item.frame);
    var price = UI.linePrice(item);
    return '<article class="cart-item">' +
      '<a class="cart-item__media" href="' + p.url + '" aria-label="Открыть ' + UI.esc(p.title) + '"><img src="' + p.image + '" alt="' + UI.esc(p.alt) + '" loading="lazy"></a>' +
      '<div><p class="cart-item__artist">' + UI.esc(p.artist) + ' · ' + UI.esc(p.year) + '</p>' +
      '<h2 class="cart-item__title"><a href="' + p.url + '">' + UI.esc(p.title) + '</a></h2>' +
      '<p class="cart-item__meta">' + size.label + ' · ' + (frame.price ? frame.label : 'без рамы') + '</p>' +
      '<div class="cart-item__controls"><div class="qty">' +
      '<button type="button" data-cart-dec data-slug="' + item.slug + '" data-size="' + item.size + '" data-frame="' + item.frame + '" aria-label="Уменьшить количество">' + UI.icon('minus') + '</button>' +
      '<span>' + item.qty + '</span>' +
      '<button type="button" data-cart-inc data-slug="' + item.slug + '" data-size="' + item.size + '" data-frame="' + item.frame + '" aria-label="Увеличить количество">' + UI.icon('plus') + '</button></div>' +
      '<button class="cart-item__remove" type="button" data-cart-remove data-slug="' + item.slug + '" data-size="' + item.size + '" data-frame="' + item.frame + '">' + UI.icon('trash') + 'Удалить</button></div></div>' +
      '<div class="cart-item__price">' + UI.money(price * item.qty) + '<small>' + UI.money(price) + ' за 1 шт.</small></div></article>';
  }

  function setText(sel, value) {
    var el = document.querySelector(sel);
    if (el) el.textContent = value;
  }

  function render() {
    var cart = UI.getCart();
    var empty = cart.length === 0;
    if (emptyEl) emptyEl.hidden = !empty;
    listEl.hidden = empty;
    if (aside) aside.style.display = empty ? 'none' : '';
    var layout = document.querySelector('.cart-layout');
    if (layout) layout.classList.toggle('is-empty', empty);
    if (empty) { listEl.innerHTML = ''; return; }

    listEl.innerHTML = cart.map(lineHTML).join('');
    var t = UI.totals();
    setText('[data-subtotal]', UI.money(t.subtotal));
    setText('[data-shipping]', t.shipping === 0 ? 'Бесплатно' : UI.money(t.shipping));
    setText('[data-total]', UI.money(t.total));
    setText('[data-discount]', '−' + UI.money(t.discount));
    var discountRow = document.querySelector('[data-discount-row]');
    if (discountRow) discountRow.hidden = t.discount <= 0;
    var promoName = document.querySelector('[data-promo-name]');
    var pr = UI.promoInfo();
    if (promoName) promoName.textContent = pr ? '· ' + pr.code : '';

    var fill = document.querySelector('[data-progress-fill]');
    var left = document.querySelector('[data-progress-left]');
    var label = document.querySelector('[data-progress-text]');
    if (fill) fill.style.width = Math.min(100, Math.round(t.subtotal / t.freeFrom * 100)) + '%';
    if (left) left.textContent = t.left > 0 ? UI.money(t.left) : 'бесплатно';
    if (label) label.textContent = t.left > 0 ? 'До бесплатной доставки' : 'Доставка бесплатная';
  }

  function showPromoMessage(text, type) {
    if (!promoMsg) return;
    promoMsg.textContent = text;
    promoMsg.className = 'promo-message is-visible ' + (type === 'error' ? 'is-error' : 'is-ok');
  }

  if (promoForm) {
    promoForm.addEventListener('submit', function (e) {
      e.preventDefault();
      var result = UI.setPromo(promoInput ? promoInput.value : '');
      if (result.ok) {
        showPromoMessage(result.removed ? 'Промокод снят.' : 'Промокод ' + result.code + ' применён: ' + result.info.hint, 'ok');
      } else {
        showPromoMessage(result.message, 'error');
      }
      render();
    });
  }

  render();
  document.addEventListener('ottisk:cart', render);
})();
