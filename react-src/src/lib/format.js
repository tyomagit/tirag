import { getSizes, getFrames, getData } from './store.js';

const MONTHS = ['января', 'февраля', 'марта', 'апреля', 'мая', 'июня', 'июля', 'августа', 'сентября', 'октября', 'ноября', 'декабря'];

export function money(value) {
  const n = Math.round(Number(value) || 0);
  return n.toLocaleString('ru-RU').replace(/\u00A0/g, ' ') + ' ₽';
}

export function formatDate(value) {
  if (!value) return '';
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.getDate() + ' ' + MONTHS[date.getMonth()] + ' ' + date.getFullYear();
}

export function plural(count, one, few, many) {
  const n = Math.abs(Number(count) || 0) % 100;
  if (n >= 11 && n <= 19) return many;
  const last = n % 10;
  if (last === 1) return one;
  if (last >= 2 && last <= 4) return few;
  return many;
}

export function worksWord(count) {
  return plural(count, 'работа', 'работы', 'работ');
}

export function itemsWord(count) {
  return plural(count, 'товар', 'товара', 'товаров');
}

export function initials(name) {
  const parts = String(name || '').trim().split(/\s+/).filter(Boolean);
  if (!parts.length) return 'О';
  return parts.slice(0, 2).map((part) => part.charAt(0).toUpperCase()).join('');
}

export function sizeLabel(id) {
  return sizeByIdSafe(id).label;
}

function sizeByIdSafe(id) {
  return getSizes().find((s) => s.id === id) || { id: 's', label: '30 × 40 см', short: '30 × 40' };
}

export function frameLabel(id) {
  return getFrames().find((f) => f.id === id)?.label || 'Без рамы';
}

export function deliveryLabel(id) {
  return { courier: 'Курьер по Москве', cdek: 'СДЭК по России', pickup: 'Самовывоз' }[id] || 'Доставка';
}

export function paymentLabel(id) {
  return { card: 'Картой онлайн', sbp: 'СБП', cash: 'При получении' }[id] || 'Оплата';
}

export function orderItemPrice(item) {
  return (Number(item.price) || 0) * (Number(item.qty) || 1);
}

export function orderPromoCode(order) {
  if (!order || !order.promo) return '';
  if (typeof order.promo === 'string') return order.promo;
  return order.promo.code || order.promo.label || '';
}

export function validEmail(value) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(value || '').trim());
}

export function validPhone(value) {
  return String(value || '').replace(/\D/g, '').length >= 10;
}
