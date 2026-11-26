// Helpers for WhatsApp-only ordering (no payments, no login, no tracking).

/** Strip everything but digits; assume India (+91) for bare 10-digit numbers. */
export function normalizeWhatsAppNumber(raw = '') {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.length === 10) return `91${digits}`;
  if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
  return digits;
}

/** Plain-text rupee amount for WhatsApp, e.g. "Rs 1,250". */
export function rs(amount) {
  const n = Math.round(Number(amount) * 100) / 100;
  return `Rs ${n.toLocaleString('en-IN')}`;
}

export function getDeliveryFee(itemsTotal, settings) {
  const min = Number(settings.freeDeliveryMin) || 0;
  const fee = Number(settings.deliveryFee) || 0;
  if (itemsTotal <= 0) return 0;
  return itemsTotal >= min ? 0 : fee;
}

export function buildOrderMessage({ storeName, customer, items, itemsTotal, deliveryFee, paymentMethod }) {
  const addressParts = [customer.houseArea?.trim()];
  if (customer.landmark?.trim()) addressParts.push(`Landmark: ${customer.landmark.trim()}`);

  const lines = [
    `New Order - ${storeName}`,
    `Name: ${customer.name.trim()}`,
    `Phone: ${customer.phone.trim()}`,
    `Address: ${addressParts.join(', ')}`,
    '---',
    ...items.map((item, i) => {
      const label = [item.name, item.unit].filter(Boolean).join(' ');
      return `${i + 1}. ${label} x ${item.quantity} = ${rs(item.price * item.quantity)}`;
    }),
    '---',
    `Items total: ${rs(itemsTotal)}`,
    `Delivery: ${deliveryFee === 0 ? 'FREE' : rs(deliveryFee)}`,
    `Total: ${rs(itemsTotal + deliveryFee)}`,
    `Payment: ${paymentMethod} on delivery`,
  ];

  if (customer.note?.trim()) lines.push(`Note: ${customer.note.trim()}`);

  return lines.join('\n');
}

export function buildWhatsAppUrl(number, message) {
  return `https://wa.me/${normalizeWhatsAppNumber(number)}?text=${encodeURIComponent(message)}`;
}
