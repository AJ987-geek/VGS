import React, { useState, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  Star,
  Clock,
  ChevronLeft,
  ChevronRight,
  Truck,
  ShieldCheck,
  RefreshCw,
  Bell,
  Plus,
  Minus,
  Check,
} from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import VBadge from '../components/ui/VBadge';
import { useCatalog } from '../context/CatalogContext';
import { useCart } from '../context/CartContext';
import { formatCurrency, calculateDiscount, cn } from '../lib/utils';

// ── Image Slider ──────────────────────────────────────────────────────────────
function ImageSlider({ images = [], name }) {
  const [current, setCurrent] = useState(0);

  const prev = (e) => {
    e.stopPropagation();
    setCurrent((c) => (c - 1 + images.length) % images.length);
  };
  const next = (e) => {
    e.stopPropagation();
    setCurrent((c) => (c + 1) % images.length);
  };

  return (
    <div className="relative w-full aspect-square bg-lime/15 rounded-banner overflow-hidden select-none">
      {/* Slides */}
      <div
        className="flex h-full transition-transform duration-400 ease-out"
        style={{ transform: `translateX(-${current * 100}%)` }}
      >
        {images.map((src, i) => (
          <div key={i} className="w-full h-full shrink-0 flex items-center justify-center p-6">
            <img
              src={src}
              alt={`${name} - view ${i + 1}`}
              className="w-full h-full object-contain mix-blend-multiply"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=600&q=80';
              }}
            />
          </div>
        ))}
      </div>

      {/* Nav arrows (only if multiple images) */}
      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            className="absolute left-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center shadow-soft border border-ink/10 tap-ripple"
          >
            <ChevronLeft size={16} />
          </button>
          <button
            type="button"
            onClick={next}
            className="absolute right-2 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-card/80 backdrop-blur-sm flex items-center justify-center shadow-soft border border-ink/10 tap-ripple"
          >
            <ChevronRight size={16} />
          </button>
        </>
      )}

      {/* Dot indicators */}
      {images.length > 1 && (
        <div className="absolute bottom-3 left-0 right-0 flex justify-center gap-1.5">
          {images.map((_, i) => (
            <button
              key={i}
              type="button"
              onClick={(e) => { e.stopPropagation(); setCurrent(i); }}
              className={cn(
                'h-1.5 rounded-full transition-all',
                current === i ? 'w-5 bg-ink' : 'w-1.5 bg-ink/25'
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}

// ── Mini product card for "You may also like" ─────────────────────────────────
function RelatedCard({ product }) {
  const navigate = useNavigate();
  const cart = useCart();
  const qty = cart.getItemQuantity(product.id);
  const isOutOfStock = !product.stock;
  const discount = calculateDiscount(product.price, product.mrp);

  return (
    <div
      className="w-[150px] sm:w-[165px] shrink-0 bg-card rounded-card border border-ink/5 shadow-soft p-2.5 cursor-pointer tap-ripple flex flex-col hover:shadow-md transition-all"
      onClick={() => navigate(`/product/${product.id}`)}
    >
      <div className="relative w-full aspect-square bg-lime/20 rounded-xl mb-2 flex items-center justify-center p-1.5 overflow-hidden">
        {discount > 0 && (
          <span className="absolute top-1.5 left-1.5 bg-lime text-ink text-[9px] font-heading font-black px-1.5 py-0.5 rounded-md">
            {discount}% OFF
          </span>
        )}
        <img
          src={product.image}
          alt={product.name}
          className={cn('w-full h-full object-contain mix-blend-multiply', isOutOfStock && 'grayscale opacity-60')}
          onError={(e) => { e.target.onerror = null; e.target.src = 'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80'; }}
        />
      </div>
      <p className="text-[9px] text-muted uppercase tracking-wide mb-0.5">{product.unit}</p>
      <h4 className="text-xs font-heading font-bold text-ink line-clamp-2 leading-snug mb-2 min-h-[2.4em]">
        {product.name}
      </h4>
      <div className="flex items-center justify-between mt-auto gap-1" onClick={(e) => e.stopPropagation()}>
        <span className="text-sm font-heading font-black text-ink">{formatCurrency(product.price)}</span>
        {isOutOfStock ? (
          <span className="text-[9px] font-bold text-danger">Out of Stock</span>
        ) : qty > 0 ? (
          <div className="inline-flex items-center bg-ink text-lime rounded-xl overflow-hidden h-7 border border-lime/30">
            <button className="w-6 h-full flex items-center justify-center hover:bg-white/10 transition" onClick={() => cart.updateQuantity(product.id, -1)}>
              <Minus size={11} strokeWidth={3} />
            </button>
            <span className="text-[11px] font-black text-white px-0.5 tabular-nums">{qty}</span>
            <button className="w-6 h-full flex items-center justify-center hover:bg-white/10 transition" onClick={() => cart.updateQuantity(product.id, 1)}>
              <Plus size={11} strokeWidth={3} />
            </button>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => cart.addToCart(product)}
            className="bg-green text-ink font-heading font-black text-[9px] px-2 py-1.5 h-7 min-w-[48px] rounded-xl flex items-center justify-center gap-0.5 shadow-xs border border-ink/5 active:scale-95 transition-transform"
          >
            ADD <Plus size={10} strokeWidth={3} />
          </button>
        )}
      </div>
    </div>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const cart = useCart();
  const { products: PRODUCTS, categories: CATEGORIES } = useCatalog();
  const [notified, setNotified] = useState(false);

  const product = useMemo(() => PRODUCTS.find((p) => p.id === id), [PRODUCTS, id]);

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    return PRODUCTS.filter((p) => p.category === product.category && p.id !== product.id).slice(0, 8);
  }, [PRODUCTS, product]);

  if (!product) {
    return (
      <div className="min-h-screen bg-bg flex flex-col items-center justify-center gap-4 p-6">
        <VBadge letter="?" size="xl" />
        <h2 className="text-lg font-heading font-black text-ink">Product not found</h2>
        <button type="button" onClick={() => navigate('/')} className="bg-green text-ink font-heading font-bold px-4 py-2 rounded-xl tap-ripple text-sm">
          Go to Store
        </button>
      </div>
    );
  }

  const qty = cart.getItemQuantity(product.id);
  const isOutOfStock = !product.stock || product.stock === 0;
  const discount = calculateDiscount(product.price, product.mrp);
  const category = CATEGORIES.find((c) => c.id === product.category);

  const handleNotify = () => {
    setNotified(true);
    setTimeout(() => setNotified(false), 3000);
  };

  return (
    <div className="min-h-screen bg-bg text-ink pb-32 md:pb-16">
      <Header showSearchBar={false} />

      {/* Back button strip */}
      <div className="bg-card border-b border-ink/5 px-4 py-2.5">
        <div className="max-w-2xl mx-auto flex items-center gap-2">
          <button type="button" onClick={() => navigate(-1)} className="tap-ripple p-1 rounded-lg hover:bg-bg">
            <ArrowLeft size={18} className="text-muted" />
          </button>
          <div className="flex items-center gap-1 text-xs text-muted">
            <button type="button" onClick={() => navigate('/')} className="hover:text-ink">Home</button>
            <ChevronRight size={12} />
            {category && (
              <>
                <button type="button" onClick={() => navigate(`/category/${category.id}`)} className="hover:text-ink">
                  {category.shortName || category.name}
                </button>
                <ChevronRight size={12} />
              </>
            )}
            <span className="text-ink font-bold truncate max-w-[140px]">{product.name}</span>
          </div>
        </div>
      </div>

      <main className="max-w-2xl mx-auto px-4 py-5 space-y-5">
        {/* ── Image Slider ── */}
        <ImageSlider images={product.images || [product.image]} name={product.name} />

        {/* ── Product Info Card ── */}
        <div className="bg-card rounded-card border border-ink/5 shadow-soft p-4 space-y-3">
          {/* Badge & delivery */}
          <div className="flex items-center justify-between gap-2">
            {product.badge && (
              <span className="bg-lime text-ink text-[10px] font-heading font-black px-2.5 py-0.5 rounded-full border border-ink/10">
                {product.badge}
              </span>
            )}
            <div className="flex items-center gap-1 text-[11px] text-muted ml-auto">
              <Clock size={12} className="text-green" />
              <span>Delivery in {product.deliveryTime || '15 mins'}</span>
            </div>
          </div>

          {/* Name & Unit */}
          <div>
            <h1 className="text-lg sm:text-xl font-heading font-black text-ink leading-tight">
              {product.name}
            </h1>
            <p className="text-xs text-muted mt-0.5">{product.unit}</p>
          </div>

          {/* Rating */}
          {product.rating && (
            <div className="flex items-center gap-1.5">
              <div className="flex items-center gap-1 bg-green/20 text-green text-xs font-heading font-black px-2 py-0.5 rounded-full">
                <Star size={11} className="fill-green text-green" />
                <span>{product.rating}</span>
              </div>
              {product.ratingCount && (
                <span className="text-[11px] text-muted">
                  {product.ratingCount.toLocaleString('en-IN')} ratings
                </span>
              )}
            </div>
          )}

          {/* Price row */}
          <div className="flex items-end gap-3 pt-1 pb-1 border-t border-ink/5">
            <span className="text-2xl sm:text-3xl font-heading font-black text-ink leading-none">
              {formatCurrency(product.price)}
            </span>
            {product.mrp > product.price && (
              <>
                <span className="text-sm text-muted line-through font-normal">
                  {formatCurrency(product.mrp)}
                </span>
                <span className="text-sm font-heading font-black text-green">
                  {discount}% off
                </span>
              </>
            )}
          </div>

          {/* ADD / Stepper / Out of stock */}
          <div className="pt-1">
            {isOutOfStock ? (
              <div className="space-y-2">
                <div className="bg-danger/10 text-danger text-xs font-heading font-bold px-3 py-2 rounded-xl border border-danger/20 text-center">
                  Currently out of stock at this store
                </div>
                <button
                  type="button"
                  onClick={handleNotify}
                  className={cn(
                    'w-full h-12 rounded-xl font-heading font-black text-sm flex items-center justify-center gap-2 transition-all tap-ripple',
                    notified
                      ? 'bg-green text-ink'
                      : 'bg-ink text-lime border border-lime/30'
                  )}
                >
                  {notified ? (
                    <><Check size={18} /> We'll notify you when it's back!</>
                  ) : (
                    <><Bell size={18} /> Notify me when available</>
                  )}
                </button>
              </div>
            ) : qty > 0 ? (
              <div className="flex items-center gap-4">
                <div className="flex-1 h-12 bg-ink text-lime rounded-xl flex items-center justify-between px-4 border border-lime/30 shadow-soft">
                  <button
                    type="button"
                    onClick={() => cart.updateQuantity(product.id, -1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-lg active:scale-90 transition"
                  >
                    <Minus size={18} strokeWidth={3} className="text-lime" />
                  </button>
                  <span className="text-xl font-heading font-black text-white tabular-nums">{qty}</span>
                  <button
                    type="button"
                    onClick={() => cart.updateQuantity(product.id, 1)}
                    className="w-8 h-8 flex items-center justify-center hover:bg-white/10 rounded-lg active:scale-90 transition"
                  >
                    <Plus size={18} strokeWidth={3} className="text-lime" />
                  </button>
                </div>
                <div className="text-right">
                  <p className="text-xs text-muted">Total</p>
                  <p className="text-base font-heading font-black text-ink">
                    {formatCurrency(product.price * qty)}
                  </p>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => cart.addToCart(product)}
                className="w-full h-12 bg-green hover:brightness-105 active:bg-[#72c94e] text-ink font-heading font-black text-base rounded-xl flex items-center justify-center gap-2 shadow-soft tap-ripple transition"
              >
                <Plus size={20} strokeWidth={3} />
                ADD to Basket
              </button>
            )}
          </div>
        </div>

        {/* ── Delivery promises ── */}
        <div className="grid grid-cols-3 gap-2.5">
          {[
            { icon: Truck, title: `${product.deliveryTime || '15 mins'}`, desc: 'Delivery' },
            { icon: ShieldCheck, title: 'Fresh', desc: '100% Genuine' },
            { icon: RefreshCw, title: 'Free', desc: 'Replacement' },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-card rounded-2xl border border-ink/5 p-3 text-center shadow-soft">
                <div className="w-8 h-8 rounded-xl bg-lime/30 flex items-center justify-center mx-auto mb-1.5">
                  <Icon size={16} className="text-ink" />
                </div>
                <p className="text-xs font-heading font-black text-ink">{item.title}</p>
                <p className="text-[10px] text-muted">{item.desc}</p>
              </div>
            );
          })}
        </div>

        {/* ── Description ── */}
        {product.description && (
          <div className="bg-card rounded-card border border-ink/5 shadow-soft p-4 space-y-3">
            <h2 className="text-sm font-heading font-black text-ink">About this product</h2>
            <p className="text-xs text-muted leading-relaxed">{product.description}</p>

            {product.highlights && product.highlights.length > 0 && (
              <ul className="space-y-1.5 pt-1 border-t border-ink/5">
                {product.highlights.map((h) => (
                  <li key={h} className="flex items-start gap-2 text-xs text-ink/80">
                    <span className="w-4 h-4 rounded-full bg-lime flex items-center justify-center shrink-0 mt-0.5">
                      <Check size={9} className="text-ink" strokeWidth={3} />
                    </span>
                    {h}
                  </li>
                ))}
              </ul>
            )}

            {product.brand && (
              <div className="flex items-center justify-between pt-2 border-t border-ink/5 text-xs">
                <span className="text-muted">Brand</span>
                <span className="font-heading font-bold text-ink">{product.brand}</span>
              </div>
            )}
            {product.shelfLife && (
              <div className="flex items-center justify-between text-xs">
                <span className="text-muted">Shelf Life</span>
                <span className="font-heading font-bold text-ink">{product.shelfLife}</span>
              </div>
            )}
          </div>
        )}

        {/* ── You may also like ── */}
        {relatedProducts.length > 0 && (
          <div className="space-y-3">
            <h2 className="text-base font-heading font-black text-ink">You may also like</h2>
            <div className="flex gap-3 overflow-x-auto no-scrollbar pb-2 -mx-4 px-4">
              {relatedProducts.map((p) => (
                <RelatedCard key={p.id} product={p} />
              ))}
            </div>
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  );
}

