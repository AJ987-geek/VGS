import React, { useState, useMemo, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, SlidersHorizontal, Bell } from 'lucide-react';
import * as Icons from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import SkeletonCard from '../components/ui/SkeletonCard';
import VBadge from '../components/ui/VBadge';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, calculateDiscount, cn } from '../lib/utils';
import { Plus, Minus } from 'lucide-react';

// ── Inline mini ProductCard for the 2-col grid ───────────────────────────────
function GridProductCard({ product }) {
  const cart = useCart();
  const navigate = useNavigate();
  const qty = cart.getItemQuantity(product.id);
  const isOutOfStock = !product.stock || product.stock === 0;
  const discount = calculateDiscount(product.price, product.mrp);
  const badge = product.badge || (discount > 0 ? `${discount}% OFF` : null);

  return (
    <div
      className={cn(
        'bg-card rounded-card border border-ink/5 shadow-soft p-2.5 flex flex-col cursor-pointer tap-ripple transition-all hover:shadow-md',
        isOutOfStock && 'opacity-70'
      )}
      onClick={() => navigate(`/product/${product.id}`)}
    >
      {/* Image */}
      <div className="relative w-full aspect-square rounded-xl bg-lime/20 overflow-hidden flex items-center justify-center mb-2 p-1.5">
        {badge && (
          <span className="absolute top-1.5 left-1.5 z-10 bg-lime text-ink text-[9px] font-heading font-black px-1.5 py-0.5 rounded-md border border-ink/10">
            {badge}
          </span>
        )}
        {isOutOfStock && (
          <span className="absolute top-1.5 right-1.5 z-10 bg-danger text-white text-[9px] font-heading font-black px-1.5 py-0.5 rounded-md">
            Out of Stock
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={cn(
            'w-full h-full object-contain mix-blend-multiply transition-transform hover:scale-105',
            isOutOfStock && 'grayscale'
          )}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';
          }}
        />
      </div>

      {/* Content */}
      <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">{product.unit}</p>
      <h4 className="text-xs font-heading font-bold text-ink line-clamp-2 leading-snug mb-2 min-h-[2.5em]">
        {product.name}
      </h4>

      {/* Price + Action */}
      <div
        className="flex items-center justify-between mt-auto gap-1"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col">
          <span className="text-sm font-heading font-black text-ink leading-tight">
            {formatCurrency(product.price)}
          </span>
          {product.mrp > product.price && (
            <span className="text-[10px] text-muted line-through">{formatCurrency(product.mrp)}</span>
          )}
        </div>

        {isOutOfStock ? (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); alert('We\'ll notify you when it\'s back in stock!'); }}
            className="bg-bg border border-ink/15 text-ink font-heading font-bold text-[9px] px-2 py-1.5 rounded-lg hover:bg-lime/20 transition tap-ripple"
          >
            Notify me
          </button>
        ) : qty > 0 ? (
          <div
            className="inline-flex items-center bg-ink text-lime rounded-xl overflow-hidden h-8 border border-lime/30"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="w-7 h-full flex items-center justify-center hover:bg-white/10 active:scale-90 transition"
              onClick={() => cart.updateQuantity(product.id, -1)}
            >
              <Minus size={12} strokeWidth={3} />
            </button>
            <span className="text-xs font-black text-white px-1 tabular-nums">{qty}</span>
            <button
              className="w-7 h-full flex items-center justify-center hover:bg-white/10 active:scale-90 transition"
              onClick={() => cart.updateQuantity(product.id, 1)}
            >
              <Plus size={12} strokeWidth={3} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); cart.addToCart(product); }}
            className="bg-green text-ink font-heading font-black text-[10px] px-2.5 py-1.5 h-8 min-w-[52px] rounded-xl flex items-center justify-center gap-0.5 shadow-xs border border-ink/5 active:scale-95 transition-transform"
          >
            <span>ADD</span>
            <Plus size={12} strokeWidth={3} />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Skeleton grid ─────────────────────────────────────────────────────────────
