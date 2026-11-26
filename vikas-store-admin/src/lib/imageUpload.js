import { ALLOWED_IMAGE_TYPES, MAX_IMAGE_BYTES } from './validation';

export function validateImageFile(file) {
  if (!file) return { ok: false, code: 'noFile' };
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return { ok: false, code: 'invalidImageType' };
  }
  if (file.size > MAX_IMAGE_BYTES) {
    return { ok: false, code: 'imageTooLarge' };
  }
  return { ok: true };
}

function loadFileToImage(file) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const img = new Image();
    img.onload = () => {
      URL.revokeObjectURL(url);
      resolve(img);
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('Could not decode image'));
    };
    img.src = url;
  });
}

function canvasToBlob(canvas, type = 'image/jpeg', quality = 0.82) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(
      (blob) => {
        if (!blob) reject(new Error('Failed to compress image'));
        else resolve(blob);
      },
      type,
      quality
    );
  });
}

/**
 * Center-crop to a square (max 800x800) and compress in the browser.
 */
export async function processProductImage(file, maxSize = 800) {
  const check = validateImageFile(file);
  if (!check.ok) throw new Error(check.code);

  const img = await loadFileToImage(file);
  const minSide = Math.min(img.width, img.height);
  const target = Math.min(minSide, maxSize);
  const sx = (img.width - minSide) / 2;
  const sy = (img.height - minSide) / 2;

  const canvas = document.createElement('canvas');
  canvas.width = target;
  canvas.height = target;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, target, target);
  ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, target, target);

  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.82);
  return new File([blob], `product-${Date.now()}.jpg`, { type: 'image/jpeg' });
}

/**
 * Resize and compress a wide offer banner image (max 1200px wide) before upload.
 */
export async function processBannerImage(file, maxWidth = 1200) {
  const check = validateImageFile(file);
  if (!check.ok) throw new Error(check.code);

  const img = await loadFileToImage(file);
  const scale = img.width > maxWidth ? maxWidth / img.width : 1;
  const width = Math.round(img.width * scale);
  const height = Math.round(img.height * scale);

  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#FFFFFF';
  ctx.fillRect(0, 0, width, height);
  ctx.drawImage(img, 0, 0, width, height);

  const blob = await canvasToBlob(canvas, 'image/jpeg', 0.84);
  return new File([blob], `banner-${Date.now()}.jpg`, { type: 'image/jpeg' });
}

export function createUniqueFilename(folder, ext = 'jpg') {
  const uuid =
    typeof crypto !== 'undefined' && crypto.randomUUID
      ? crypto.randomUUID()
      : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${folder}/${Date.now()}-${uuid}.${ext}`;
}
