package shop

import "testing"

func TestCalculateOrder(t *testing.T) {
	tests := []struct {
		name     string
		subtotal int
		promo    string
		want     OrderTotals
	}{
		{
			name:     "OTTISK10 на 2990: скидка 299 и доставка 390",
			subtotal: 2990,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 2990, Discount: 299, Shipping: 390, Total: 3081, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 10870: бесплатная доставка",
			subtotal: 10870,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 10870, Discount: 1087, Shipping: 0, Total: 9783, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 10000: скидка 1000",
			subtotal: 10000,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 10000, Discount: 1000, Shipping: 0, Total: 9000, Promo: "OTTISK10"},
		},
		{
			name:     "MUZEI15 на пороге 10000",
			subtotal: 10000,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 10000, Discount: 1500, Shipping: 0, Total: 8500, Promo: "MUZEI15"},
		},
		{
			name:     "MUZEI15 на 9999: минимум не достигнут",
			subtotal: 9999,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 9999, Discount: 0, Shipping: 0, Total: 9999, Promo: ""},
		},
		{
			name:     "MUZEI15 на 2990: минимум не достигнут, доставка 390",
			subtotal: 2990,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 2990, Discount: 0, Shipping: 390, Total: 3380, Promo: ""},
		},
		{
			name:     "MUZEI15 на 5000: минимум не достигнут, доставка бесплатная",
			subtotal: 5000,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 5000, Discount: 0, Shipping: 0, Total: 5000, Promo: ""},
		},
		{
			name:     "MUZEI15 на 10001: 1500.15 округляется до 1500",
			subtotal: 10001,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 10001, Discount: 1500, Shipping: 0, Total: 8501, Promo: "MUZEI15"},
		},
		{
			name:     "MUZEI15 на 10010: 1501.5 округляется до 1502",
			subtotal: 10010,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 10010, Discount: 1502, Shipping: 0, Total: 8508, Promo: "MUZEI15"},
		},
		{
			name:     "MUZEI15 на 10799: 1619.85 округляется до 1620",
			subtotal: 10799,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 10799, Discount: 1620, Shipping: 0, Total: 9179, Promo: "MUZEI15"},
		},
		{
			name:     "MUZEI15 на 15000: скидка 2250",
			subtotal: 15000,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 15000, Discount: 2250, Shipping: 0, Total: 12750, Promo: "MUZEI15"},
		},
		{
			name:     "OTTISK10 на 4999: 499.9 округляется до 500",
			subtotal: 4999,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 4999, Discount: 500, Shipping: 390, Total: 4889, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 2995: 299.5 округляется до 300",
			subtotal: 2995,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 2995, Discount: 300, Shipping: 390, Total: 3085, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 3005: 300.5 округляется до 301",
			subtotal: 3005,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 3005, Discount: 301, Shipping: 390, Total: 3094, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 2495: 249.5 округляется до 250",
			subtotal: 2495,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 2495, Discount: 250, Shipping: 390, Total: 2635, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 9999: 999.9 округляется до 1000",
			subtotal: 9999,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 9999, Discount: 1000, Shipping: 0, Total: 8999, Promo: "OTTISK10"},
		},
		{
			name:     "OTTISK10 на 5000: скидка 500, доставка бесплатная",
			subtotal: 5000,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 5000, Discount: 500, Shipping: 0, Total: 4500, Promo: "OTTISK10"},
		},
		{
			name:     "порог доставки 4999 без промокода",
			subtotal: 4999,
			promo:    "",
			want:     OrderTotals{Subtotal: 4999, Discount: 0, Shipping: 390, Total: 5389, Promo: ""},
		},
		{
			name:     "порог доставки 5000 без промокода",
			subtotal: 5000,
			promo:    "",
			want:     OrderTotals{Subtotal: 5000, Discount: 0, Shipping: 0, Total: 5000, Promo: ""},
		},
		{
			name:     "минимальная цена каталога 2490 без промокода",
			subtotal: 2490,
			promo:    "",
			want:     OrderTotals{Subtotal: 2490, Discount: 0, Shipping: 390, Total: 2880, Promo: ""},
		},
		{
			name:     "промокод в нижнем регистре и с пробелами",
			subtotal: 2990,
			promo:    "  ottisk10  ",
			want:     OrderTotals{Subtotal: 2990, Discount: 299, Shipping: 390, Total: 3081, Promo: "OTTISK10"},
		},
		{
			name:     "MUZEI15 в смешанном регистре и с пробелами",
			subtotal: 10000,
			promo:    "  MuZeI15 ",
			want:     OrderTotals{Subtotal: 10000, Discount: 1500, Shipping: 0, Total: 8500, Promo: "MUZEI15"},
		},
		{
			name:     "неизвестный промокод",
			subtotal: 2990,
			promo:    "SALE50",
			want:     OrderTotals{Subtotal: 2990, Discount: 0, Shipping: 390, Total: 3380, Promo: ""},
		},
		{
			name:     "промокод из одних пробелов",
			subtotal: 2990,
			promo:    "   ",
			want:     OrderTotals{Subtotal: 2990, Discount: 0, Shipping: 390, Total: 3380, Promo: ""},
		},
		{
			name:     "пустой промокод",
			subtotal: 6000,
			promo:    "",
			want:     OrderTotals{Subtotal: 6000, Discount: 0, Shipping: 0, Total: 6000, Promo: ""},
		},
		{
			name:     "нулевой заказ",
			subtotal: 0,
			promo:    "",
			want:     OrderTotals{Subtotal: 0, Discount: 0, Shipping: 0, Total: 0, Promo: ""},
		},
		{
			name:     "нулевой заказ с OTTISK10: промокод без минимума применён",
			subtotal: 0,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 0, Discount: 0, Shipping: 0, Total: 0, Promo: "OTTISK10"},
		},
		{
			name:     "отрицательный подытог приводится к нулю",
			subtotal: -500,
			promo:    "",
			want:     OrderTotals{Subtotal: 0, Discount: 0, Shipping: 0, Total: 0, Promo: ""},
		},
		{
			name:     "отрицательный подытог с OTTISK10",
			subtotal: -500,
			promo:    "OTTISK10",
			want:     OrderTotals{Subtotal: 0, Discount: 0, Shipping: 0, Total: 0, Promo: "OTTISK10"},
		},
		{
			name:     "отрицательный подытог с MUZEI15: минимум не достигнут",
			subtotal: -500,
			promo:    "MUZEI15",
			want:     OrderTotals{Subtotal: 0, Discount: 0, Shipping: 0, Total: 0, Promo: ""},
		},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			got := CalculateOrder(tt.subtotal, tt.promo)
			if got != tt.want {
				t.Errorf("CalculateOrder(%d, %q) = %+v, want %+v", tt.subtotal, tt.promo, got, tt.want)
			}
		})
	}
}