function SkeletonGrid() {
  return (
    <div className="grid grid-cols-2 gap-2.5 p-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <SkeletonCard key={i} />
      ))}
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function CategoryPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { categories: CATEGORIES, products: PRODUCTS } = useCatalog();

  const [isLoading, setIsLoading] = useState(true);
  const [activeSubCategory, setActiveSubCategory] = useState('all');
  const [filters, setFilters] = useState({ sort: null, offersOnly: false, inStockOnly: false });

  const category = CATEGORIES.find((c) => c.id === id);

  // Simulate loading
  useEffect(() => {
    setIsLoading(true);
    setActiveSubCategory('all');
    setFilters({ sort: null, offersOnly: false, inStockOnly: false });
    const t = setTimeout(() => setIsLoading(false), 700);
    return () => clearTimeout(t);
  }, [id]);

  const filteredProducts = useMemo(() => {
    let prods = PRODUCTS.filter((p) => p.category === id);

    // Sub-category filter
    if (activeSubCategory !== 'all') {
      prods = prods.filter((p) => p.subCategory === activeSubCategory);
    }

    // Offers filter
    if (filters.offersOnly) {
      prods = prods.filter((p) => calculateDiscount(p.price, p.mrp) > 0 || p.badge);
    }

    // In-stock filter
    if (filters.inStockOnly) {
      prods = prods.filter((p) => p.stock > 0);
    }

    // Sort
    if (filters.sort === 'price-asc') {
      prods = [...prods].sort((a, b) => a.price - b.price);
    } else if (filters.sort === 'price-desc') {
      prods = [...prods].sort((a, b) => b.price - a.price);
    } else if (filters.sort === 'rating') {
      prods = [...prods].sort((a, b) => b.rating - a.rating);
    }

    return prods;
  }, [PRODUCTS, id, activeSubCategory, filters]);

  if (!category) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center p-6 gap-4">
        <VBadge letter="?" size="xl" />
        <h2 className="text-lg font-heading font-black text-ink">Category not found</h2>
        <button
          type="button"
          onClick={() => navigate('/categories')}
          className="bg-green text-ink font-heading font-bold text-sm px-4 py-2 rounded-xl tap-ripple"
        >
          Back to Categories
        </button>
      </div>
    );
  }

  const IconComponent = Icons[category.icon] || Icons.ShoppingBag;
  const subCategories = [{ id: 'all', label: 'All' }, ...(category.subCategories || [])];

  const toggleSort = (val) =>
    setFilters((f) => ({ ...f, sort: f.sort === val ? null : val }));

  return (
    <div className="min-h-screen bg-bg text-ink pb-24 md:pb-8">
      <Header showSearchBar={false} />

      {/* Sub-header breadcrumb */}
      <div className="bg-card border-b border-ink/5 px-4 py-2.5 sticky top-[72px] z-30">
        <div className="max-w-7xl mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate('/categories')}
            className="p-1 rounded-lg hover:bg-bg tap-ripple"
          >
            <ArrowLeft size={18} className="text-muted" />
          </button>
          <div className="w-7 h-7 rounded-lg bg-lime flex items-center justify-center">
            <IconComponent size={16} className="text-ink" strokeWidth={2.5} />
          </div>
          <h1 className="text-sm font-heading font-black text-ink truncate">
            {category.name}
          </h1>
          <span className="text-[11px] text-muted ml-auto shrink-0">
            {filteredProducts.length} items
          </span>
        </div>
      </div>

      {/* Sticky filter chips bar */}
      <div className="bg-card/90 backdrop-blur-sm border-b border-ink/5 px-4 py-2 sticky top-[112px] z-20">
        <div className="max-w-7xl mx-auto flex items-center gap-2 overflow-x-auto no-scrollbar">
          <SlidersHorizontal size={15} className="text-muted shrink-0" />

          {[
            { key: 'price-asc', label: 'Price: Low–High' },
            { key: 'price-desc', label: 'Price: High–Low' },
            { key: 'rating', label: 'Top Rated' },
          ].map((chip) => (
            <button
              key={chip.key}
              type="button"
              onClick={() => toggleSort(chip.key)}
              className={cn(
                'shrink-0 text-xs font-heading font-bold px-3 py-1.5 rounded-full border transition tap-ripple whitespace-nowrap',
                filters.sort === chip.key
                  ? 'bg-lime text-ink border-ink/20 shadow-xs'
                  : 'bg-bg text-muted border-ink/10 hover:border-ink/30'
              )}
            >
              {chip.label}
            </button>
          ))}

          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, offersOnly: !f.offersOnly }))}
            className={cn(
              'shrink-0 text-xs font-heading font-bold px-3 py-1.5 rounded-full border transition tap-ripple whitespace-nowrap',
              filters.offersOnly
                ? 'bg-lime text-ink border-ink/20 shadow-xs'
                : 'bg-bg text-muted border-ink/10 hover:border-ink/30'
            )}
          >
            Offers
          </button>

          <button
            type="button"
            onClick={() => setFilters((f) => ({ ...f, inStockOnly: !f.inStockOnly }))}
            className={cn(
              'shrink-0 text-xs font-heading font-bold px-3 py-1.5 rounded-full border transition tap-ripple whitespace-nowrap',
              filters.inStockOnly
                ? 'bg-lime text-ink border-ink/20 shadow-xs'
                : 'bg-bg text-muted border-ink/10 hover:border-ink/30'
            )}
          >
            In Stock
          </button>
        </div>
      </div>

      {/* Main layout: left rail + product grid */}
      <div className="max-w-7xl mx-auto flex">
        {/* ── Left Sub-Category Rail (Blinkit-style) ── */}
        <aside className="w-20 sm:w-24 shrink-0 bg-card border-r border-ink/5 min-h-screen sticky top-[152px] self-start h-[calc(100vh-152px)] overflow-y-auto no-scrollbar">
          <div className="py-2 flex flex-col gap-0.5">
            {subCategories.map((sub) => {
              const isActive = activeSubCategory === sub.id;
              return (
                <button
                  key={sub.id}
                  type="button"
                  onClick={() => setActiveSubCategory(sub.id)}
                  className={cn(
                    'w-full px-2 py-3 text-center text-[10px] sm:text-[11px] font-heading font-bold leading-tight transition-all tap-ripple relative',
                    isActive
                      ? 'text-ink bg-lime/20'
                      : 'text-muted hover:text-ink hover:bg-bg'
                  )}
                >
                  {/* Active lime indicator */}
                  {isActive && (
                    <span className="absolute left-0 top-1/2 -translate-y-1/2 w-1 h-6 bg-lime rounded-r-full" />
                  )}
                  {sub.label}
                </button>
              );
            })}
          </div>
        </aside>

        {/* ── Right Product Grid (2 columns) ── */}
        <div className="flex-1 min-w-0">
          {isLoading ? (
            <SkeletonGrid />
          ) : filteredProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center p-10 gap-3 text-center">
              <VBadge letter="0" size="lg" />
              <p className="text-sm font-heading font-bold text-ink">No products found</p>
              <p className="text-xs text-muted max-w-[200px]">
                Try removing some filters or browse another sub-category.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveSubCategory('all');
                  setFilters({ sort: null, offersOnly: false, inStockOnly: false });
                }}
                className="bg-green text-ink font-heading font-bold text-xs px-4 py-2 rounded-xl tap-ripple"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-2.5 p-3">
              {filteredProducts.map((product) => (
                <GridProductCard key={product.id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>

      <BottomNav />
    </div>
  );
}

