// Package shop содержит бизнес-правила магазина «ОТТИСК»: расчёт итогов
// заказа с промокодами и доставкой и форматирование цены.
//
// Пакет — порт клиентской логики из js/data.js и js/main.js (discount,
// shippingCost, totals, money/formatPrice). Зависимостей нет, только
// стандартная библиотека; наружу экспортируются ровно две функции —
// CalculateOrder и FormatPrice.
package shop

import (
	"math"
	"strconv"
	"strings"
)

const (
	// freeShippingFrom — бесплатная доставка от этой суммы (js/data.js: site.freeShipping).
	freeShippingFrom = 5000
	// shippingPrice — стоимость доставки по умолчанию (js/main.js: shippingCost).
	shippingPrice = 390
)

// OrderTotals — итоги заказа: подытог, скидка по промокоду, доставка, итог и
// применённый промокод. Поля совпадают по смыслу с totals() из js/main.js,
// но без count/freeFrom/left: Go-версия отдаёт только расчёт заказа.
type OrderTotals struct {
	Subtotal int    `json:"subtotal"`
	Discount int    `json:"discount"`
	Shipping int    `json:"shipping"`
	Total    int    `json:"total"`
	Promo    string `json:"promo"`
}

// promoRule — правило промокода: процент скидки и минимальная сумма заказа
// (0 — без минимума). Значения повторяют блок promo из js/data.js.
type promoRule struct {
	percent int
	min     int
}

// promos — промокоды магазина. Ключи нормализованы (верхний регистр).
// OTTISK10 действует всегда, MUZEI15 — при заказе от 10 000 ₽.
var promos = map[string]promoRule{
	"OTTISK10": {percent: 10},
	"MUZEI15":  {percent: 15, min: 10000},
}

// CalculateOrder считает итоги заказа для подытога и промокода. Это порт
// discount(), shippingCost() и totals() из js/main.js вместе с правилами
// промокодов из js/data.js.
//
// Правила:
//   - subtotal < 0 приводится к 0;
//   - промокод обрезается по краям и переводится в верхний регистр;
//   - OTTISK10 даёт 10 %, MUZEI15 — 15 % только при subtotal >= 10000;
//   - неизвестный промокод или не достигнутый минимум: Discount = 0 и Promo = "";
//   - скидка округляется до рубля через math.Round (для положительных значений
//     это совпадает с Math.round в JS);
//   - доставка бесплатна при subtotal <= 0 или subtotal >= 5000, иначе 390;
//   - Total = max(0, subtotal - discount) + shipping.
func CalculateOrder(subtotal int, promoCode string) OrderTotals {
	if subtotal < 0 {
		subtotal = 0
	}

	code := normalizePromoCode(promoCode)
	discount := 0
	applied := ""
	if rule, ok := promos[code]; ok && (rule.min == 0 || subtotal >= rule.min) {
		discount = int(math.Round(float64(subtotal) * float64(rule.percent) / 100))
		applied = code
	}

	shipping := shippingCost(subtotal)
	total := max(0, subtotal-discount) + shipping

	return OrderTotals{
		Subtotal: subtotal,
		Discount: discount,
		Shipping: shipping,
		Total:    total,
		Promo:    applied,
	}
}

// FormatPrice форматирует сумму в рублях: разряды разделены обычными
// пробелами, в конце стоит « ₽» (как money()/formatPrice() в js/main.js для
// целых сумм).
//
// Отрицательная сумма приводится к нулю: FormatPrice(-100) == "0 ₽";
// ноль форматируется как "0 ₽".
//
//	FormatPrice(2990) // "2 990 ₽"
//	FormatPrice(2691) // "2 691 ₽"
//	FormatPrice(0)    // "0 ₽"
//	FormatPrice(-100) // "0 ₽"
func FormatPrice(amount int) string {
	if amount <= 0 {
		return "0 ₽"
	}

	digits := strconv.Itoa(amount)
	first := len(digits) % 3
	if first == 0 {
		first = 3
	}

	var b strings.Builder
	b.Grow(len(digits) + len(digits)/3 + len(" ₽"))
	b.WriteString(digits[:first])
	for i := first; i < len(digits); i += 3 {
		b.WriteByte(' ')
		b.WriteString(digits[i : i+3])
	}
	b.WriteString(" ₽")
	return b.String()
}

// normalizePromoCode повторяет setPromo() из js/main.js: trim + верхний регистр.
func normalizePromoCode(code string) string {
	return strings.ToUpper(strings.TrimSpace(code))
}

// shippingCost повторяет shippingCost() из js/main.js: при пустом или
// достаточном для бесплатной доставки заказе — 0, иначе 390.
func shippingCost(subtotal int) int {
	if subtotal <= 0 || subtotal >= freeShippingFrom {
		return 0
	}
	return shippingPrice
}
