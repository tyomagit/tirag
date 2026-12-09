/* ТИРАЖ — страница избранного */
(function () {
  'use strict';
  var UI = window.TIRAGUI;
  var grid = document.querySelector('[data-favorites-grid]');
  if (!grid) return;
  var empty = document.querySelector('[data-favorites-empty]');
  var countEl = document.querySelector('[data-fav-page-count]');

  function render() {
    var slugs = UI.getFavs();
    if (countEl) {
      countEl.textContent = slugs.length + ' ' + UI.plural(slugs.length, 'работа', 'работы', 'работ');
    }
    if (!slugs.length) {
      grid.innerHTML = '';
      grid.hidden = true;
      if (empty) empty.hidden = false;
      return;
    }
    grid.hidden = false;
    if (empty) empty.hidden = true;
    grid.innerHTML = slugs.map(function (slug) {
      var p = UI.productsBySlug[slug];
      return p ? UI.cardHTML(p) : '';
    }).join('');
    UI.syncFavs();
  }

  render();
  document.addEventListener('tirag:favorites', render);
})();
