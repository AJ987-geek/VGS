import React, { useState, useMemo, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, X, Clock, TrendingUp, Plus, Minus } from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import VBadge from '../components/ui/VBadge';
import SkeletonCard from '../components/ui/SkeletonCard';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, calculateDiscount, cn } from '../lib/utils';

const POPULAR_SEARCHES = [
  'milk', 'atta', 'butter', 'maggi', 'bread',
  'chips', 'dal', 'oil', 'paneer', 'tomato',
];

const RECENT_KEY = 'vgs_recent_searches';
const MAX_RECENT = 6;

function getRecentSearches() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || '[]');
  } catch {
    return [];
  }
}

function saveRecentSearch(term) {
  if (!term.trim()) return;
  const existing = getRecentSearches().filter(
    (s) => s.toLowerCase() !== term.toLowerCase()
  );
  const updated = [term.trim(), ...existing].slice(0, MAX_RECENT);
  localStorage.setItem(RECENT_KEY, JSON.stringify(updated));
}

function clearRecentSearches() {
  localStorage.removeItem(RECENT_KEY);
}

// ── Inline search result card ─────────────────────────────────────────────────
function SearchResultCard({ product }) {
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
            e.target.src =
              'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';
          }}
        />
      </div>

      {/* Content */}
      <p className="text-[10px] font-medium text-muted uppercase tracking-wide mb-0.5">
        {product.unit}
      </p>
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
            <span className="text-[10px] text-muted line-through">
              {formatCurrency(product.mrp)}
            </span>
          )}
        </div>

        {isOutOfStock ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              alert("We'll notify you when it's back in stock!");
            }}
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
            onClick={(e) => {
              e.stopPropagation();
              cart.addToCart(product);
            }}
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

