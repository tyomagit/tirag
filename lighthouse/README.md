# Lighthouse-аудит доступности

**Дата проверки:** 2026-12-17  
**Инструмент:** Lighthouse 12.8.2, Google Chrome в headless-режиме (`--headless=new`), категория Accessibility, мобильная эмуляция по умолчанию.  
**Стенд:** локальная копия сайта «ОТТИСК», `http://127.0.0.1:8892/tirag/`.

## Результаты

| Страница | Оценка Accessibility | Файл отчёта |
| --- | --- | --- |
| Главная (`index.html`) | 100 | [accessibility-index.html](./accessibility-index.html) |
| Каталог (`catalog.html`) | 100 | [accessibility-catalog.html](./accessibility-catalog.html) |
| Оформление заказа (`checkout.html`) | 100 | [accessibility-checkout.html](./accessibility-checkout.html) |
| Страница товара (`product-klimt-kiss.html`) | 100 | [accessibility-product.html](./accessibility-product.html) |
| Корзина с двумя товарами (`cart.html`) | 100 | [accessibility-cart.html](./accessibility-cart.html) |
| Контакты и Яндекс Карта (`contacts.html`) | 100 | [accessibility-contacts.html](./accessibility-contacts.html) |
| Личный кабинет, React (`account.html`) | 100 | [accessibility-account.html](./accessibility-account.html) |
| Избранное, React (`favorites.html`) | 100 | [accessibility-favorites.html](./accessibility-favorites.html) |

Дополнительно проверены: `about.html` — 100, `delivery.html` — 100.

HTML-отчёты сохранены в этой папке (`lighthouse/`) и открываются в браузере автономно. Все оценки сняты после ребрендинга, перевода личного кабинета и избранного на React и правок футера (17 декабря 2026 года).

## Команда запуска

```bash
export CHROME_PATH="/Applications/Google Chrome.app/Contents/MacOS/Google Chrome"
node /tmp/lh/node_modules/lighthouse/cli/index.js \
  "http://127.0.0.1:8892/tirag/index.html" \
  --only-categories=accessibility \
  --chrome-flags="--headless=new --no-sandbox --disable-gpu" \
  --output=html \
  --output-path="lighthouse/accessibility-index.html" \
  --quiet
```

Для остальных страниц меняются URL и путь сохранения. Страницы с состоянием перед прогоном наполняются в `localStorage` (ключи `ottisk:*`): `checkout.html` и `cart.html` — двумя товарами, `favorites.html` — тремя работами, `account.html` — профилем, двумя заказами, тремя работами в избранном и двумя отзывами. Lighthouse запускается с `--port` и `--disable-storage-reset`, чтобы сохранённое состояние не сбрасывалось.

## Примечания

- `checkout.html` при пустой корзине перенаправляет на `cart.html`, поэтому перед прогоном в `localStorage` добавлены две позиции (`ottisk:cart`). Отчёт снят с формы оформления заказа.
- Отчёт по корзине также снят с наполненной корзиной: так проверяются промокод, строки заказа и кнопка корзины со счётчиком.
- Главная и страница контактов содержат встроенную Яндекс Карту: у `iframe` задан `title` (аудит `frame-title` пройден), карта загружается лениво; рядом есть текстовая ссылка «Открыть в Яндекс Картах».
- В ходе аудита исправлены: недостаточная область нажатия ссылок телефона и почты в подвале, порядок заголовков в каталоге, ширина поля промокода и доступное имя кнопки корзины со счётчиком.
- React-страницы проверены в состояниях с данными: личный кабинет — профиль, заказы, избранное и отзывы; избранное — три работы. Тема, шапка, подвал, мобильная панель, вкладки и формы используют ту же доступную разметку, что и основной сайт.
- Отчёты по главной, товару, контактам, корзине, оформлению, личному кабинету и избранному перегенерированы после ребрендинга, React-версии и правок футера; оценки — 100/100.
- На живой версии на GitHub Pages 17 декабря 2026 года дополнительно проверены главная, личный кабинет и избранное — 100/100; все страницы, ассеты и файлы документов отдаются с кодом 200.
