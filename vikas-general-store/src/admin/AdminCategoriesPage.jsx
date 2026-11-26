import React, { useMemo, useState } from 'react';
import {
  Plus,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  Check,
  X,
} from 'lucide-react';
import * as Icons from 'lucide-react';
import Button from '../components/ui/Button';
import { useCatalog } from '../context/CatalogContext';
import { useAdminLang } from './i18n';
import { cn } from '../lib/utils';

const ICON_OPTIONS = [
  'Milk',
  'Wheat',
  'Flame',
  'Apple',
  'Cookie',
  'CupSoda',
  'Coffee',
  'Sparkles',
  'ShoppingBag',
  'Baby',
  'Heart',
  'Candy',
  'Egg',
  'Fish',
  'IceCream',
  'Pizza',
  'Salad',
  'Package',
  'Droplets',
  'Home',
];

export default function AdminCategoriesPage() {
  const { categories, products, addCategory, updateCategory, deleteCategory, moveCategory } =
    useCatalog();
  const { t } = useAdminLang();

  const [editingId, setEditingId] = useState(null); // 'new' or category.id
  const [name, setName] = useState('');
  const [icon, setIcon] = useState('ShoppingBag');

  const counts = useMemo(() => {
    const map = {};
    products.forEach((p) => {
      map[p.category] = (map[p.category] || 0) + 1;
    });
    return map;
  }, [products]);

  const startNew = () => {
    setEditingId('new');
    setName('');
    setIcon('ShoppingBag');
  };

  const startEdit = (cat) => {
    setEditingId(cat.id);
    setName(cat.name);
    setIcon(cat.icon || 'ShoppingBag');
  };

  const handleSave = (e) => {
    e.preventDefault();
    if (!name.trim()) return;
    if (editingId === 'new') {
      addCategory({ name: name.trim(), icon });
    } else {
      updateCategory(editingId, { name: name.trim(), icon });
    }
    setEditingId(null);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-heading font-black text-ink">{t('categoriesTitle')}</h1>
          <p className="text-xs text-muted">{t('categoriesSub')}</p>
        </div>

        <Button
          variant="primary"
          size="lg"
          leftIcon={Plus}
          onClick={startNew}
          className="!h-12 !px-4 shadow-chunky border-2 border-ink !text-sm"
        >
          {t('addCategory')}
        </Button>
      </div>

      {/* Add / Edit Category Drawer Card */}
      {editingId && (
        <form
          onSubmit={handleSave}
          className="bg-card rounded-card border-2 border-ink shadow-chunky p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-black text-ink">
              {editingId === 'new' ? t('addCategory') : t('rename')}
            </h2>
            <button
              type="button"
              onClick={() => setEditingId(null)}
              className="w-9 h-9 rounded-xl bg-bg flex items-center justify-center text-muted hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold text-ink">{t('categoryName')}</span>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={t('categoryPlaceholder')}
              autoFocus
              required
              className="w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-heading font-bold text-ink block">{t('chooseIcon')}</span>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {ICON_OPTIONS.map((iconName) => {
                const IconComp = Icons[iconName] || Icons.ShoppingBag;
                const active = icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setIcon(iconName)}
                    className={cn(
                      'h-11 rounded-xl flex items-center justify-center border-2 transition tap-ripple',
                      active
                        ? 'bg-lime text-ink border-ink shadow-xs'
                        : 'bg-bg text-muted border-transparent hover:border-ink/20 hover:text-ink'
                    )}
                  >
                    <IconComp size={20} strokeWidth={2.5} />
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setEditingId(null)}
              className="border border-ink/15"
            >
              {t('cancel')}
            </Button>
            <Button type="submit" variant="primary" leftIcon={Check} className="flex-1">
              {t('saveCategory')}
            </Button>
          </div>
        </form>
      )}

      {/* Categories List */}
      <div className="space-y-2.5">
        {categories.map((cat, idx) => {
          const IconComp = Icons[cat.icon] || Icons.ShoppingBag;
          const itemCount = counts[cat.id] || 0;
          return (
            <div
              key={cat.id}
              className="bg-card rounded-card border border-ink/5 shadow-soft p-3 flex items-center gap-3"
            >
              {/* Icon */}
              <div className="w-12 h-12 rounded-2xl bg-lime border border-ink/10 flex items-center justify-center shrink-0">
                <IconComp size={24} className="text-ink" strokeWidth={2.5} />
              </div>

              {/* Name & count */}
              <div className="flex-1 min-w-0">
                <h3 className="text-sm font-heading font-black text-ink truncate">{cat.name}</h3>
                <p className="text-xs text-muted">
                  {itemCount} {t('itemsCount')}
                </p>
              </div>

              {/* Reorder + Edit + Delete */}
              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => moveCategory(idx, -1)}
                  aria-label="Move up"
                  className="w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 disabled:opacity-30 flex items-center justify-center text-ink transition tap-ripple"
                >
                  <ArrowUp size={16} />
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1}
                  onClick={() => moveCategory(idx, 1)}
                  aria-label="Move down"
                  className="w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 disabled:opacity-30 flex items-center justify-center text-ink transition tap-ripple"
                >
                  <ArrowDown size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => startEdit(cat)}
                  aria-label={t('rename')}
                  className="w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 flex items-center justify-center text-ink transition tap-ripple"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (window.confirm(`${t('deleteCatConfirm')} (${cat.name})`)) {
                      deleteCategory(cat.id);
                    }
                  }}
                  aria-label={t('delete')}
                  className="w-10 h-10 rounded-xl bg-bg hover:bg-danger/15 flex items-center justify-center text-muted hover:text-danger transition tap-ripple"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
