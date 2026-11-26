import { supabase, isSupabaseConfigured } from './supabase';
import { createUniqueFilename } from './imageUpload';

const STORAGE_BUCKET = 'product-images';
export const LOW_STOCK_THRESHOLD = 5;

function requireClient() {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error('Supabase is not configured. Check your .env file.');
  }
  return supabase;
}

/**
 * Client-side owner verification (defense in depth alongside Supabase RLS).
 */
export async function checkIsOwner(userId) {
  const sb = requireClient();
  if (!userId) return false;
  const { data, error } = await sb
    .from('admin_users')
    .select('role')
    .eq('user_id', userId)
    .maybeSingle();

  if (error || !data) return false;
  return data.role === 'owner';
}

async function assertOwnerSession() {
  const sb = requireClient();
  const {
    data: { session },
  } = await sb.auth.getSession();
  if (!session?.user) throw new Error('Not signed in');
  const isOwner = await checkIsOwner(session.user.id);
  if (!isOwner) {
    await sb.auth.signOut();
    throw new Error('Unauthorized');
  }
  return session.user;
}

// ── Storage ───────────────────────────────────────────────────────────────────

export async function uploadToProductImages(file, folder = 'products') {
  await assertOwnerSession();
  const sb = requireClient();
  const path = createUniqueFilename(folder, 'jpg');

  const { error } = await sb.storage.from(STORAGE_BUCKET).upload(path, file, {
    contentType: file.type || 'image/jpeg',
    cacheControl: '31536000',
    upsert: false,
  });
  if (error) throw error;

  const { data } = sb.storage.from(STORAGE_BUCKET).getPublicUrl(path);
  return data.publicUrl;
}

// ── Products ──────────────────────────────────────────────────────────────────

