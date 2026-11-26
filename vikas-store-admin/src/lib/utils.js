import { clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export function formatCurrency(value) {
  const num = Number(value);
  if (Number.isNaN(num)) return '₹0';
  return `₹${num.toLocaleString('en-IN', { maximumFractionDigits: 2 })}`;
}

export function formatPackUnit(packSize, unit) {
  const p = String(packSize || '').trim();
  const u = String(unit || '').trim();
  if (p && u) return `${p} ${u}`;
  return p || u || '';
}

export function calculateDiscount(price, mrp) {
  const p = Number(price);
  const m = Number(mrp);
  if (!m || m <= p || p < 0) return 0;
  return Math.round(((m - p) / m) * 100);
}