func TestFormatPrice(t *testing.T) {
	tests := []struct {
		name   string
		amount int
		want   string
	}{
		{name: "пример из задания: 2990", amount: 2990, want: "2 990 ₽"},
		{name: "пример из задания: 2691", amount: 2691, want: "2 691 ₽"},
		{name: "пример из задания: 0", amount: 0, want: "0 ₽"},
		{name: "отрицательная сумма приводится к нулю", amount: -100, want: "0 ₽"},
		{name: "минус один", amount: -1, want: "0 ₽"},
		{name: "минус 2990", amount: -2990, want: "0 ₽"},
		{name: "одна цифра", amount: 1, want: "1 ₽"},
		{name: "две цифры", amount: 42, want: "42 ₽"},
		{name: "три цифры: 999", amount: 999, want: "999 ₽"},
		{name: "ровно тысяча", amount: 1000, want: "1 000 ₽"},
		{name: "четыре цифры: 1234", amount: 1234, want: "1 234 ₽"},
		{name: "пять цифр: 10000", amount: 10000, want: "10 000 ₽"},
		{name: "шесть цифр: 100000", amount: 100000, want: "100 000 ₽"},
		{name: "семь цифр: 1000000", amount: 1000000, want: "1 000 000 ₽"},
		{name: "несколько разрядов: 1234567", amount: 1234567, want: "1 234 567 ₽"},
		{name: "разряды с нулями: 9000001", amount: 9000001, want: "9 000 001 ₽"},
		{name: "максимальная цена каталога: 7990", amount: 7990, want: "7 990 ₽"},
	}

	for _, tt := range tests {
		t.Run(tt.name, func(t *testing.T) {
			if got := FormatPrice(tt.amount); got != tt.want {
				t.Errorf("FormatPrice(%d) = %q, want %q", tt.amount, got, tt.want)
			}
		})
	}
}
