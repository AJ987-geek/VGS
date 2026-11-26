import React, { useState } from 'react';
import {
  Sparkles,
  ShoppingBag,
  Heart,
  Flame,
  Milk,
  Wheat,
  Apple,
  Cookie,
  ArrowRight,
  Smartphone,
  Monitor,
  ExternalLink,
} from 'lucide-react';
import { Link } from 'react-router-dom';

// UI Components
import VBadge from '../components/ui/VBadge';
import Button from '../components/ui/Button';
import SearchBar from '../components/ui/SearchBar';
import Loader from '../components/ui/Loader';
import SkeletonCard from '../components/ui/SkeletonCard';

// Layout Components
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';

// Product Components
import ProductCard from '../components/product/ProductCard';
import CategoryTile from '../components/product/CategoryTile';
import QuantityStepper from '../components/product/QuantityStepper';

// Mock Data
import { CATEGORIES } from '../data/categories';
import { PRODUCTS } from '../data/products';
import { cn } from '../lib/utils';

export default function DesignPage() {
  // Playground state
  const [isMobilePreview, setIsMobilePreview] = useState(false);
  const [buttonLoading, setButtonLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0].id);
  const [activeTab, setActiveTab] = useState('home');
  const [simulatedQuantities, setSimulatedQuantities] = useState({
    'prod-1': 1,
    'prod-3': 0,
    'prod-9': 2,
    'prod-26': 0,
  });

  const handleQtyChange = (id, delta) => {
    setSimulatedQuantities((prev) => {
      const current = prev[id] || 0;
      const next = Math.max(0, current + delta);
      return { ...prev, [id]: next };
    });
  };

  const sampleProducts = [
    PRODUCTS.find((p) => p.id === 'prod-1') || PRODUCTS[0],
    PRODUCTS.find((p) => p.id === 'prod-3') || PRODUCTS[1],
    PRODUCTS.find((p) => p.id === 'prod-9') || PRODUCTS[2],
    PRODUCTS.find((p) => p.id === 'prod-26') || PRODUCTS[3],
  ];

  return (
    <div className="min-h-screen bg-bg text-ink pb-24">
      {/* Top Banner with Navigation and Viewport Toggle */}
      <div className="bg-ink text-white py-4 px-4 sticky top-0 z-50 shadow-md">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <VBadge letter="V" size="sm" />
            <div>
              <h1 className="text-base sm:text-lg font-heading font-black text-lime leading-tight">
                Vikas General Store • Design System
              </h1>
              <p className="text-xs text-muted">
                Blinkit / Zepto style kirana store reusable component library
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Viewport switch */}
            <div className="bg-white/10 p-1 rounded-xl flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsMobilePreview(false)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-heading font-bold flex items-center gap-1.5 transition',
                  !isMobilePreview
                    ? 'bg-lime text-ink shadow-sm'
                    : 'text-white/70 hover:text-white'
                )}
              >
                <Monitor size={14} />
                <span>Responsive</span>
              </button>
              <button
                type="button"
                onClick={() => setIsMobilePreview(true)}
                className={cn(
                  'px-2.5 py-1 rounded-lg text-xs font-heading font-bold flex items-center gap-1.5 transition',
                  isMobilePreview
                    ? 'bg-lime text-ink shadow-sm'
                    : 'text-white/70 hover:text-white'
                )}
              >
                <Smartphone size={14} />
                <span>375px Frame</span>
              </button>
            </div>

            {/* Link to Storefront */}
            <Link
              to="/"
              className="bg-green text-ink font-heading font-black text-xs px-3 py-1.5 rounded-xl hover:brightness-105 flex items-center gap-1 shadow-sm transition"
            >
              <span>Go to Store</span>
              <ExternalLink size={13} />
            </Link>
          </div>
        </div>
      </div>

      {/* Main Container (switchable between 375px mobile frame and full width) */}
      <main
        className={cn(
          'mx-auto px-4 py-8 transition-all duration-300',
          isMobilePreview
            ? 'max-w-[375px] bg-card my-6 rounded-[32px] border-8 border-ink/80 shadow-float min-h-[812px] overflow-hidden'
            : 'max-w-6xl'
        )}
      >
        {isMobilePreview && (
          <div className="text-center py-2 mb-4 bg-ink text-lime text-[11px] font-heading font-black rounded-lg">
            MOBILE VIEWPORT: 375px
          </div>
        )}

        {/* Brand Tokens Summary */}
        <section className="mb-12">
          <div className="flex items-center gap-2 mb-3">
            <span className="text-xs font-heading font-black uppercase tracking-wider text-muted">
              Brand Tokens
            </span>
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5">
            {[
              { name: 'lime', hex: '#C0FF72', desc: 'Highlights & badges', text: 'text-ink' },
              { name: 'green', hex: '#7ED957', desc: 'ADD & Primary buttons', text: 'text-ink' },
              { name: 'ink', hex: '#0A0A0A', desc: 'Headings & Dark banners', text: 'text-lime' },
              { name: 'bg', hex: '#FAFAFA', desc: 'Page background', text: 'text-ink', border: true },
              { name: 'card', hex: '#FFFFFF', desc: 'Card surfaces', text: 'text-ink', border: true },
              { name: 'muted', hex: '#6B7280', desc: 'Secondary & MRP', text: 'text-white' },
              { name: 'danger', hex: '#EF4444', desc: 'Alerts & discounts', text: 'text-white' },
            ].map((token) => (
              <div
                key={token.name}
                className={cn(
                  'rounded-card p-3 flex flex-col justify-between h-24 shadow-soft',
                  token.border && 'border border-ink/10'
                )}
                style={{ backgroundColor: token.hex }}
              >
                <span className={cn('text-xs font-heading font-black uppercase', token.text)}>
                  {token.name}
                </span>
                <div>
                  <span className={cn('text-xs font-mono font-bold block', token.text)}>
                    {token.hex}
                  </span>
                  <span className={cn('text-[10px] opacity-80 leading-tight block', token.text)}>
                    {token.desc}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 1. VBadge */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                1. VBadge
              </h2>
              <p className="text-xs text-muted">
                Lime rounded square with bold black letter/icon (categories, empty states, loader).
              </p>
            </div>
            <span className="bg-lime text-ink text-[10px] font-heading font-black px-2 py-0.5 rounded-full">
              Signature
            </span>
          </div>

          <div className="space-y-4">
            <div>
              <p className="text-xs font-semibold text-muted mb-2">Sizes (xs, sm, md, lg, xl):</p>
              <div className="flex flex-wrap items-end gap-3">
                <VBadge size="xs" letter="V" />
                <VBadge size="sm" letter="V" />
                <VBadge size="md" letter="V" />
                <VBadge size="lg" letter="V" />
                <VBadge size="xl" letter="V" />
              </div>
            </div>

            <div>
              <p className="text-xs font-semibold text-muted mb-2">With Icons & Bordered:</p>
              <div className="flex flex-wrap items-center gap-3">
                <VBadge size="md" icon={ShoppingBag} />
                <VBadge size="md" icon={Sparkles} />
                <VBadge size="md" icon={Flame} />
                <VBadge size="md" icon={Milk} bordered />
                <VBadge size="md" letter="₹" bordered />
                <VBadge size="md" letter="%" bordered />
              </div>
            </div>
          </div>
        </section>

        {/* 2. Button */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                2. Button
              </h2>
              <p className="text-xs text-muted">
                Primary (green), dark (ink + lime text), ghost, and loading states.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setButtonLoading((prev) => !prev)}
              className="text-xs bg-bg hover:bg-black/5 px-2.5 py-1 rounded-lg border font-heading font-bold"
            >
              Toggle Loading ({buttonLoading ? 'ON' : 'OFF'})
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
            <div className="space-y-2">
              <span className="text-xs text-muted font-semibold block">Primary (Green)</span>
              <Button variant="primary" isLoading={buttonLoading} className="w-full">
                Add to Cart
              </Button>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-muted font-semibold block">Dark (Ink + Lime)</span>
              <Button
                variant="dark"
                isLoading={buttonLoading}
                rightIcon={ArrowRight}
                className="w-full"
              >
                Proceed to Pay
              </Button>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-muted font-semibold block">Ghost</span>
              <Button variant="ghost" className="w-full">
                View All Items
              </Button>
            </div>

            <div className="space-y-2">
              <span className="text-xs text-muted font-semibold block">Danger / Disabled</span>
              <Button variant="danger" disabled className="w-full">
                Out of Stock
              </Button>
            </div>
          </div>
        </section>

        {/* 3. ProductCard */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                3. ProductCard
              </h2>
              <p className="text-xs text-muted">
                Image on pale-lime tint, discount tag, 2-line name, unit, price + struck MRP, ADD to - 1 + stepper.
              </p>
            </div>
            <span className="text-xs font-semibold text-muted">
              Live Interactive Stepper
            </span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-4 gap-3">
            {sampleProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                quantity={simulatedQuantities[product.id] || 0}
                onAdd={() => handleQtyChange(product.id, 1)}
                onIncrement={() => handleQtyChange(product.id, 1)}
                onDecrement={() => handleQtyChange(product.id, -1)}
              />
            ))}
          </div>
        </section>

        {/* 4. CategoryTile */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                4. CategoryTile
              </h2>
              <p className="text-xs text-muted">
                VBadge-style tile with icon and label for 8 kirana categories.
              </p>
            </div>
            <span className="text-xs font-semibold text-muted">
              Click to select
            </span>
          </div>

          <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
            {CATEGORIES.map((cat) => (
              <CategoryTile
                key={cat.id}
                category={cat}
                isActive={activeCategory === cat.id}
                onClick={() => setActiveCategory(cat.id)}
              />
            ))}
          </div>
        </section>

        {/* 5. SearchBar */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                5. SearchBar
              </h2>
              <p className="text-xs text-muted">
                Rounded bar with search and mic icons, animated placeholder, and tap target.
              </p>
            </div>
          </div>

          <div className="max-w-md mx-auto space-y-3">
            <SearchBar
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onClear={() => setSearchQuery('')}
            />
            {searchQuery && (
              <p className="text-xs text-muted text-center">
                Searching inventory for: <strong className="text-ink font-bold">"{searchQuery}"</strong>
              </p>
            )}
          </div>
        </section>

        {/* 6. BottomNav */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                6. BottomNav (Mobile Only)
              </h2>
              <p className="text-xs text-muted">
                Home, Categories, Cart (lime count badge), Account. Active tab = lime pill behind a black icon.
              </p>
            </div>
            <span className="text-xs bg-lime text-ink px-2 py-0.5 rounded-full font-bold">
              Tab: {activeTab}
            </span>
          </div>

          {/* Interactive BottomNav Simulation container */}
          <div className="max-w-md mx-auto bg-card rounded-2xl border border-ink/10 overflow-hidden shadow-soft">
            <div className="p-3 text-center text-xs font-medium text-muted bg-bg border-b border-ink/5">
              Interactive Navigation Preview
            </div>
            <div className="relative py-3">
              <BottomNav
                className="relative !fixed-none !border-none !shadow-none"
                activeTab={activeTab}
                onTabChange={(tabId) => setActiveTab(tabId)}
                cartCountOverride={3}
              />
            </div>
          </div>
        </section>

        {/* 7. Header */}
        <section className="mb-12 p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                7. Header
              </h2>
              <p className="text-xs text-muted">
                Store logo (v.png), "Delivery in 15 mins" lime pill, location, and profile icon.
              </p>
            </div>
          </div>

          <div className="border border-ink/10 rounded-2xl overflow-hidden shadow-sm">
            <Header
              className="!static"
              location="Sector 14, Kirana Lane"
              onLocationClick={() => alert('Location selector triggered')}
              onProfileClick={() => alert('Profile menu triggered')}
            />
          </div>
        </section>

        {/* 8. Loader & Skeleton Card */}
        <section className="p-5 bg-card rounded-card border border-ink/5 shadow-soft">
          <div className="flex items-center justify-between mb-4 pb-2 border-b border-ink/5">
            <div>
              <h2 className="text-lg font-heading font-black text-ink">
                8. Loader & SkeletonCard
              </h2>
              <p className="text-xs text-muted">
                Signature V-badge spinner and shimmering skeleton card matching product card geometry.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
            {/* Loader */}
            <div className="bg-bg rounded-2xl p-6 flex items-center justify-center border border-ink/5">
              <Loader text="VGS Delivery in 15 mins..." />
            </div>

            {/* Skeleton Cards */}
            <SkeletonCard />
            <SkeletonCard />
          </div>
        </section>
      </main>
    </div>
  );
}
