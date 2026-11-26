import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PRODUCTS as DEFAULT_PRODUCTS } from '../data/products';
import { CATEGORIES as DEFAULT_CATEGORIES } from '../data/categories';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

const FALLBACK_IMAGE =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

export const DEFAULT_BANNERS = [
  {
    id: 'banner-1',
    type: 'promo',
    badge: 'SUPER SAVER',
    title: 'Free delivery above Rs 199',
    subtitle: 'Fresh milk, daily bread & kitchen staples at your door in 15 mins',
    cta: 'Shop Now',
    bgColor: 'bg-lime',
    accentColor: 'bg-ink text-lime',
    icon: 'Zap',
    tag: '15 Mins Delivery',
    active: true,
    useFreeDeliveryMin: true,
  },
  {
    id: 'banner-2',
    type: 'promo',
    badge: 'FARM DIRECT',
    title: 'Fresh vegetables every morning',
    subtitle: 'Crisp potatoes, red onions, fresh tomatoes & seasonal fruits',
    cta: 'Explore Veggies',
    bgColor: 'bg-green',
    accentColor: 'bg-ink text-white',
    icon: 'Apple',
    tag: '100% Freshness',
    active: true,
  },
  {
    id: 'banner-3',
    type: 'promo',
    badge: 'MONTHLY BACHAT',
    title: 'Atta, dal and rice at best prices',
    subtitle: 'Best quality products at good rates',
    cta: 'Stock Up',
    bgColor: 'bg-gradient-to-r from-lime to-[#aef05a]',
    accentColor: 'bg-ink text-lime',
    icon: 'Wheat',
    tag: 'Wholesale Rates',
    active: true,
  },
];

function mapCategory(row) {
  const name = row.name || 'Category';
  return {
    id: String(row.id),
    name,
    shortName: name.length > 14 ? `${name.slice(0, 12).trim()}…` : name,
    icon: row.icon || 'ShoppingBag',
    color: '#C0FF72',
    description: `Fresh ${name.toLowerCase()} delivered in 15 mins`,
    subCategories: [],
  };
}

function mapProduct(row) {
  const price = Number(row.price) || 0;
  const mrp = row.mrp && Number(row.mrp) > price ? Number(row.mrp) : price;
  const unitText = [row.pack_size, row.unit].filter(Boolean).join(' ').trim() || '1 pack';
  const inStock = row.in_stock !== false;
  const stockNum = !inStock
    ? 0
    : row.stock !== null && row.stock !== undefined
    ? Number(row.stock)
    : 20;
  const img = row.image_url || FALLBACK_IMAGE;

  return {
    id: String(row.id),
    name: row.name || 'Grocery Item',
    category: row.category_id ? String(row.category_id) : '',
    subCategory: 'all',
    price,
    mrp,
    unit: unitText,
    stock: stockNum,
    rating: 4.8,
    ratingCount: 42,
    deliveryTime: '15 mins',
    image: img,
    images: [img],
    description: row.description || '',
    highlights: [],
  };
}

function mapBanner(row) {
  return {
    id: String(row.id),
    type: 'image',
    image: row.image_url,
    link: row.link || null,
    active: row.active !== false,
    title: '',
    subtitle: '',
  };
}

const CatalogContext = createContext(null);

export function CatalogProvider({ children }) {
  const [products, setProducts] = useState(DEFAULT_PRODUCTS);
  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);
  const [banners, setBanners] = useState(DEFAULT_BANNERS);
  const [loading, setLoading] = useState(isSupabaseConfigured);

  const loadFromSupabase = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;

    try {
      const [catsRes, prodsRes, bannersRes] = await Promise.all([
        supabase
          .from('categories')
          .select('id, name, icon, sort_order')
          .order('sort_order', { ascending: true })
          .order('name', { ascending: true }),
        supabase
          .from('products')
          .select(
            'id, name, category_id, price, mrp, unit, pack_size, stock, in_stock, image_url, description, created_at'
          )
          .order('created_at', { ascending: false }),
        supabase
          .from('banners')
          .select('id, image_url, link, active, sort_order')
          .eq('active', true)
          .order('sort_order', { ascending: true }),
      ]);

      if (!catsRes.error && Array.isArray(catsRes.data) && catsRes.data.length > 0) {
        setCategories(catsRes.data.map(mapCategory));
      }

      if (!prodsRes.error && Array.isArray(prodsRes.data) && prodsRes.data.length > 0) {
        setProducts(prodsRes.data.map(mapProduct));
      }

      if (!bannersRes.error && Array.isArray(bannersRes.data) && bannersRes.data.length > 0) {
        setBanners(bannersRes.data.map(mapBanner));
      } else if (!bannersRes.error) {
        setBanners(DEFAULT_BANNERS);
      }
    } catch {
      /* keep current catalog on network error */
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadFromSupabase();

    // Refresh live catalog whenever the customer switches back to this tab
    const onFocus = () => loadFromSupabase();
    window.addEventListener('focus', onFocus);

    // Optional live refresh via Supabase Realtime if enabled on tables
    let channel = null;
    if (isSupabaseConfigured && supabase) {
      channel = supabase
        .channel('public-catalog-sync')
        .on('postgres_changes', { event: '*', schema: 'public', table: 'products' }, loadFromSupabase)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'categories' }, loadFromSupabase)
        .on('postgres_changes', { event: '*', schema: 'public', table: 'banners' }, loadFromSupabase)
        .subscribe();
    }

    return () => {
      window.removeEventListener('focus', onFocus);
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [loadFromSupabase]);

  return (
    <CatalogContext.Provider
      value={{
        products,
        categories,
        banners,
        loading,
        refreshCatalog: loadFromSupabase,
      }}
    >
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) throw new Error('useCatalog must be used within a CatalogProvider');
  return ctx;
}
