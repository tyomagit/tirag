# Lighthouse-аудит доступности

**Дата проверки:** 2026-12-16  
**Инструмент:** Lighthouse 12.8.2, Google Chrome в headless-режиме (`--headless=new`), категория Accessibility, мобильная эмуляция по умолчанию.  
**Стенд:** локальная копия сайта «ОТТИСК», `http://127.0.0.1:8894/`.

## Результаты

| Страница | Оценка Accessibility | Файл отчёта |
| --- | --- | --- |
| Главная (`index.html`) | 100 | [accessibility-index.html](./accessibility-index.html) |
| Каталог (`catalog.html`) | 100 | [accessibility-catalog.html](./accessibility-catalog.html) |
| Оформление заказа (`checkout.html`) | 100 | [accessibility-checkout.html](./accessibility-checkout.html) |
| Страница товара (`product-klimt-kiss.html`) | 100 | [accessibility-product.html](./accessibility-product.html) |
| Корзина с двумя товарами (`cart.html`) | 100 | [accessibility-cart.html](./accessibility-cart.html) |
| Контакты и Яндекс Карта (`contacts.html`) | 100 | [accessibility-contacts.html](./accessibility-contacts.html) |

Дополнительно проверены: `favorites.html` — 100 (в пустом и заполненном состоянии), `about.html` и `delivery.html` — 100.

HTML-отчёты сохранены в этой папке (`lighthouse/`) и открываются в браузере автономно. Все оценки сняты после исправлений ПР13 и адаптивных доработок ПР14 (адаптивные изображения, таблица характеристик); отчёты перегенерированы 16 декабря 2026 года.

## Команда запуска

```bash
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
node /tmp/lh/node_modules/lighthouse/cli/index.js \
  "http://127.0.0.1:8894/index.html" \
  --only-categories=accessibility \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
  --output=html \
  --output-path="lighthouse/accessibility-index.html" \
  --quiet
```

Для остальных страниц меняются URL и путь сохранения: `catalog.html` → `accessibility-catalog.html`, `checkout.html` → `accessibility-checkout.html`, `product-klimt-kiss.html` → `accessibility-product.html`, `cart.html` → `accessibility-cart.html`, `contacts.html` → `accessibility-contacts.html`.

## Примечания

- `checkout.html` при пустой корзине перенаправляет на `cart.html`, поэтому перед прогоном в `localStorage` добавлены две позиции (`ottisk:cart`), а Lighthouse запущен с `--port` и `--disable-storage-reset`. Отчёт снят с формы оформления заказа (`finalUrl` — `checkout.html`).
- Отчёт по корзине также снят с наполненной корзиной: так проверяются промокод, строки заказа и кнопка корзины со счётчиком.
- В ходе аудита исправлены: недостаточная область нажатия ссылок телефона и почты в подвале, порядок заголовков в каталоге, ширина поля промокода и доступное имя кнопки корзины со счётчиком.
- Главная и страница контактов содержат встроенную Яндекс Карту: у `iframe` задан `title` (аудит `frame-title` пройден), карта загружается лениво; рядом есть текстовая ссылка «Открыть в Яндекс Картах».
- Отчёты по главной, товару и контактам перегенерированы после добавления новых блоков и карты; оценки остались 100/100.
- HTML-отчёты в этой папке сняты до ребрендинга и будут перегенерированы после слияния ветки `feature/rebrand-ottisk`; доступность обновлённых главной, каталога, страницы товара и контактов перепроверена — 100/100.
