import React, { useEffect, useState } from 'react';
import {
  Plus,
  GripVertical,
  ArrowUp,
  ArrowDown,
  Pencil,
  Trash2,
  Check,
  X,
  LayoutGrid,
} from 'lucide-react';
import * as Icons from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import SkeletonRow from '../components/ui/SkeletonRow';
import {
  fetchCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  reorderCategories,
  countProductsInCategory,
} from '../lib/api';
import { sanitizeText } from '../lib/validation';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n';
import { cn } from '../lib/utils';

const ICON_CHOICES = [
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
  'IceCream',
  'Pizza',
  'Salad',
  'Package',
  'Droplets',
  'Home',
];

const DEFAULT_KIRANA_CATEGORIES = [
  { name: 'Dairy & Bread', icon: 'Milk' },
  { name: 'Atta, Rice & Dal', icon: 'Wheat' },
  { name: 'Masalas & Cooking Oils', icon: 'Flame' },
  { name: 'Fresh Fruits & Veggies', icon: 'Apple' },
  { name: 'Snacks & Munchies', icon: 'Cookie' },
  { name: 'Cold Drinks & Juices', icon: 'CupSoda' },
  { name: 'Tea, Coffee & Health', icon: 'Coffee' },
  { name: 'Household & Cleaning', icon: 'Sparkles' },
];