// ── Main Search Page ──────────────────────────────────────────────────────────
export default function SearchPage() {
  const navigate = useNavigate();
  const { products: PRODUCTS } = useCatalog();
  const [query, setQuery] = useState('');
  const [recentSearches, setRecentSearches] = useState(getRecentSearches);
  const [isSearching, setIsSearching] = useState(false);
  const debouncedQuery = useDebounce(query, 200);

  // Simulate brief search delay for UX polish
  useEffect(() => {
    if (debouncedQuery.trim()) {
      setIsSearching(true);
      const t = setTimeout(() => setIsSearching(false), 250);
      return () => clearTimeout(t);
    } else {
      setIsSearching(false);
    }
  }, [debouncedQuery]);

  const results = useMemo(() => {
    const q = debouncedQuery.trim().toLowerCase();
    if (!q) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.brand && p.brand.toLowerCase().includes(q)) ||
        (p.unit && p.unit.toLowerCase().includes(q))
    );
  }, [PRODUCTS, debouncedQuery]);

  const handleSearch = useCallback((term) => {
    setQuery(term);
    if (term.trim()) saveRecentSearch(term.trim());
  }, []);

  const handleClear = useCallback(() => {
    setQuery('');
  }, []);

  const handleChipClick = (term) => {
    handleSearch(term);
  };

  const handleClearRecent = () => {
    clearRecentSearches();
    setRecentSearches([]);
  };

  const hasQuery = query.trim().length > 0;

  return (
    <div className="min-h-screen bg-bg text-ink pb-24">
      {/* Header without its built-in search bar; we render our own below */}
      <Header showSearchBar={false} />

      {/* Sticky search input bar */}
      <div className="sticky top-[72px] z-30 bg-card border-b border-ink/5 px-3.5 py-2.5 shadow-xs">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="p-2 rounded-xl hover:bg-bg transition shrink-0 tap-ripple"
            aria-label="Go back"
          >
            <Search size={18} className="text-muted" />
          </button>

          <div className="flex-1 relative flex items-center bg-bg border border-ink/15 rounded-2xl px-3.5 h-11 focus-within:border-ink focus-within:ring-2 focus-within:ring-lime/40 transition-all shadow-xs">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && query.trim()) {
                  handleSearch(query.trim());
                }
              }}
              placeholder="Search for atta, milk, chips..."
              autoFocus
              className="flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none"
            />
            {hasQuery && (
              <button
                type="button"
                onClick={handleClear}
                className="p-1 rounded-full text-muted hover:text-ink hover:bg-black/5 transition tap-ripple"
                aria-label="Clear"
              >
                <X size={16} strokeWidth={2.5} />
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-3.5 py-4">
        {/* ── Empty state: no query ──────────────────────────────── */}
        {!hasQuery && (
          <div className="space-y-6">
            {/* Recent Searches */}
            {recentSearches.length > 0 && (
              <section>
                <div className="flex items-center justify-between mb-3">
                  <h2 className="text-sm font-heading font-black text-ink flex items-center gap-1.5">
                    <Clock size={15} className="text-muted" />
                    Recent Searches
                  </h2>
                  <button
                    type="button"
                    onClick={handleClearRecent}
                    className="text-xs text-muted hover:text-danger transition font-medium tap-ripple"
                  >
                    Clear all
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {recentSearches.map((term) => (
                    <button
                      key={term}
                      type="button"
                      onClick={() => handleChipClick(term)}
                      className="flex items-center gap-1.5 bg-card border border-ink/10 text-ink text-xs font-medium px-3 py-1.5 rounded-full hover:border-ink/40 hover:bg-lime/10 transition tap-ripple"
                    >
                      <Clock size={11} className="text-muted shrink-0" />
                      {term}
                    </button>
                  ))}
                </div>
              </section>
            )}

            {/* Popular Searches */}
            <section>
              <h2 className="text-sm font-heading font-black text-ink flex items-center gap-1.5 mb-3">
                <TrendingUp size={15} className="text-green" />
                Popular in your area
              </h2>
              <div className="flex flex-wrap gap-2">
                {POPULAR_SEARCHES.map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleChipClick(term)}
                    className="bg-lime/20 text-ink text-xs font-heading font-bold px-3 py-1.5 rounded-full border border-lime/40 hover:bg-lime hover:border-ink/20 transition-all tap-ripple capitalize"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </section>

            {/* Empty state hero */}
            <div className="flex flex-col items-center justify-center pt-6 pb-4 gap-3 text-center">
              <VBadge letter="?" size="xl" pulse />
              <h3 className="text-base font-heading font-black text-ink">
                What are you craving?
              </h3>
              <p className="text-sm text-muted max-w-[220px] leading-relaxed">
                Search for groceries, snacks, beverages, and daily essentials.
              </p>
            </div>
          </div>
        )}

        {/* ── Loading state ──────────────────────────────────────── */}
        {hasQuery && isSearching && (
          <div className="grid grid-cols-2 gap-2.5">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        )}

        {/* ── Results ────────────────────────────────────────────── */}
        {hasQuery && !isSearching && results.length > 0 && (
          <div className="space-y-3">
            <p className="text-xs font-medium text-muted">
              {results.length} result{results.length !== 1 ? 's' : ''} for{' '}
              <span className="font-bold text-ink">"{query.trim()}"</span>
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              {results.map((product) => (
                <SearchResultCard key={product.id} product={product} />
              ))}
            </div>
          </div>
        )}

        {/* ── No results empty state ─────────────────────────────── */}
        {hasQuery && !isSearching && results.length === 0 && (
          <div className="flex flex-col items-center justify-center pt-10 pb-6 gap-4 text-center">
            <VBadge letter="0" size="xl" />
            <div className="space-y-1">
              <h3 className="text-lg font-heading font-black text-ink">
                Cart looks hungry 🛒
              </h3>
              <p className="text-sm text-muted max-w-[240px] leading-relaxed">
                No results for{' '}
                <span className="font-bold text-ink">"{query.trim()}"</span>.
                <br />
                Try a different spelling or browse popular items below.
              </p>
            </div>

            {/* Suggest popular items */}
            <div className="w-full pt-2">
              <p className="text-xs font-heading font-bold text-muted uppercase tracking-wide mb-3">
                Try searching for
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {POPULAR_SEARCHES.slice(0, 6).map((term) => (
                  <button
                    key={term}
                    type="button"
                    onClick={() => handleChipClick(term)}
                    className="bg-lime text-ink text-xs font-heading font-bold px-3 py-1.5 rounded-full border border-ink/10 hover:brightness-105 transition tap-ripple capitalize"
                  >
                    {term}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      <BottomNav />
    </div>
  );
}

// ── Debounce hook ─────────────────────────────────────────────────────────────
function useDebounce(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

