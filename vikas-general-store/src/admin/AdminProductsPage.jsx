import React, { useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Trash2, X, Pencil } from 'lucide-react';
import VBadge from '../components/ui/VBadge';
import Button from '../components/ui/Button';
import { useCatalog } from '../context/CatalogContext';
import { useAdminLang } from './i18n';
import { formatCurrency, cn } from '../lib/utils';

function ProductRow({ product, onEdit, onToggleStock, onAskDelete, t }) {
  const inStock = (Number(product.stock) || 0) > 0;
  const startX = useRef(null);
  const [swiped, setSwiped] = useState(false);

  const handleTouchStart = (e) => {
    startX.current = e.touches[0].clientX;
  };
  const handleTouchEnd = (e) => {
    if (startX.current === null) return;
    const dx = e.changedTouches[0].clientX - startX.current;
    if (dx < -55) setSwiped(true);
    else if (dx > 35) setSwiped(false);
    startX.current = null;
  };

  return (
    <div
      className="relative overflow-hidden rounded-card border border-ink/5 bg-card shadow-soft"
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Revealed swipe-to-delete action */}
      {swiped && (
        <button
          type="button"
          onClick={() => {
            setSwiped(false);
            onAskDelete(product);
          }}
          className="absolute inset-y-0 right-0 w-24 bg-danger text-white font-heading font-black text-xs flex flex-col items-center justify-center gap-1 z-20"
        >
          <Trash2 size={18} />
          <span>{t('delete')}</span>
        </button>
      )}

      <div
        onClick={() => {
          if (swiped) {
            setSwiped(false);
            return;
          }
          onEdit(product);
        }}
        className={cn(
          'flex items-center gap-3 p-3 cursor-pointer transition-transform duration-200 bg-card',
          swiped && '-translate-x-24',
          !inStock && 'bg-bg/70'
        )}
      >
        {/* Thumbnail */}
        <div className="w-14 h-14 rounded-xl bg-lime/20 p-1 shrink-0 flex items-center justify-center overflow-hidden border border-ink/5">
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            className={cn(
              'w-full h-full object-contain mix-blend-multiply',
              !inStock && 'grayscale opacity-50'
            )}
            onError={(e) => {
              e.target.onerror = null;
              e.target.src =
                'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';
            }}
          />
        </div>

        {/* Name, Unit, Price */}
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-heading font-bold text-ink line-clamp-1">{product.name}</h3>
          <p className="text-xs text-muted">{product.unit}</p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-sm font-heading font-black text-ink">
              {formatCurrency(product.price)}
            </span>
            {product.mrp > product.price && (
              <span className="text-[11px] text-muted line-through">
                {formatCurrency(product.mrp)}
              </span>
            )}
          </div>
        </div>

        {/* Right Controls: In Stock Toggle + Delete button */}
        <div
          className="flex items-center gap-2 shrink-0"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Big In Stock Toggle */}
          <button
            type="button"
            role="switch"
            aria-checked={inStock}
            onClick={() => onToggleStock(product.id)}
            className={cn(
              'flex flex-col items-center gap-0.5 px-2 py-1 rounded-xl min-h-[44px] justify-center transition tap-ripple',
              inStock ? 'bg-green/15' : 'bg-danger/10'
            )}
          >
            <span
              className={cn(
                'w-11 h-6 rounded-full p-0.5 flex items-center transition-colors',
                inStock ? 'bg-green justify-end' : 'bg-muted/40 justify-start'
              )}
            >
              <span className="w-5 h-5 rounded-full bg-card shadow-xs" />
            </span>
            <span
              className={cn(
                'text-[9px] font-heading font-black uppercase leading-none',
                inStock ? 'text-ink' : 'text-danger'
              )}
            >
              {inStock ? t('inStock') : t('outOfStock')}
            </span>
          </button>

          {/* Edit icon hint (desktop) */}
          <button
            type="button"
            onClick={() => onEdit(product)}
            aria-label="Edit"
            className="hidden sm:flex w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 text-ink items-center justify-center transition"
          >
            <Pencil size={16} />
          </button>

          {/* Delete button */}
          <button
            type="button"
            onClick={() => onAskDelete(product)}
            aria-label={t('delete')}
            className="w-10 h-10 min-w-[40px] min-h-[44px] rounded-xl bg-bg hover:bg-danger/15 text-muted hover:text-danger flex items-center justify-center transition tap-ripple"
          >
            <Trash2 size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminProductsPage() {
  const { products, categories, toggleProductStock, deleteProduct } = useCatalog();
  const { t } = useAdminLang();
  const navigate = useNavigate();

  const [query, setQuery] = useState('');
  const [selectedCat, setSelectedCat] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (selectedCat !== 'all' && p.category !== selectedCat) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        (p.unit && p.unit.toLowerCase().includes(q)) ||
        (p.brand && p.brand.toLowerCase().includes(q))
      );
    });
  }, [products, query, selectedCat]);

  return (
    <div className="space-y-4">
      {/* Header + Big Green + Add Item button */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-heading font-black text-ink">{t('productsTitle')}</h1>
          <p className="text-xs text-muted">
            {filtered.length} {t('itemsCount')} · {t('tapToEdit')}
          </p>
        </div>

        <Button
          variant="primary"
          size="lg"
          leftIcon={Plus}
          onClick={() => navigate('/admin/products/new')}
          className="!h-12 !px-5 shadow-chunky border-2 border-ink !text-sm"
        >
          {t('addItem')}
        </Button>
      </div>

      {/* Search Bar */}
      <div className="relative flex items-center bg-card border border-ink/15 rounded-2xl px-3.5 h-12 shadow-soft focus-within:border-ink focus-within:ring-2 focus-within:ring-lime/50">
        <Search size={18} className="text-muted mr-2.5 shrink-0" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t('searchProducts')}
          className="flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none"
        />
        {query && (
          <button
            type="button"
            onClick={() => setQuery('')}
            className="p-1.5 rounded-full text-muted hover:text-ink"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Category Filter Pills */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setSelectedCat('all')}
          className={cn(
            'shrink-0 px-3.5 h-10 rounded-full text-xs font-heading font-bold border transition tap-ripple',
            selectedCat === 'all'
              ? 'bg-ink text-lime border-ink'
              : 'bg-card text-ink border-ink/10 hover:border-ink/30'
          )}
        >
          {t('allCategories')} ({products.length})
        </button>
        {categories.map((cat) => {
          const active = selectedCat === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCat(cat.id)}
              className={cn(
                'shrink-0 px-3.5 h-10 rounded-full text-xs font-heading font-bold border transition tap-ripple',
                active
                  ? 'bg-lime text-ink border-ink shadow-xs'
                  : 'bg-card text-muted border-ink/10 hover:text-ink'
              )}
            >
              {cat.shortName || cat.name}
            </button>
          );
        })}
      </div>

      {/* Products List */}
      {filtered.length === 0 ? (
        <div className="bg-card rounded-card border border-ink/5 p-10 text-center space-y-3 shadow-soft">
          <VBadge letter="0" size="lg" className="mx-auto" />
          <p className="text-sm font-heading font-black text-ink">{t('noItemsFound')}</p>
          <Button variant="primary" leftIcon={Plus} onClick={() => navigate('/admin/products/new')}>
            {t('addItem')}
          </Button>
        </div>
      ) : (
        <div className="space-y-2.5">
          {filtered.map((product) => (
            <ProductRow
              key={product.id}
              product={product}
              t={t}
              onEdit={(p) => navigate(`/admin/products/${p.id}`)}
              onToggleStock={toggleProductStock}
              onAskDelete={(p) => setConfirmDelete(p)}
            />
          ))}
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-xs flex items-center justify-center p-4"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="bg-card rounded-banner max-w-sm w-full p-5 space-y-4 border border-ink/10 shadow-float"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-danger/15 text-danger flex items-center justify-center shrink-0">
                <Trash2 size={22} />
              </div>
              <div>
                <h3 className="text-base font-heading font-black text-ink">
                  {t('deleteConfirmTitle')}
                </h3>
                <p className="text-xs text-muted">{confirmDelete.name}</p>
              </div>
            </div>
            <p className="text-xs text-muted">{t('deleteConfirmDesc')}</p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <Button
                variant="ghost"
                onClick={() => setConfirmDelete(null)}
                className="border border-ink/15"
              >
                {t('cancel')}
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  deleteProduct(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                {t('delete')}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
