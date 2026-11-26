export const ALLOWED_UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'pack'];
export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB

/**
 * Strip control characters and trim whitespace. React escapes text nodes by default,
 * and we never render user input via dangerouslySetInnerHTML.
 */
export function sanitizeText(value, maxLen = 200) {
  return String(value ?? '')
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, maxLen);
}

export function sanitizeMultiline(value, maxLen = 1000) {
  return String(value ?? '')
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .trim()
    .slice(0, maxLen);
}

export function parseNonNegativeNumber(value) {
  if (value === '' || value === null || value === undefined) return null;
  const n = Number(value);
  if (!Number.isFinite(n) || n < 0) return NaN;
  return Math.round(n * 100) / 100;
}

export function normalizeDigits(value) {
  return String(value ?? '').replace(/\D/g, '');
}

export function isValidImageUrl(url) {
  if (!url) return true;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

export function validateProductInput(input) {
  const errors = {};
  const name = sanitizeText(input.name, 140);
  if (!name) errors.name = 'requiredName';

  if (!input.category_id) errors.category_id = 'requiredCategory';

  const price = parseNonNegativeNumber(input.price);
  if (price === null || Number.isNaN(price)) errors.price = 'invalidPrice';

  const mrp = parseNonNegativeNumber(input.mrp);
  if (Number.isNaN(mrp)) errors.mrp = 'invalidNumber';

  const stock = parseNonNegativeNumber(input.stock);
  if (Number.isNaN(stock)) errors.stock = 'invalidNumber';

  const unit = ALLOWED_UNITS.includes(input.unit) ? input.unit : 'pack';
  const pack_size = sanitizeText(input.pack_size || '1', 30);
  const image_url = sanitizeText(input.image_url, 600);
  if (image_url && !isValidImageUrl(image_url)) errors.image_url = 'errInvalidUrl';

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: {
      name,
      category_id: input.category_id,
      price: price ?? 0,
      mrp: mrp !== null && !Number.isNaN(mrp) && mrp > 0 ? mrp : null,
      unit,
      pack_size,
      in_stock: Boolean(input.in_stock),
      stock: stock !== null && !Number.isNaN(stock) ? Math.floor(stock) : null,
      description: sanitizeMultiline(input.description, 1000) || null,
      image_url: image_url || null,
    },
  };
}

export function validateSettingsInput(input) {
  const errors = {};
  const store_name = sanitizeText(input.store_name, 100);
  if (!store_name) errors.store_name = 'requiredField';

  const whatsapp_number = normalizeDigits(input.whatsapp_number);
  if (whatsapp_number.length < 10 || whatsapp_number.length > 15) {
    errors.whatsapp_number = 'invalidWhatsApp';
  }

  const delivery_fee = parseNonNegativeNumber(input.delivery_fee);
  if (delivery_fee === null || Number.isNaN(delivery_fee)) errors.delivery_fee = 'invalidNumber';

  const free_delivery_min = parseNonNegativeNumber(input.free_delivery_min);
  if (free_delivery_min === null || Number.isNaN(free_delivery_min)) {
    errors.free_delivery_min = 'invalidNumber';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
    clean: {
      store_name,
      whatsapp_number,
      phone: sanitizeText(input.phone, 30),
      address: sanitizeMultiline(input.address, 300),
      opening_hours: sanitizeText(input.opening_hours, 100),
      delivery_fee: delivery_fee ?? 0,
      free_delivery_min: free_delivery_min ?? 0,
    },
  };
}