export default function CategoriesPage() {
  const { showToast } = useToast();
  const { t } = useI18n();

  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [seeding, setSeeding] = useState(false);
  const [editing, setEditing] = useState(null); // { id: 'new' | uuid, name, icon }
  const [saving, setSaving] = useState(false);

  const [dragIndex, setDragIndex] = useState(null);
  const [deleteDialog, setDeleteDialog] = useState(null); // { cat, productCount }
  const [deleting, setDeleting] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      setCategories(await fetchCategories());
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const handleSeedDefaults = async () => {
    setSeeding(true);
    try {
      const created = [];
      for (let i = 0; i < DEFAULT_KIRANA_CATEGORIES.length; i++) {
        const item = DEFAULT_KIRANA_CATEGORIES[i];
        const row = await createCategory({
          name: item.name,
          icon: item.icon,
          sort_order: categories.length + i,
        });
        created.push(row);
      }
      setCategories((prev) => [...prev, ...created]);
      showToast(t('categorySaved'));
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSave = async (e) => {
    e.preventDefault();
    const cleanName = sanitizeText(editing?.name, 80);
    if (!cleanName) return;
    setSaving(true);
    try {
      if (editing.id === 'new') {
        const created = await createCategory({
          name: cleanName,
          icon: editing.icon || 'ShoppingBag',
          sort_order: categories.length,
        });
        setCategories((prev) => [...prev, created]);
      } else {
        const updated = await updateCategory(editing.id, {
          name: cleanName,
          icon: editing.icon || 'ShoppingBag',
        });
        setCategories((prev) => prev.map((c) => (c.id === updated.id ? updated : c)));
      }
      setEditing(null);
      showToast(t('categorySaved'));
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const applyReorder = async (nextList) => {
    const prev = categories;
    setCategories(nextList);
    try {
      await reorderCategories(nextList);
      showToast(t('orderSaved'), 'success', 1800);
    } catch {
      setCategories(prev);
      showToast(t('actionFailed'), 'error');
    }
  };

  const moveBy = (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= categories.length) return;
    const next = [...categories];
    [next[idx], next[target]] = [next[target], next[idx]];
    applyReorder(next);
  };

  const handleDrop = (dropIdx) => {
    if (dragIndex === null || dragIndex === dropIdx) {
      setDragIndex(null);
      return;
    }
    const next = [...categories];
    const [moved] = next.splice(dragIndex, 1);
    next.splice(dropIdx, 0, moved);
    setDragIndex(null);
    applyReorder(next);
  };

  const askDelete = async (cat) => {
    try {
      const productCount = await countProductsInCategory(cat.id);
      setDeleteDialog({ cat, productCount });
    } catch {
      setDeleteDialog({ cat, productCount: 0 });
    }
  };

  const confirmDelete = async () => {
    if (!deleteDialog) return;
    setDeleting(true);
    try {
      await deleteCategory(deleteDialog.cat.id);
      setCategories((prev) => prev.filter((c) => c.id !== deleteDialog.cat.id));
      showToast(t('categoryDeleted'));
      setDeleteDialog(null);
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-heading font-black">{t('categoriesTitle')}</h1>
          <p className="text-xs text-muted">{t('categoriesSubtitle')}</p>
        </div>

        <Button
          variant="primary"
          leftIcon={Plus}
          onClick={() => setEditing({ id: 'new', name: '', icon: 'ShoppingBag' })}
        >
          {t('addCategory')}
        </Button>
      </div>

      {/* Add / Edit Form */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="bg-card rounded-card border-2 border-ink shadow-chunky p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-extrabold">
              {editing.id === 'new' ? t('addCategory') : t('editCategory')}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="w-10 h-10 rounded-xl bg-bg flex items-center justify-center text-muted hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold">{t('categoryNameLabel')}</span>
            <input
              type="text"
              value={editing.name}
              onChange={(e) => setEditing((ed) => ({ ...ed, name: e.target.value }))}
              placeholder={t('categoryNamePlaceholder')}
              autoFocus
              required
              className="w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/60"
            />
          </label>

          <div className="space-y-1.5">
            <span className="text-xs font-heading font-bold block">{t('chooseIcon')}</span>
            <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
              {ICON_CHOICES.map((iconName) => {
                const IconComp = Icons[iconName] || Icons.ShoppingBag;
                const active = editing.icon === iconName;
                return (
                  <button
                    key={iconName}
                    type="button"
                    onClick={() => setEditing((ed) => ({ ...ed, icon: iconName }))}
                    className={cn(
                      'h-11 rounded-xl flex items-center justify-center border-2 transition',
                      active
                        ? 'bg-lime text-ink border-ink'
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
            <Button variant="ghost" onClick={() => setEditing(null)}>
              {t('cancel')}
            </Button>
            <Button type="submit" variant="primary" leftIcon={Check} isLoading={saving} className="flex-1">
              {t('save')}
            </Button>
          </div>
        </form>
      )}

      {/* List */}
      {loading ? (
        <div className="space-y-2.5">
          {Array.from({ length: 5 }).map((_, i) => (
            <SkeletonRow key={i} />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <EmptyState
          icon={LayoutGrid}
          title={t('noCategoriesTitle')}
          description={t('noCategoriesDesc')}
          action={
            <div className="flex flex-wrap justify-center gap-2">
              <Button
                variant="primary"
                isLoading={seeding}
                onClick={handleSeedDefaults}
              >
                Add 8 Default Kirana Categories
              </Button>
              <Button
                variant="ghost"
                leftIcon={Plus}
                onClick={() => setEditing({ id: 'new', name: '', icon: 'ShoppingBag' })}
              >
                {t('addCategory')}
              </Button>
            </div>
          }
        />
      ) : (
        <div className="space-y-2.5">
          {categories.map((cat, idx) => {
            const IconComp = Icons[cat.icon] || Icons.ShoppingBag;
            return (
              <div
                key={cat.id}
                draggable
                onDragStart={() => setDragIndex(idx)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => handleDrop(idx)}
                className={cn(
                  'bg-card rounded-card border border-ink/10 shadow-soft p-3 flex items-center gap-2.5 transition',
                  dragIndex === idx && 'opacity-50 border-ink'
                )}
              >
                <div
                  className="text-muted cursor-grab active:cursor-grabbing p-1 hidden sm:block"
                  title="Drag to reorder"
                >
                  <GripVertical size={18} />
                </div>

                <div className="w-12 h-12 rounded-2xl bg-lime border border-ink/15 flex items-center justify-center shrink-0">
                  <IconComp size={22} className="text-ink" strokeWidth={2.5} />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-sm font-heading font-extrabold text-ink truncate">{cat.name}</p>
                </div>

                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBy(idx, -1)}
                    aria-label="Move up"
                    className="w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 disabled:opacity-30 flex items-center justify-center text-ink"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={() => moveBy(idx, 1)}
                    aria-label="Move down"
                    className="w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 disabled:opacity-30 flex items-center justify-center text-ink"
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing({ id: cat.id, name: cat.name, icon: cat.icon })}
                    aria-label={t('edit')}
                    className="w-10 h-10 rounded-xl bg-bg hover:bg-lime/40 flex items-center justify-center text-ink"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => askDelete(cat)}
                    aria-label={t('delete')}
                    className="w-10 h-10 rounded-xl bg-bg hover:bg-danger/15 flex items-center justify-center text-muted hover:text-danger"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteDialog)}
        title={t('deleteCategoryTitle')}
        description={
          deleteDialog
            ? deleteDialog.productCount > 0
              ? t('deleteCategoryHasProducts', {
                  name: deleteDialog.cat.name,
                  count: deleteDialog.productCount,
                })
              : t('deleteCategoryDesc', { name: deleteDialog.cat.name })
            : ''
        }
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        isLoading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteDialog(null)}
      />
    </div>
  );
}
