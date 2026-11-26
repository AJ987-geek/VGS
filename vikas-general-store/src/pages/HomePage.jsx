import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Zap,
  ShoppingBag,
  ArrowRight,
  Flame,
  RotateCcw,
  Sparkles,
  ChevronRight,
  SlidersHorizontal,
} from 'lucide-react';

// Layout & UI Components
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import BannerCarousel from '../components/ui/BannerCarousel';
import TrustStrip from '../components/ui/TrustStrip';
import Footer from '../components/layout/Footer';
import VBadge from '../components/ui/VBadge';

// Product Components
import CategoryTile from '../components/product/CategoryTile';
import ProductCard from '../components/product/ProductCard';

// Data & Context
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, calculateDiscount } from '../lib/utils';

export default function HomePage() {
  const navigate = useNavigate();
  const cart = useCart();
  const { products: PRODUCTS, categories: CATEGORIES } = useCatalog();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(null);

  // 1. Daily Essentials (Shows live Supabase items first, or default staples)
  const dailyEssentials = useMemo(() => {
    const dailyIds = ['prod-1', 'prod-5', 'prod-6', 'prod-4', 'prod-7', 'prod-9', 'prod-16', 'prod-24', 'prod-35'];
    const liveItems = PRODUCTS.filter((p) => !/^prod-\d+$/.test(p.id));
    if (liveItems.length > 0) return liveItems.slice(0, 12);
    return PRODUCTS.filter((p) => dailyIds.includes(p.id));
  }, [PRODUCTS]);

  // 2. Deals of the Day (Discounted items, falling back to latest items)
  const dealsOfTheDay = useMemo(() => {
    const discounted = PRODUCTS.filter((p) => {
      const discount = calculateDiscount(p.price, p.mrp);
      return discount > 0 || p.badge?.includes('Save') || p.badge?.includes('OFF');
    });
    return (discounted.length > 0 ? discounted : PRODUCTS).slice(0, 8);
  }, [PRODUCTS]);

  // 3. Reorder your usuals (Popular / recent items)
  const reorderUsuals = useMemo(() => {
    const usualIds = ['prod-1', 'prod-6', 'prod-5', 'prod-26', 'prod-28', 'prod-2', 'prod-15', 'prod-25'];
    const matched = PRODUCTS.filter((p) => usualIds.includes(p.id));
    return (matched.length > 0 ? matched : PRODUCTS).slice(0, 8);
  }, [PRODUCTS]);

  // Live Search & Category Filtering
  const searchResults = useMemo(() => {
    if (!searchQuery.trim() && !selectedCategory) return null;

    return PRODUCTS.filter((product) => {
      const matchesSearch =
        !searchQuery.trim() ||
        product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        product.category.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesCategory =
        !selectedCategory || product.category === selectedCategory;

      return matchesSearch && matchesCategory;
    });
  }, [PRODUCTS, searchQuery, selectedCategory]);

  const activeCategoryObj = CATEGORIES.find((c) => c.id === selectedCategory);

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between selection:bg-lime selection:text-ink">
      <div>
        {/* 1. STICKY HEADER (Logo, 15m pill, Location, Profile, and Full-Width SearchBar) */}
        <Header
          searchQuery={searchQuery}
          onSearchChange={(e) => setSearchQuery(e.target.value)}
          onSearchClear={() => setSearchQuery('')}
          searchPlaceholder="Search for atta, milk, chips..."
        />

        <main className="max-w-7xl mx-auto px-3.5 sm:px-4 py-3 space-y-6">
          {/* SEARCH ACTIVE VIEW */}
          {searchResults !== null ? (
            <div className="pt-2 space-y-4">
              <div className="flex items-center justify-between pb-2 border-b border-ink/5">
                <div>
                  <h2 className="text-base sm:text-lg font-heading font-black text-ink">
                    {searchQuery
                      ? `Search results for "${searchQuery}"`
                      : activeCategoryObj?.name || 'Category Products'}
                  </h2>
                  <p className="text-xs text-muted">
                    Found {searchResults.length} matching grocery items
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory(null);
                  }}
                  className="text-xs bg-bg hover:bg-black/5 font-heading font-bold text-ink px-3 py-1.5 rounded-xl border border-ink/10 tap-ripple"
                >
                  Clear Filters
                </button>
              </div>

              {searchResults.length === 0 ? (
                <div className="bg-card rounded-card p-10 text-center border border-ink/5 shadow-soft my-6">
                  <VBadge letter="?" size="lg" className="mx-auto mb-3" />
                  <h3 className="text-sm font-heading font-bold text-ink mb-1">
                    No kirana items matched your search
                  </h3>
                  <p className="text-xs text-muted max-w-xs mx-auto mb-4">
                    Try searching for common staples like "milk", "bread", "atta", or "maggi".
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSelectedCategory(null);
                    }}
                    className="bg-green text-ink font-heading font-black text-xs px-4 py-2 rounded-xl tap-ripple"
                  >
                    View All Products
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-3 sm:gap-4">
                  {searchResults.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* DEFAULT HOME STOREFRONT VIEW */
            <>
              {/* 2. AUTO-SCROLLING BANNER CAROUSEL (3 rounded banners, dot indicators) */}
              <section className="pt-1">
                <BannerCarousel
                  onBannerClick={(banner) => {
                    if (banner.id === 2) setSelectedCategory('fruits-veggies');
                    else if (banner.id === 3) setSelectedCategory('atta-rice-dal');
                  }}
                />
              </section>

              {/* 3. CATEGORY GRID (4 columns x 2 rows, CategoryTiles with icons) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-base sm:text-lg font-heading font-black text-ink">
                      Shop by Category
                    </h2>
                    <p className="text-xs text-muted">
                      Freshly stocked neighborhood kirana aisles
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => navigate('/categories')}
                    className="text-xs font-heading font-bold text-ink hover:text-muted flex items-center gap-0.5 tap-ripple"
                  >
                    <span>View All</span>
                    <ChevronRight size={14} />
                  </button>
                </div>

                {/* 4 columns x 2 rows Grid */}
                <div className="grid grid-cols-4 sm:grid-cols-8 gap-2 sm:gap-3 bg-card p-3 sm:p-4 rounded-card border border-ink/5 shadow-soft">
                  {CATEGORIES.map((category) => (
                    <CategoryTile
                      key={category.id}
                      category={category}
                      isActive={selectedCategory === category.id}
                      onClick={() => setSelectedCategory(category.id)}
                    />
                  ))}
                </div>
              </section>

              {/* 4. DAILY ESSENTIALS (Horizontal scroll row of ProductCards) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-5 bg-lime rounded-full" />
                    <div>
                      <h2 className="text-base sm:text-lg font-heading font-black text-ink leading-tight">
                        Daily Essentials
                      </h2>
                      <p className="text-[11px] text-muted">
                        Fresh milk, bread, paneer & everyday staples
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setSelectedCategory('dairy-bread-eggs')}
                    className="text-xs font-heading font-bold text-ink hover:text-muted flex items-center gap-0.5 tap-ripple"
                  >
                    <span>See All</span>
                    <ChevronRight size={14} />
                  </button>
                </div>

                {/* Horizontal Scroll Product Row */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-3.5 px-3.5 sm:-mx-4 sm:px-4">
                  {dailyEssentials.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      cardWidthClass="w-[160px] sm:w-[180px] shrink-0"
                    />
                  ))}
                </div>
              </section>

              {/* 5. DEALS OF THE DAY (Black background with lime heading & countdown timer) */}
              <section className="relative overflow-hidden bg-ink text-white rounded-banner p-4 sm:p-6 shadow-float border border-lime/25 my-4">
                {/* Background decorative aura */}
                <div className="absolute -top-16 -right-16 w-56 h-56 bg-lime/10 rounded-full blur-3xl pointer-events-none" />
                <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-green/10 rounded-full blur-2xl pointer-events-none" />

                <div className="relative z-10 space-y-4">
                  {/* Top Header Row with Lime Title & Live Countdown Timer */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pb-1 border-b border-white/10">
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-lime flex items-center justify-center text-ink shadow-xs">
                        <Flame size={18} strokeWidth={2.75} className="fill-ink" />
                      </div>
                      <div>
                        <h2 className="text-lg sm:text-xl font-heading font-black text-lime leading-tight">
                          Deals of the Day
                        </h2>
                        <p className="text-[11px] text-white/70">
                          Best quality products at good rates
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Horizontal Scroll Product Row of Deals */}
                  <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4 sm:mx-0 sm:px-0">
                    {dealsOfTheDay.map((product) => (
                      <ProductCard
                        key={product.id}
                        product={product}
                        cardWidthClass="w-[160px] sm:w-[185px] shrink-0"
                      />
                    ))}
                  </div>
                </div>
              </section>

              {/* 6. REORDER YOUR USUALS (Horizontal row of mock habitual items) */}
              <section className="space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-xl bg-lime/30 flex items-center justify-center text-ink">
                      <RotateCcw size={16} strokeWidth={2.75} className="text-ink" />
                    </div>
                    <div>
                      <h2 className="text-base sm:text-lg font-heading font-black text-ink leading-tight">
                        Reorder your usuals
                      </h2>
                      <p className="text-[11px] text-muted">
                        Quickly restock items you bought recently
                      </p>
                    </div>
                  </div>
                </div>

                {/* Horizontal Scroll Row */}
                <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-3.5 px-3.5 sm:-mx-4 sm:px-4">
                  {reorderUsuals.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      cardWidthClass="w-[160px] sm:w-[180px] shrink-0"
                    />
                  ))}
                </div>
              </section>

              {/* 7. TRUST STRIP (3 items: Fresh, Fast, Fair prices) */}
              <TrustStrip />
            </>
          )}
        </main>

        {/* 8. FOOTER (Address, phone, WhatsApp link, and opening hours) */}
        <Footer />
      </div>

      {/* 9. FLOATING "VIEW CART" BAR (Black, lime count, total amount, savings) */}
      {cart.totalItems > 0 && (
        <div className="fixed bottom-18 md:bottom-6 left-3.5 right-3.5 z-40 max-w-md mx-auto animate-slide-up">
          <div
            onClick={() => navigate('/cart')}
            className={`bg-ink text-white rounded-2xl p-3 px-4 shadow-float border border-lime/40 flex items-center justify-between cursor-pointer hover:bg-black transition-all active:scale-[0.98] tap-ripple ${
              cart.isCartBouncing ? 'animate-lime-glow' : ''
            }`}
          >
            {/* Left Side: Cart Icon & Item Counts */}
            <div className="flex items-center gap-3">
              <div className="relative">
                <div
                  className={`w-11 h-11 rounded-xl bg-lime text-ink flex items-center justify-center font-heading font-black shadow-xs ${
                    cart.isCartBouncing ? 'animate-cart-bounce' : ''
                  }`}
                >
                  <ShoppingBag size={20} strokeWidth={2.5} />
                </div>
                {/* Lime numeric badge */}
                <span className="absolute -top-1.5 -right-1.5 bg-green text-ink text-[10px] font-heading font-black px-1.5 py-0.2 rounded-full border border-ink shadow-xs">
                  {cart.totalItems}
                </span>
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <span className="font-heading font-black text-sm sm:text-base text-white">
                    {formatCurrency(cart.totalAmount)}
                  </span>
                  {cart.totalSavings > 0 && (
                    <span className="text-[10px] sm:text-xs font-bold text-lime">
                      Saved {formatCurrency(cart.totalSavings)}
                    </span>
                  )}
                </div>
                <span className="text-[11px] text-white/70 block">
                  {cart.totalItems} {cart.totalItems === 1 ? 'item' : 'items'} in kirana basket
                </span>
              </div>
            </div>

            {/* Right Side: View Cart Action Pill */}
            <div className="flex items-center gap-1 bg-lime text-ink text-xs font-heading font-black px-3.5 py-2 rounded-xl shadow-xs border border-ink/10 hover:brightness-105 transition">
              <span>View Cart</span>
              <ArrowRight size={14} strokeWidth={2.5} />
            </div>
          </div>
        </div>
      )}

      {/* 9. BOTTOM NAV (Fixed at bottom on mobile) */}
      <BottomNav />
    </div>
  );
}
