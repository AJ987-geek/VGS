import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Plus,
  Search,
  X,
  Upload,
  MoreVertical,
  Trash2,
  Pencil,
  AlertTriangle,
  Package,
} from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import SkeletonRow from '../components/ui/SkeletonRow';
import {
  fetchCategories,
  fetchProducts,
  toggleProductInStock,
  deleteProduct,
  LOW_STOCK_THRESHOLD,
} from '../lib/api';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n';
import { cn, formatCurrency, formatPackUnit } from '../lib/utils';

const PAGE_SIZE = 25;

export default function ProductsPage() {
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useI18n();

  const [categories, setCategories] = useState([]);
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [categoryId, setCategoryId] = useState('all');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [missingPhotoOnly, setMissingPhotoOnly] = useState(false);

  const [menuOpenId, setMenuOpenId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  // Debounce search for slow mobile networks
  useEffect(() => {
    const timer = setTimeout(() => setDebouncedSearch(search), 300);
    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    fetchCategories()
      .then(setCategories)
      .catch(() => {});
  }, []);

  const loadPage = useCallback(
    async (pageIndex, append = false) => {
      if (append) setLoadingMore(true);
      else setLoading(true);
      try {
        const res = await fetchProducts({
          search: debouncedSearch,
          categoryId,
          lowStockOnly,
          missingPhotoOnly,
          page: pageIndex,
          pageSize: PAGE_SIZE,
        });
        setTotal(res.total);
        setPage(pageIndex);
        setItems((prev) => (append ? [...prev, ...res.items] : res.items));
      } catch {
        showToast(t('actionFailed'), 'error');
      } finally {
        setLoading(false);
        setLoadingMore(false);
      }
    },
    [debouncedSearch, categoryId, lowStockOnly, missingPhotoOnly, showToast, t]
  );

  useEffect(() => {
    loadPage(0, false);
  }, [loadPage]);

  const handleToggleStock = async (item) => {
    const next = !item.in_stock;
    setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, in_stock: next } : p)));
    try {
      await toggleProductInStock(item.id, next);
      showToast(t('stockUpdated'), 'success', 2000);
    } catch {
      setItems((prev) => prev.map((p) => (p.id === item.id ? { ...p, in_stock: !next } : p)));
      showToast(t('actionFailed'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteProduct(deleteTarget.id);
      setItems((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setTotal((c) => Math.max(0, c - 1));
      showToast(t('productDeleted'));
      setDeleteTarget(null);
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  const hasFilters = Boolean(
    debouncedSearch.trim() || categoryId !== 'all' || lowStockOnly || missingPhotoOnly
  );
  const hasMore = items.length < total;

  return (
    <div className="space-y-4" onClick={() => menuOpenId && setMenuOpenId(null)}>
      {/* Top Action Header */}
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div>
          <h1 className="text-xl font-heading font-black text-ink">{t('productsTitle')}</h1>
          <p className="text-xs text-muted">
            {t('showingCount', { shown: items.length, total })}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="ghost"
            size="md"
            leftIcon={Upload}
            onClick={() => navigate('/products/bulk')}
          >
            {t('bulkUpload')}
          </Button>
          <Button
            variant="primary"
            size="md"
            leftIcon={Plus}
            onClick={() => navigate('/products/new')}
          >
            {t('addItem')}
          </Button>
        </div>
      </div>

      {/* Search Bar */}
      <div className="flex items-center bg-card border border-ink/15 rounded-2xl px-3.5 h-12 shadow-soft focus-within:border-ink focus-within:ring-2 focus-within:ring-lime/60">
        <Search size={18} className="text-muted mr-2.5 shrink-0" />
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder={t('searchProducts')}
          className="flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none"
        />
        {search && (
          <button
            type="button"
            onClick={() => setSearch('')}
            aria-label="Clear"
            className="w-9 h-9 rounded-full flex items-center justify-center text-muted hover:text-ink"
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Category Filter Chips + Low/Out of Stock Filter */}
      <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
        <button
          type="button"
          onClick={() => setLowStockOnly((v) => !v)}
          className={cn(
            'shrink-0 min-h-[40px] px-3.5 rounded-full text-xs font-heading font-extrabold border-2 inline-flex items-center gap-1.5 transition',
            lowStockOnly
              ? 'bg-danger text-card border-danger'
              : 'bg-card text-danger border-danger/30 hover:border-danger'
          )}
        >
          <AlertTriangle size={14} />
          <span>{t('lowOutStock')}</span>
        </button>

        <button
          type="button"
          onClick={() => setMissingPhotoOnly((v) => !v)}
          className={cn(
            'shrink-0 min-h-[40px] px-3.5 rounded-full text-xs font-heading font-extrabold border-2 inline-flex items-center gap-1.5 transition',
            missingPhotoOnly
              ? 'bg-ink text-lime border-ink'
              : 'bg-card text-ink border-ink/20 hover:border-ink'
          )}
        >
          <span>{t('missingPhotoFilter')}</span>
        </button>

        <button
          type="button"
          onClick={() => setCategoryId('all')}
          className={cn(
            'shrink-0 min-h-[40px] px-3.5 rounded-full text-xs font-heading font-bold border transition',
            categoryId === 'all'
              ? 'bg-ink text-lime border-ink'
              : 'bg-card text-ink border-ink/15 hover:border-ink/40'
          )}
        >
          {t('allCategories')}
        </button>

        {categories.map((cat) => (
          <button
            key={cat.id}
            type="button"
            onClick={() => setCategoryId(cat.id)}
            className={cn(
              'shrink-0 min-h-[40px] px-3.5 rounded-full text-xs font-heading font-bold border transition',
              categoryId === cat.id
                ? 'bg-lime text-ink border-ink'
                : 'bg-card text-muted border-ink/15 hover:text-ink'
            )}
          >
            {cat.name}
          </button>
        ))}
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 6 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : items.length === 0 ? (
        <EmptyState
          icon={Package}
          title={hasFilters ? t('noMatchTitle') : t('noProductsTitle')}
          description={hasFilters ? t('noMatchDesc') : t('noProductsDesc')}
          action={
            hasFilters ? (
              <Button
                variant="ghost"
                onClick={() => {
                  setSearch('');
                  setCategoryId('all');
                  setLowStockOnly(false);
                  setMissingPhotoOnly(false);
                }}
              >
                {t('clearFilters')}
              </Button>
            ) : (
              <Button
                variant="primary"
                leftIcon={Plus}
                onClick={() => navigate('/products/new')}
              >
                {t('addItem')}
              </Button>
            )
          }
        />
      ) : (
        <div className="space-y-2.5">
          {items.map((item) => {
            const isLow =
              item.in_stock && item.stock !== null && item.stock !== undefined && item.stock <= LOW_STOCK_THRESHOLD;
            return (
              <div
                key={item.id}
                onClick={() => navigate(`/products/${item.id}`)}
                className={cn(
                  'bg-card rounded-card border border-ink/10 shadow-soft p-3 flex items-center gap-3 cursor-pointer hover:border-ink/30 transition relative',
                  !item.in_stock && 'bg-bg/80'
                )}
              >
                {/* Thumbnail */}
                <div className="w-14 h-14 rounded-xl bg-lime/20 border border-ink/5 overflow-hidden flex items-center justify-center shrink-0">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.name}
                      loading="lazy"
                      className={cn(
                        'w-full h-full object-cover',
                        !item.in_stock && 'grayscale opacity-50'
                      )}
                    />
                  ) : (
                    <Package size={22} className="text-muted" />
                  )}
                </div>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-sm font-heading font-bold text-ink truncate">{item.name}</h3>
                  <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
                    <span className="text-xs text-muted">
                      {formatPackUnit(item.pack_size, item.unit)}
                    </span>
                    {isLow && (
                      <span className="bg-danger/10 text-danger text-[10px] font-heading font-extrabold px-1.5 py-0.5 rounded-md">
                        {t('lowStockBadge', { count: item.stock })}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-sm font-heading font-black text-ink">
                      {formatCurrency(item.price)}
                    </span>
                    {item.mrp && item.mrp > item.price && (
                      <span className="text-[11px] text-muted line-through">
                        {formatCurrency(item.mrp)}
                      </span>
                    )}
                  </div>
                </div>

                {/* Instant In Stock Toggle + Row Menu */}
                <div
                  className="flex items-center gap-1.5 shrink-0"
                  onClick={(e) => e.stopPropagation()}
                >
                  <button
                    type="button"
                    role="switch"
                    aria-checked={Boolean(item.in_stock)}
                    onClick={() => handleToggleStock(item)}
                    className={cn(
                      'flex flex-col items-center justify-center gap-1 px-2 min-h-tap rounded-xl transition',
                      item.in_stock ? 'bg-green/15' : 'bg-danger/10'
                    )}
                  >
                    <span
                      className={cn(
                        'w-11 h-6 rounded-full p-0.5 flex items-center transition-colors',
                        item.in_stock ? 'bg-green justify-end' : 'bg-muted/40 justify-start'
                      )}
                    >
                      <span className="w-5 h-5 rounded-full bg-card shadow-xs" />
                    </span>
                    <span
                      className={cn(
                        'text-[9px] font-heading font-extrabold uppercase leading-none',
                        item.in_stock ? 'text-ink' : 'text-danger'
                      )}
                    >
                      {item.in_stock ? t('inStock') : t('outOfStock')}
                    </span>
                  </button>

                  {/* Menu button */}
                  <div className="relative">
                    <button
                      type="button"
                      aria-label="Actions"
                      onClick={() => setMenuOpenId((cur) => (cur === item.id ? null : item.id))}
                      className="w-11 h-11 rounded-xl hover:bg-bg flex items-center justify-center text-muted hover:text-ink"
                    >
                      <MoreVertical size={18} />
                    </button>

                    {menuOpenId === item.id && (
                      <div className="absolute right-0 top-11 z-20 w-36 bg-card rounded-xl border-2 border-ink shadow-float overflow-hidden">
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            navigate(`/products/${item.id}`);
                          }}
                          className="w-full min-h-tap px-3.5 text-left text-xs font-heading font-bold text-ink hover:bg-lime/30 flex items-center gap-2"
                        >
                          <Pencil size={14} /> {t('edit')}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setMenuOpenId(null);
                            setDeleteTarget(item);
                          }}
                          className="w-full min-h-tap px-3.5 text-left text-xs font-heading font-bold text-danger hover:bg-danger/10 flex items-center gap-2 border-t border-ink/5"
                        >
                          <Trash2 size={14} /> {t('delete')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {hasMore && (
            <div className="pt-2">
              <Button
                variant="ghost"
                isLoading={loadingMore}
                onClick={() => loadPage(page + 1, true)}
                className="w-full"
              >
                {t('loadMore')}
              </Button>
            </div>
          )}
        </div>
      )}

      {/* Delete Confirmation */}
      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('deleteProductTitle')}
        description={deleteTarget ? t('deleteProductDesc', { name: deleteTarget.name }) : ''}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
