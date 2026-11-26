import { PRODUCTS } from '../data/products';

// Parse "500 ml" -> { packSize: "500", unit: "ml" }
export function splitUnit(raw = '') {
  const str = String(raw).trim();
  const match = str.match(/^([\d.]+)\s*(kg|g|l|ml|pcs|pack|pc|ltr|litre|gm|gms)$/i);
  if (!match) return { packSize: '1', unit: 'pack' };
  const rawUnit = match[2].toLowerCase();
  const unitMap = {
    kg: 'kg',
    g: 'g',
    gm: 'g',
    gms: 'g',
    l: 'L',
    ltr: 'L',
    litre: 'L',
    ml: 'ml',
    pcs: 'pcs',
    pc: 'pcs',
    pack: 'pack',
  };
  return { packSize: match[1], unit: unitMap[rawUnit] || 'pack' };
}

// Extra popular Indian kirana staples for instant auto-fill suggestions
const EXTRA_KIRANA_ITEMS = [
  {
    name: 'Aashirvaad Shudh Chakki Atta',
    category: 'atta-rice-dal',
    packSize: '5',
    unit: 'kg',
    price: 255,
    mrp: 280,
    image: 'https://images.unsplash.com/photo-1574323347407-f5e1ad6d020b?auto=format&fit=crop&w=500&q=80',
    description: '100% MP Sharbati whole wheat chakki atta for soft rotis.',
  },
  {
    name: 'Tata Salt Vacuum Evaporated Iodised',
    category: 'masala-oil',
    packSize: '1',
    unit: 'kg',
    price: 28,
    mrp: 30,
    image: 'https://images.unsplash.com/photo-1518110925495-5fe2fda0442c?auto=format&fit=crop&w=500&q=80',
    description: 'Desh ka namak — pure iodised vacuum evaporated salt.',
  },
  {
    name: 'Fortune Sunlite Refined Sunflower Oil',
    category: 'masala-oil',
    packSize: '1',
    unit: 'L',
    price: 145,
    mrp: 165,
    image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=500&q=80',
    description: 'Light, healthy refined sunflower oil rich in vitamins A & D.',
  },
  {
    name: 'Maggi 2-Minute Masala Noodles',
    category: 'snacks-biscuits',
    packSize: '70',
    unit: 'g',
    price: 14,
    mrp: 15,
    image: 'https://images.unsplash.com/photo-1612929633738-8fe44f7ec841?auto=format&fit=crop&w=500&q=80',
    description: 'Favourite instant masala noodles ready in 2 minutes.',
  },
  {
    name: 'Parle-G Original Glucose Biscuits',
    category: 'snacks-biscuits',
    packSize: '250',
    unit: 'g',
    price: 25,
    mrp: 28,
    image: 'https://images.unsplash.com/photo-1558961363-fa8fdf82db35?auto=format&fit=crop&w=500&q=80',
    description: 'Classic crispy glucose biscuits for chai time.',
  },
  {
    name: 'Surf Excel Easy Wash Detergent Powder',
    category: 'household-cleaning',
    packSize: '1',
    unit: 'kg',
    price: 138,
    mrp: 155,
    image: 'https://images.unsplash.com/photo-1583947581924-860bda6a26df?auto=format&fit=crop&w=500&q=80',
    description: 'Removes tough stains effortlessly with superfine power.',
  },
  {
    name: 'Vim Dishwash Gel Lemon',
    category: 'household-cleaning',
    packSize: '500',
    unit: 'ml',
    price: 109,
    mrp: 120,
    image: 'https://images.unsplash.com/photo-1585421514284-efb74c2b69ba?auto=format&fit=crop&w=500&q=80',
    description: 'Power of 100 lemons for sparkling clean utensils.',
  },
  {
    name: 'Dettol Original Germ Protection Soap',
    category: 'household-cleaning',
    packSize: '4',
    unit: 'pack',
    price: 142,
    mrp: 160,
    image: 'https://images.unsplash.com/photo-1600857062241-98e5dba7f214?auto=format&fit=crop&w=500&q=80',
    description: 'Trusted daily germ protection bathing soap pack of 4.',
  },
  {
    name: 'India Gate Basmati Rice Classic',
    category: 'atta-rice-dal',
    packSize: '1',
    unit: 'kg',
    price: 185,
    mrp: 215,
    image: 'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=500&q=80',
    description: 'Extra-long aged basmati grains with rich aroma.',
  },
  {
    name: 'Red Label Natural Care Tea',
    category: 'tea-coffee',
    packSize: '500',
    unit: 'g',
    price: 275,
    mrp: 300,
    image: 'https://images.unsplash.com/photo-1564890369478-c89ca6d9cde9?auto=format&fit=crop&w=500&q=80',
    description: 'Rich Assam tea infused with 5 ayurvedic herbs.',
  },
  {
    name: 'Amul Gold Full Cream Milk',
    category: 'dairy-bread-eggs',
    packSize: '1',
    unit: 'L',
    price: 66,
    mrp: 68,
    image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?auto=format&fit=crop&w=500&q=80',
    description: 'Rich creamy 6% fat full cream milk.',
  },
  {
    name: 'Fresh Red Onions (Pyaz)',
    category: 'fruits-veggies',
    packSize: '1',
    unit: 'kg',
    price: 38,
    mrp: 45,
    image: 'https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?auto=format&fit=crop&w=500&q=80',
    description: 'Farm-fresh crisp red onions sorted every morning.',
  },
  {
    name: 'Fresh Potatoes (Aloo)',
    category: 'fruits-veggies',
    packSize: '1',
    unit: 'kg',
    price: 32,
    mrp: 38,
    image: 'https://images.unsplash.com/photo-1518977676601-b53f82aba655?auto=format&fit=crop&w=500&q=80',
    description: 'Fresh soil-cleaned potatoes for daily cooking.',
  },
  {
    name: 'Coca-Cola Soft Drink Bottle',
    category: 'cold-drinks-juices',
    packSize: '750',
    unit: 'ml',
    price: 40,
    mrp: 45,
    image: 'https://images.unsplash.com/photo-1622483767028-3f66f32aef97?auto=format&fit=crop&w=500&q=80',
    description: 'Chilled refreshing fizzy cola bottle.',
  },
  {
    name: 'Bournvita Health Drink Jar',
    category: 'tea-coffee',
    packSize: '500',
    unit: 'g',
    price: 235,
    mrp: 260,
    image: 'https://images.unsplash.com/photo-1517578239113-b03992dcdd25?auto=format&fit=crop&w=500&q=80',
    description: 'Malted chocolate health drink with Vitamin D & calcium.',
  },
];

// Combine existing catalog + extra kirana staples, deduplicated by lowercase name
const seen = new Set();
export const ITEM_LIBRARY = [
  ...EXTRA_KIRANA_ITEMS,
  ...PRODUCTS.map((p) => {
    const { packSize, unit } = splitUnit(p.unit);
    return {
      name: p.name,
      category: p.category,
      packSize,
      unit,
      price: p.price,
      mrp: p.mrp,
      image: p.image,
      description: p.description || '',
    };
  }),
].filter((item) => {
  const key = item.name.toLowerCase();
  if (seen.has(key)) return false;
  seen.add(key);
  return true;
});

export function searchItemLibrary(query, limit = 6) {
  const q = String(query || '').trim().toLowerCase();
  if (!q) return [];
  const words = q.split(/\s+/);
  return ITEM_LIBRARY.filter((item) => {
    const haystack = `${item.name} ${item.category} ${item.packSize} ${item.unit}`.toLowerCase();
    return words.every((w) => haystack.includes(w));
  }).slice(0, limit);
}