export async function fetchProducts({
  search = '',
  categoryId = 'all',
  lowStockOnly = false,
  missingPhotoOnly = false,
  page = 0,
  pageSize = 25,
} = {}) {
  const sb = requireClient();
  const from = page * pageSize;
  const to = from + pageSize - 1;

  let query = sb
    .from('products')
    .select('*', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (categoryId && categoryId !== 'all') {
    query = query.eq('category_id', categoryId);
  }
  if (search.trim()) {
    query = query.ilike('name', `%${search.trim()}%`);
  }
  if (lowStockOnly) {
    query = query.or(`in_stock.eq.false,stock.lte.${LOW_STOCK_THRESHOLD}`);
  }
  if (missingPhotoOnly) {
    query = query.or('image_url.is.null,image_url.eq.');
  }

  const { data, error, count } = await query;
  if (error) throw error;
  return { items: data || [], total: count ?? 0 };
}

export async function fetchProductById(id) {
  const sb = requireClient();
  const { data, error } = await sb.from('products').select('*').eq('id', id).maybeSingle();
  if (error) throw error;
  return data;
}

export async function findDuplicateProductByName(name, excludeId = null) {
  const sb = requireClient();
  const trimmed = String(name || '').trim();
  if (!trimmed) return null;

  let query = sb.from('products').select('id, name').ilike('name', trimmed).limit(1);
  if (excludeId) query = query.neq('id', excludeId);

  const { data, error } = await query;
  if (error) return null;
  return data?.[0] || null;
}

export async function createProduct(payload) {
  await assertOwnerSession();
  const sb = requireClient();
  const now = new Date().toISOString();
  const { data, error } = await sb
    .from('products')
    .insert({ ...payload, updated_at: now })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateProduct(id, payload) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('products')
    .update({ ...payload, updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function toggleProductInStock(id, inStock) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('products')
    .update({ in_stock: Boolean(inStock), updated_at: new Date().toISOString() })
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteProduct(id) {
  await assertOwnerSession();
  const sb = requireClient();
  const { error } = await sb.from('products').delete().eq('id', id);
  if (error) throw error;
}

export async function insertProductsInBatches(rows, batchSize = 50) {
  await assertOwnerSession();
  const sb = requireClient();
  let inserted = 0;
  let failed = 0;

  for (let i = 0; i < rows.length; i += batchSize) {
    const chunk = rows.slice(i, i + batchSize).map((r) => ({
      ...r,
      updated_at: new Date().toISOString(),
    }));
    const { error } = await sb.from('products').insert(chunk);
    if (error) {
      failed += chunk.length;
    } else {
      inserted += chunk.length;
    }
  }
  return { inserted, failed };
}

// ── Item Library ──────────────────────────────────────────────────────────────

export async function searchItemLibrary(query, limit = 8) {
  const sb = requireClient();
  const q = String(query || '').trim();
  if (q.length < 1) return [];

  const { data, error } = await sb
    .from('item_library')
    .select('id, name, category, unit, pack_size, image_url')
    .ilike('name', `%${q}%`)
    .limit(limit);

  if (error) throw error;
  return data || [];
}

// ── Categories ────────────────────────────────────────────────────────────────

export async function fetchCategories() {
  const sb = requireClient();
  const { data, error } = await sb
    .from('categories')
    .select('id, name, icon, sort_order')
    .order('sort_order', { ascending: true })
    .order('name', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function countProductsInCategory(categoryId) {
  const sb = requireClient();
  const { count, error } = await sb
    .from('products')
    .select('id', { count: 'exact', head: true })
    .eq('category_id', categoryId);
  if (error) throw error;
  return count ?? 0;
}

export async function createCategory({ name, icon, sort_order }) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('categories')
    .insert({ name, icon: icon || 'ShoppingBag', sort_order: sort_order ?? 0 })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateCategory(id, patch) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('categories')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteCategory(id) {
  await assertOwnerSession();
  const sb = requireClient();
  const { error } = await sb.from('categories').delete().eq('id', id);
  if (error) throw error;
}

export async function reorderCategories(orderedCategories) {
  await assertOwnerSession();
  const sb = requireClient();
  await Promise.all(
    orderedCategories.map((cat, idx) =>
      sb.from('categories').update({ sort_order: idx }).eq('id', cat.id)
    )
  );
}

// ── Banners ───────────────────────────────────────────────────────────────────

export async function fetchBanners() {
  const sb = requireClient();
  const { data, error } = await sb
    .from('banners')
    .select('id, image_url, link, active, sort_order')
    .order('sort_order', { ascending: true });
  if (error) throw error;
  return data || [];
}

export async function createBanner({ image_url, link = null, active = true, sort_order = 0 }) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('banners')
    .insert({ image_url, link, active, sort_order })
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function updateBanner(id, patch) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('banners')
    .update(patch)
    .eq('id', id)
    .select()
    .single();
  if (error) throw error;
  return data;
}

export async function deleteBanner(id) {
  await assertOwnerSession();
  const sb = requireClient();
  const { error } = await sb.from('banners').delete().eq('id', id);
  if (error) throw error;
}

export async function reorderBanners(orderedBanners) {
  await assertOwnerSession();
  const sb = requireClient();
  await Promise.all(
    orderedBanners.map((b, idx) =>
      sb.from('banners').update({ sort_order: idx }).eq('id', b.id)
    )
  );
}

// ── Store Settings (id = 1) ───────────────────────────────────────────────────

export async function fetchStoreSettings() {
  const sb = requireClient();
  const { data, error } = await sb
    .from('store_settings')
    .select(
      'id, store_name, whatsapp_number, phone, address, opening_hours, delivery_fee, free_delivery_min, is_open'
    )
    .eq('id', 1)
    .maybeSingle();
  if (error) throw error;
  return (
    data || {
      id: 1,
      store_name: 'Vikas General Store',
      whatsapp_number: '',
      phone: '',
      address: '',
      opening_hours: '',
      delivery_fee: 0,
      free_delivery_min: 0,
      is_open: true,
    }
  );
}

export async function updateStoreSettings(patch) {
  await assertOwnerSession();
  const sb = requireClient();
  const { data, error } = await sb
    .from('store_settings')
    .upsert({ id: 1, ...patch }, { onConflict: 'id' })
    .select()
    .single();
  if (error) throw error;
  return data;
}
