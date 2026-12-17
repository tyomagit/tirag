# «ОТТИСК» — бизнес-логика магазина на Go

Две функции бизнес-логики магазина переписаны с JavaScript на Go и лежат в `backend/`:

- `CalculateOrder(subtotal, promoCode)` — применение скидки/промокода, доставка и итог заказа;
- `FormatPrice(amount)` — простое форматирование цены: `2990` → `2 990 ₽`, `0` → `0 ₽`.

`backend/` — отдельный Go-модуль `github.com/tyomagit/tirag/backend` (Go 1.22+, без внешних зависимостей). Это **демонстрационное дублирование** клиентской бизнес-логики: правила те же, что в `js/main.js` и `js/data.js`; сайт на GitHub Pages остаётся статическим, формулы считаются в браузере, а Go-модуль сайтом не используется.

## Две функции

Пакет `shop` (`backend/shop/shop.go`) экспортирует **ровно две функции** и тип `OrderTotals`; остальные функции и типы неэкспортируемые.

### `CalculateOrder` — скидка, промокод, доставка и итог

```go
type OrderTotals struct {
	Subtotal int    `json:"subtotal"`
	Discount int    `json:"discount"`
	Shipping int    `json:"shipping"`
	Total    int    `json:"total"`
	Promo    string `json:"promo"`
}

func CalculateOrder(subtotal int, promoCode string) OrderTotals
```

Правила (порт `discount()`, `shippingCost()`, `totals()` из `js/main.js` и блока `promo` из `js/data.js`):

| Правило | Поведение |
| --- | --- |
| Отрицательный подытог | Приводится к `0` |
| Промокод | Обрезается по краям и переводится в верхний регистр |
| `OTTISK10` | Скидка 10 % при любой сумме |
| `MUZEI15` | Скидка 15 % только при `subtotal >= 10000` |
| Неизвестный промокод или минимум не достигнут | `Discount = 0`, `Promo = ""` |
| Скидка | `round(subtotal * percent / 100)` через `math.Round` — как `Math.round` в JS для положительных значений (299,5 → 300) |
| Доставка | `0` при `subtotal <= 0` или `subtotal >= 5000`, иначе `390` |
| Итог | `max(0, subtotal - discount) + shipping` |
| `Promo` | Нормализованный код, только если промокод применён; иначе `""` |

Примеры:

| `subtotal` | `promo` | `discount` | `shipping` | `total` | `promo` в ответе |
| ---: | --- | ---: | ---: | ---: | --- |
| 2990 | `OTTISK10` | 299 | 390 | 3081 | `OTTISK10` |
| 10870 | `OTTISK10` | 1087 | 0 | 9783 | `OTTISK10` |
| 10000 | `MUZEI15` | 1500 | 0 | 8500 | `MUZEI15` |
| 9999 | `MUZEI15` | 0 | 0 | 9999 | `""` |
| 4999 | — | 0 | 390 | 5389 | `""` |
| 5000 | — | 0 | 0 | 5000 | `""` |
| 2990 | `"  ottisk10  "` | 299 | 390 | 3081 | `OTTISK10` |
| 10010 | `MUZEI15` | 1502 | 0 | 8508 | `MUZEI15` |
| -500 | `OTTISK10` | 0 | 0 | 0 | `OTTISK10` |

### `FormatPrice` — форматирование цены

```go
func FormatPrice(amount int) string
```

- Целая сумма в рублях: разряды разделяются обычными пробелами, в конце — `" ₽"`.
- `0` → `"0 ₽"`; отрицательное значение приводится к нулю → `"0 ₽"` (зафиксировано в комментарии к функции и в тестах).
- Копеек нет.
- В JS `formatPrice()` для отрицательного значения вернул бы «Цена не указана»; Go-функция по условию просто форматирует сумму и приводит отрицательную к нулю.

| `amount` | Результат |
| ---: | --- |
| 2990 | `2 990 ₽` |
| 2691 | `2 691 ₽` |
| 0 | `0 ₽` |
| -100 | `0 ₽` |
| 999 | `999 ₽` |
| 1000 | `1 000 ₽` |
| 10000 | `10 000 ₽` |
| 1000000 | `1 000 000 ₽` |
| 1234567 | `1 234 567 ₽` |

## Соответствие JavaScript

| JS | Go |
| --- | --- |
| `promo` в `js/data.js`: `OTTISK10` (10 %), `MUZEI15` (15 %, `min: 10000`) | `promos` в `shop/shop.go` |
| `discount()`, `shippingCost()`, `totals()` в `js/main.js` | `CalculateOrder` |
| `money()` / `formatPrice()` в `js/main.js` | `FormatPrice` |

Детали:

- `Promo` в `OrderTotals` — только применённый нормализованный код; в JS `getPromo()` может вернуть сохранённый код, даже если скидка не сработала из-за минимума.
- `CalculateOrder` считает доставку по умолчанию (`shippingCost()`: 390 или бесплатно). Варианты СДЭК (490) и самовывоз (0) из `js/checkout.js` не входят.
- В JS `totals()` дополнительно отдаёт `count`, `freeFrom`, `left`; в Go `OrderTotals` содержит только расчёт заказа.

## Структура

```text
backend/
├── go.mod                   # module github.com/tyomagit/tirag/backend, go 1.22, без зависимостей
├── shop/
│   ├── shop.go              # CalculateOrder, FormatPrice и OrderTotals
│   └── shop_test.go         # табличные тесты обеих функций
└── README.md
.github/workflows/go.yml     # CI: gofmt, go test ./..., go vet ./... в backend/
```

## Тесты

```bash
cd backend
gofmt -l .        # пусто — все файлы отформатированы
go test ./...
go vet ./...
```

Фактический вывод (время может отличаться):

```text
$ gofmt -l .
$ go test ./...
ok  	github.com/tyomagit/tirag/backend/shop	0.191s
$ go vet ./...
```

В `shop/shop_test.go` — только табличные тесты обеих функций:

- `TestCalculateOrder` — 30 кейсов: промокоды и минимумы, порог доставки 4999/5000, округления 299.5/300.5/249.5/499.9/999.9/1501.5/1619.85, отрицательный и нулевой подытог;
- `TestFormatPrice` — 17 кейсов: 0, отрицательные, 1–7 разрядов, 2990, 2691, 1000000.

Тесты не читают файлы сайта и не требуют сети.

## CI

`.github/workflows/go.yml` запускается на `push` и `pull_request`: `actions/checkout@v4`, `actions/setup-go@v5` с `go-version-file: backend/go.mod`, затем в каталоге `backend/` — `gofmt -l .`, `go test ./...`, `go vet ./...`. Внешних зависимостей нет, `go.sum` не нужен.

## Ограничения

- Сайт на GitHub Pages статический; Go-модуль сайтом не используется. Это порт (демонстрационное дублирование) логики: меняете правила в JS — синхронно меняйте Go и тесты.
- Нет корзины, размеров и рам, вариантов доставки СДЭК/самовывоз, заказов, оплаты и хранения данных: `CalculateOrder` работает с готовым `subtotal`.
- `FormatPrice` — только целые рубли; отрицательные суммы приводятся к `0 ₽`.
