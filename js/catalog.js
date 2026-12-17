/* ОТТИСК — каталог: фильтры, сортировка, счётчик */
(function () {
  'use strict';
  var UI = window.OTTISKUI;
  var grid = document.querySelector('[data-catalog-grid]');
  if (!grid) return;
  var cards = Array.prototype.slice.call(grid.querySelectorAll('.product-card'));
  var aside = document.querySelector('[data-catalog-aside]');
  var toggle = document.querySelector('[data-filters-toggle]');
  var countEl = document.querySelector('[data-catalog-count]');
  var emptyEl = document.querySelector('[data-catalog-empty]');
  var chipsEl = document.querySelector('[data-active-filters]');
  var sortEl = document.querySelector('[data-sort]');
  var total = cards.length;

  var COLLECTION_TITLES = {};
  (UI.data.collections || []).forEach(function (c) { COLLECTION_TITLES[c.id] = c.title; });
  var ORIENT_TITLES = { portrait: 'Вертикальный', landscape: 'Горизонтальный', square: 'Квадратный' };

  var state = { collection: 'all', era: [], orientation: [], tag: [], sort: 'popular' };

  function readParams() {
    var params = new URLSearchParams(location.search);
    if (params.get('collection') && COLLECTION_TITLES[params.get('collection')]) state.collection = params.get('collection');
    if (params.get('era')) state.era = params.get('era').split(',').filter(Boolean);
    if (params.get('orientation')) state.orientation = params.get('orientation').split(',').filter(Boolean);
    if (params.get('tag')) state.tag = params.get('tag').split(',').filter(Boolean);
    if (params.get('sort')) state.sort = params.get('sort');
    if (params.get('q')) { state.q = params.get('q'); }
  }

  function syncControls() {
    document.querySelectorAll('input[name="collection"]').forEach(function (input) {
      input.checked = input.value === state.collection;
    });
    ['era', 'orientation', 'tag'].forEach(function (group) {
      document.querySelectorAll('input[name="' + group + '"]').forEach(function (input) {
        input.checked = state[group].indexOf(input.value) > -1;
      });
    });
    if (sortEl) sortEl.value = state.sort;
  }

  function matches(card) {
    if (state.collection !== 'all' && card.getAttribute('data-collection') !== state.collection) return false;
    if (state.era.length && state.era.indexOf(card.getAttribute('data-era')) === -1) return false;
    if (state.orientation.length && state.orientation.indexOf(card.getAttribute('data-orientation')) === -1) return false;
    if (state.tag.length) {
      var isHit = card.querySelector('.product-card__badge') && card.querySelector('.product-card__badge').textContent.trim() === 'Хит';
      var isNew = card.getAttribute('data-new') === '1';
      var ok = (state.tag.indexOf('hit') > -1 && isHit) || (state.tag.indexOf('new') > -1 && isNew);
      if (!ok) return false;
    }
    return true;
  }

  function sortCards(list) {
    var sorted = list.slice();
    if (state.sort === 'price-asc') sorted.sort(function (a, b) { return (+a.getAttribute('data-price')) - (+b.getAttribute('data-price')); });
    else if (state.sort === 'price-desc') sorted.sort(function (a, b) { return (+b.getAttribute('data-price')) - (+a.getAttribute('data-price')); });
    else if (state.sort === 'title') sorted.sort(function (a, b) {
      return a.querySelector('.product-card__title').textContent.trim().localeCompare(b.querySelector('.product-card__title').textContent.trim(), 'ru');
    });
    else if (state.sort === 'new') sorted.sort(function (a, b) {
      var an = +a.getAttribute('data-new'), bn = +b.getAttribute('data-new');
      if (an !== bn) return bn - an;
      return (+a.getAttribute('data-order')) - (+b.getAttribute('data-order'));
    });
    else sorted.sort(function (a, b) { return (+a.getAttribute('data-order')) - (+b.getAttribute('data-order')); });
    sorted.forEach(function (card) { grid.appendChild(card); });
  }

  function renderChips() {
    var chips = [];
    if (state.collection !== 'all') chips.push({ type: 'collection', value: 'all', label: COLLECTION_TITLES[state.collection] });
    state.era.forEach(function (v) { chips.push({ type: 'era', value: v, label: v }); });
    state.orientation.forEach(function (v) { chips.push({ type: 'orientation', value: v, label: ORIENT_TITLES[v] || v }); });
    state.tag.forEach(function (v) { chips.push({ type: 'tag', value: v, label: v === 'hit' ? 'Хиты' : 'Новинки' }); });
    chipsEl.innerHTML = chips.map(function (chip) {
      return '<button class="filter-chip" type="button" data-chip-type="' + chip.type + '" data-chip-value="' + chip.value + '" aria-label="Убрать фильтр: ' + chip.label + '">' + UI.esc(chip.label) + UI.icon('close') + '</button>';
    }).join('');
  }

  function updateURL() {
    var params = new URLSearchParams();
    if (state.collection !== 'all') params.set('collection', state.collection);
    if (state.era.length) params.set('era', state.era.join(','));
    if (state.orientation.length) params.set('orientation', state.orientation.join(','));
    if (state.tag.length) params.set('tag', state.tag.join(','));
    if (state.sort !== 'popular') params.set('sort', state.sort);
    var qs = params.toString();
    var next = location.pathname + (qs ? '?' + qs : '');
    history.replaceState(null, '', next);
  }

  function apply(push) {
    var visible = 0;
    cards.forEach(function (card) {
      var ok = matches(card);
      card.classList.toggle('is-hidden', !ok);
      if (ok) visible++;
    });
    sortCards(cards);
    if (countEl) countEl.textContent = visible;
    if (emptyEl) emptyEl.classList.toggle('is-visible', visible === 0);
    if (push !== false) renderChips();
    updateURL();
  }

  function onChange(input) {
    var name = input.name;
    if (name === 'collection') {
      state.collection = input.value;
    } else {
      var value = input.value;
      var list = state[name];
      var idx = list.indexOf(value);
      if (input.checked && idx === -1) list.push(value);
      if (!input.checked && idx > -1) list.splice(idx, 1);
    }
    apply();
  }

  function reset() {
    state = { collection: 'all', era: [], orientation: [], tag: [], sort: 'popular' };
    syncControls();
    apply();
  }

  readParams();
  syncControls();
  apply(false);

  document.querySelectorAll('input[name="collection"], input[name="era"], input[name="orientation"], input[name="tag"]').forEach(function (input) {
    input.addEventListener('change', function () { onChange(input); });
  });

  if (sortEl) {
    sortEl.addEventListener('change', function () { state.sort = sortEl.value; apply(); });
  }

  if (toggle && aside) {
    toggle.addEventListener('click', function () {
      var open = aside.classList.toggle('is-open');
      toggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
  }

  document.querySelectorAll('[data-filter-reset]').forEach(function (btn) {
    btn.addEventListener('click', reset);
  });

  chipsEl.addEventListener('click', function (e) {
    var chip = e.target.closest('[data-chip-type]');
    if (!chip) return;
    var type = chip.getAttribute('data-chip-type');
    var value = chip.getAttribute('data-chip-value');
    if (type === 'collection') state.collection = 'all';
    else {
      var list = state[type];
      var i = list.indexOf(value);
      if (i > -1) list.splice(i, 1);
    }
    syncControls();
    apply();
  });

  window.addEventListener('popstate', function () { readParams(); syncControls(); apply(false); });
})();
