/* ТИРАЖ — оформление заказа */
(function () {
  'use strict';
  var UI = window.TIRAGUI;
  var page = document.querySelector('[data-checkout-page]');
  if (!page) return;
  if (!UI.getCart().length) { location.replace('cart.html'); return; }

  var form = document.querySelector('[data-checkout-form]');
  var itemsEl = document.querySelector('[data-order-items]');
  var successEl = document.querySelector('[data-checkout-success]');
  var summary = document.querySelector('.checkout-summary');
  var deliveryFields = document.querySelector('[data-delivery-fields]');

  function deliveryCost() {
    var method = form.querySelector('input[name="delivery"]:checked').value;
    var sub = UI.subtotal();
    var free = UI.data.site.freeShipping || 5000;
    if (method === 'pickup') return 0;
    if (sub >= free) return 0;
    return method === 'cdek' ? 590 : 390;
  }

  function renderSummary() {
    var cart = UI.getCart();
    var sub = UI.subtotal();
    var disc = UI.discount();
    var shipping = deliveryCost();
    var total = Math.max(0, sub - disc) + shipping;
    itemsEl.innerHTML = cart.map(function (item) {
      var p = UI.productsBySlug[item.slug];
      var size = UI.sizeById(item.size).size;
      var frame = UI.frameById(item.frame);
      return '<div class="order-item"><span class="order-item__media"><img src="' + p.image + '" alt="' + UI.esc(p.alt) + '" loading="lazy"></span>' +
        '<span><span class="order-item__title">' + UI.esc(p.title) + ' · ' + item.qty + ' шт.</span>' +
        '<span class="order-item__meta">' + size.label + ' · ' + (frame.price ? frame.label : 'без рамы') + '</span></span>' +
        '<span class="order-item__price">' + UI.money(UI.linePrice(item) * item.qty) + '</span></div>';
    }).join('');
    var set = function (sel, val) { var el = document.querySelector(sel); if (el) el.textContent = val; };
    set('[data-subtotal]', UI.money(sub));
    set('[data-shipping]', shipping === 0 ? 'Бесплатно' : UI.money(shipping));
    set('[data-total]', UI.money(total));
    var discountRow = document.querySelector('[data-discount-row]');
    if (discountRow) discountRow.hidden = disc <= 0;
    set('[data-discount]', '−' + UI.money(disc));
  }

  function togglePickup() {
    var method = form.querySelector('input[name="delivery"]:checked').value;
    var pickup = method === 'pickup';
    if (deliveryFields) {
      deliveryFields.style.opacity = pickup ? '0.4' : '1';
      deliveryFields.querySelectorAll('input').forEach(function (input) {
        input.disabled = pickup;
        if (pickup) {
          if (input.name === 'city') input.value = 'Москва';
          if (input.name === 'address') input.value = 'Самовывоз: Нижняя Сыромятническая, 10, стр. 9';
        }
      });
    }
  }

  form.querySelectorAll('input[name="delivery"]').forEach(function (radio) {
    radio.addEventListener('change', function () { togglePickup(); renderSummary(); });
  });

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    var ok = true;
    var required = ['name', 'phone', 'email'];
    var method = form.querySelector('input[name="delivery"]:checked').value;
    if (method !== 'pickup') required = required.concat(['city', 'address']);
    required.forEach(function (name) {
      var input = form.querySelector('[name="' + name + '"]');
      if (!input || input.disabled) return;
      var value = input.value.trim();
      var valid = value.length > 1;
      if (name === 'email') valid = UI.validEmail(value);
      if (name === 'phone') valid = UI.validPhone(value);
      UI.fieldError(input, !valid);
      if (!valid) ok = false;
    });
    var agreement = form.querySelector('[data-checkout-agreement]');
    var agreementError = form.querySelector('[data-agreement-error]');
    if (!agreement.checked) {
      if (agreementError) agreementError.style.display = 'block';
      ok = false;
    } else if (agreementError) agreementError.style.display = 'none';
    if (!ok) {
      var firstInvalid = form.querySelector('.field--error input, .field--error textarea');
      if (firstInvalid) firstInvalid.focus();
      return;
    }

    var data = {};
    new FormData(form).forEach(function (v, k) { if (k !== 'agreement') data[k] = v; });
    var number = UI.orderNumber();
    var cart = UI.getCart();
    var order = {
      number: number,
      date: new Date().toISOString(),
      items: cart.map(function (item) {
        var p = UI.productsBySlug[item.slug];
        return { slug: item.slug, title: p.title, size: item.size, frame: item.frame, qty: item.qty, price: UI.linePrice(item) };
      }),
      customer: data,
      totals: { subtotal: UI.subtotal(), discount: UI.discount(), shipping: deliveryCost(), total: Math.max(0, UI.subtotal() - UI.discount()) + deliveryCost() },
      promo: UI.getPromo()
    };
    var orders = UI.store.get('orders', []);
    orders.push(order);
    UI.store.set('orders', orders);
    UI.clearCart();

    var numEl = document.querySelector('[data-order-number]');
    if (numEl) numEl.textContent = number;
    var textEl = document.querySelector('[data-success-text]');
    if (textEl && data.email) textEl.textContent = 'Подтверждение отправлено на ' + data.email + '. Менеджер свяжется с вами в течение рабочего дня, чтобы согласовать доставку.';
    page.style.display = 'none';
    if (summary) summary.style.display = 'none';
    if (successEl) {
      successEl.classList.add('is-visible');
      successEl.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    UI.toast('Заказ ' + number + ' оформлен');
  });

  form.querySelectorAll('input, textarea').forEach(function (input) {
    input.addEventListener('input', function () { UI.fieldError(input, false); });
  });

  togglePickup();
  renderSummary();
})();
