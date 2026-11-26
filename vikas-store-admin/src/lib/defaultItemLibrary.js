// Built-in Indian kirana fallback library used alongside Supabase's item_library table
// so item suggestions & photos work even before item_library is seeded.

export const FALLBACK_ITEM_LIBRARY = [
  {
    id: 'lib-amul-taaza',
    name: 'Amul Taaza Toned Fresh Milk',
    category: 'Dairy & Bread',
    unit: 'ml',
    pack_size: '500',
    image_url: 'https://images.unsplash.com/photo-1550583724-b2692b85b150?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-amul-gold',
    name: 'Amul Gold Full Cream Milk',
    category: 'Dairy & Bread',
    unit: 'L',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-amul-butter',
    name: 'Amul Pasteurised Butter',
    category: 'Dairy & Bread',
    unit: 'g',
    pack_size: '100',
    image_url: 'https://images.unsplash.com/photo-1589985270826-4b7bb135bc9d?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-paneer',
    name: 'Fresh Malai Paneer Block',
    category: 'Dairy & Bread',
    unit: 'g',
    pack_size: '200',
    image_url: 'https://images.unsplash.com/photo-1631452180519-c014fe946bc7?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-bread',
    name: 'Britannia 100% Whole Wheat Bread',
    category: 'Dairy & Bread',
    unit: 'g',
    pack_size: '400',
    image_url: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-atta-5kg',
    name: 'Aashirvaad Shudh Chakki Atta',
    category: 'Atta, Rice & Dal',
    unit: 'kg',
    pack_size: '5',
    image_url: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-basmati-rice',
    name: 'India Gate Basmati Rice Classic',
    category: 'Atta, Rice & Dal',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-toor-dal',
    name: 'Tata Sampann Unpolished Toor Dal',
    category: 'Atta, Rice & Dal',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1585996746590-81c9223a0b6c?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-tata-salt',
    name: 'Tata Salt Vacuum Evaporated Iodised',
    category: 'Masalas & Cooking Oils',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-fortune-oil',
    name: 'Fortune Sunlite Refined Sunflower Oil',
    category: 'Masalas & Cooking Oils',
    unit: 'L',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-maggi',
    name: 'Maggi 2-Minute Masala Noodles',
    category: 'Snacks & Munchies',
    unit: 'g',
    pack_size: '70',
    image_url: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-parle-g',
    name: 'Parle-G Original Glucose Biscuits',
    category: 'Snacks & Munchies',
    unit: 'g',
    pack_size: '250',
    image_url: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-lays',
    name: "Lay's India's Magic Masala Chips",
    category: 'Snacks & Munchies',
    unit: 'g',
    pack_size: '50',
    image_url: 'https://images.unsplash.com/photo-1566478989037-eec170784d0b?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-onion',
    name: 'Fresh Red Onions (Pyaz)',
    category: 'Fresh Fruits & Veggies',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-potato',
    name: 'Fresh Potatoes (Aloo)',
    category: 'Fresh Fruits & Veggies',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-tomato',
    name: 'Fresh Desi Tomatoes (Tamatar)',
    category: 'Fresh Fruits & Veggies',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1592924357228-91a4daadcfea?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-coke',
    name: 'Coca-Cola Soft Drink Bottle',
    category: 'Cold Drinks & Juices',
    unit: 'ml',
    pack_size: '750',
    image_url: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-red-label',
    name: 'Red Label Natural Care Tea',
    category: 'Tea, Coffee & Health',
    unit: 'g',
    pack_size: '500',
    image_url: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-surf-excel',
    name: 'Surf Excel Easy Wash Detergent Powder',
    category: 'Household & Cleaning',
    unit: 'kg',
    pack_size: '1',
    image_url: 'https://images.unsplash.com/photo-1583947581924-860bda6a26df?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-vim-gel',
    name: 'Vim Dishwash Gel Lemon',
    category: 'Household & Cleaning',
    unit: 'ml',
    pack_size: '500',
    image_url: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=500&q=80',
  },
  {
    id: 'lib-dettol-soap',
    name: 'Dettol Original Germ Protection Soap',
    category: 'Household & Cleaning',
    unit: 'pack',
    pack_size: '4',
    image_url: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=500&q=80',
  },
];

export function searchFallbackLibrary(query, limit = 8) {
  const words = String(query || '')
    .trim()
    .toLowerCase()
    .split(/\s+/)
    .filter(Boolean);
  if (words.length === 0) return [];
  return FALLBACK_ITEM_LIBRARY.filter((item) => {
    const text = `${item.name} ${item.category} ${item.pack_size} ${item.unit}`.toLowerCase();
    return words.every((w) => text.includes(w));
  }).slice(0, limit);
}
