import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Camera,
  Image as ImageIcon,
  Sparkles,
  Check,
  Plus,
  Loader2,
} from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import {
  fetchCategories,
  fetchProductById,
  searchItemLibrary,
  findDuplicateProductByName,
  createProduct,
  updateProduct,
  uploadToProductImages,
} from '../lib/api';
import { ALLOWED_UNITS, validateProductInput } from '../lib/validation';
import { processProductImage } from '../lib/imageUpload';
import { searchFallbackLibrary } from '../lib/defaultItemLibrary';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n';
import { cn, formatCurrency, formatPackUnit, calculateDiscount } from '../lib/utils';

const EMPTY_FORM = {
  name: '',
  category_id: '',
  price: '',
  mrp: '',
  pack_size: '1',
  unit: 'pack',
  in_stock: true,
  stock: '',
  description: '',
  image_url: '',
};

const inputClass =
  'w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/60 transition';

export default function ItemFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();
  const { t } = useI18n();

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);

  // Item library suggestions
  const [libQuery, setLibQuery] = useState('');
  const [libResults, setLibResults] = useState([]);
  const [libSearching, setLibSearching] = useState(false);
  const [showLibDrop, setShowLibDrop] = useState(false);

  // Photo upload
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  // Duplicate name confirmation
  const [dupDialog, setDupDialog] = useState(null); // { existingName, cleanPayload, addAnother }

  useEffect(() => {
    let active = true;
    fetchCategories()
      .then((cats) => {
        if (!active) return;
        setCategories(cats);
        if (!isEdit && cats.length > 0) {
          setForm((f) => (f.category_id ? f : { ...f, category_id: cats[0].id }));
        }
      })
      .catch(() => {
        if (active) showToast(t('actionFailed'), 'error');
      });

    if (isEdit) {
      fetchProductById(id)
        .then((prod) => {
          if (!active) return;
          if (!prod) {
            navigate('/products', { replace: true });
            return;
          }
          setForm({
            name: prod.name || '',
            category_id: prod.category_id || '',
            price: prod.price !== null && prod.price !== undefined ? String(prod.price) : '',
            mrp: prod.mrp !== null && prod.mrp !== undefined ? String(prod.mrp) : '',
            pack_size: prod.pack_size || '1',
            unit: ALLOWED_UNITS.includes(prod.unit) ? prod.unit : 'pack',
            in_stock: prod.in_stock !== false,
            stock: prod.stock !== null && prod.stock !== undefined ? String(prod.stock) : '',
            description: prod.description || '',
            image_url: prod.image_url || '',
          });
        })
        .catch(() => showToast(t('actionFailed'), 'error'))
        .finally(() => active && setLoading(false));
    }

    return () => {
      active = false;
    };
  }, [id, isEdit, navigate, showToast, t]);

  // Debounced item_library search (Supabase item_library + built-in fallback)
  useEffect(() => {
    const q = libQuery.trim();
    if (!q) {
      setLibResults([]);
      setLibSearching(false);
      return;
    }

    let cancelled = false;
    setLibSearching(true);
    const timer = setTimeout(async () => {
      try {
        const dbItems = await searchItemLibrary(q, 8).catch(() => []);
        if (cancelled) return;
        const fallbackItems = searchFallbackLibrary(q, 8);
        const seen = new Set(dbItems.map((i) => i.name.toLowerCase()));
        const merged = [
          ...dbItems,
          ...fallbackItems.filter((i) => !seen.has(i.name.toLowerCase())),
        ].slice(0, 8);
        setLibResults(merged);
      } finally {
        if (!cancelled) setLibSearching(false);
      }
    }, 250);

    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [libQuery]);

  const setField = (key) => (e) => {
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const handlePickLibraryItem = (item) => {
    const matchedCat = categories.find(
      (c) =>
        c.id === item.category ||
        c.name.toLowerCase() === String(item.category || '').toLowerCase()
    );
    setForm((f) => ({
      ...f,
      name: item.name || f.name,
      category_id: matchedCat ? matchedCat.id : f.category_id,
      unit: ALLOWED_UNITS.includes(item.unit) ? item.unit : f.unit,
      pack_size: item.pack_size || f.pack_size,
      image_url: item.image_url || f.image_url,
    }));
    setLibQuery(item.name || '');
    setShowLibDrop(false);
    setErrors({});
  };

  const handlePhotoSelect = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploadingPhoto(true);
    try {
      const processed = await processProductImage(file, 800);
      const publicUrl = await uploadToProductImages(processed, 'products');
      setForm((f) => ({ ...f, image_url: publicUrl }));
    } catch (err) {
      const msgKey =
        err?.message === 'invalidImageType' || err?.message === 'imageTooLarge'
          ? err.message
          : 'actionFailed';
      showToast(t(msgKey), 'error');
    } finally {
      setUploadingPhoto(false);
    }
  };

  const persistProduct = async (cleanPayload, addAnother) => {
    setSaving(true);
    try {
      if (isEdit) {
        await updateProduct(id, cleanPayload);
        showToast(t('itemSaved'));
        navigate('/products');
      } else {
        await createProduct(cleanPayload);
        showToast(t('itemSaved'));
        if (addAnother) {
          setForm({ ...EMPTY_FORM, category_id: form.category_id });
          setLibQuery('');
          setLibResults([]);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        } else {
          navigate('/products');
        }
      }
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = async (addAnother = false) => {
    const { valid, errors: vErrors, clean } = validateProductInput(form);
    if (!valid) {
      setErrors(vErrors);
      return;
    }

    // Warn before saving if an item with the same name already exists
    const dup = await findDuplicateProductByName(clean.name, isEdit ? id : null);
    if (dup) {
      setDupDialog({ existingName: dup.name, cleanPayload: clean, addAnother });
      return;
    }

    await persistProduct(clean, addAnother);
  };

  if (loading) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-ink" />
      </div>
    );
  }

  const previewDiscount = calculateDiscount(form.price, form.mrp);
  const previewPack = formatPackUnit(form.pack_size, form.unit);

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      {/* Header */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/products')}
          className="inline-flex items-center gap-1.5 min-h-tap px-2 -ml-2 rounded-xl text-xs font-heading font-bold text-ink hover:bg-card"
        >
          <ArrowLeft size={18} />
          <span>{t('back')}</span>
        </button>
        <h1 className="text-lg font-heading font-black">
          {isEdit ? t('editItemTitle') : t('addItemTitle')}
        </h1>
      </div>

      {/* 1. Search item_library at the top */}
      {!isEdit && (
        <section className="bg-lime/25 border-2 border-lime rounded-card p-4 space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Sparkles size={16} className="text-ink" />
            <span className="text-xs font-heading font-extrabold text-ink">
              {t('searchLibraryLabel')}
            </span>
          </div>

          <div className="flex items-center bg-card border-2 border-ink/20 focus-within:border-ink rounded-xl px-3 h-12">
            <Search size={18} className="text-muted mr-2 shrink-0" />
            <input
              type="text"
              value={libQuery}
              onFocus={() => setShowLibDrop(true)}
              onChange={(e) => {
                setLibQuery(e.target.value);
                setShowLibDrop(true);
              }}
              placeholder={t('searchLibraryPlaceholder')}
              className="flex-1 bg-transparent text-sm font-medium text-ink focus:outline-none"
            />
            {libSearching && <Loader2 size={16} className="animate-spin text-muted" />}
          </div>

          {showLibDrop && libQuery.trim().length > 0 && !libSearching && (
            <div className="bg-card rounded-2xl border border-ink/15 shadow-float overflow-hidden divide-y divide-ink/5">
              {libResults.length > 0 ? (
                libResults.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => handlePickLibraryItem(item)}
                    className="w-full p-2.5 flex items-center gap-3 hover:bg-lime/20 text-left transition"
                  >
                    <div className="w-11 h-11 rounded-lg bg-lime/20 overflow-hidden flex items-center justify-center shrink-0">
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <ImageIcon size={18} className="text-muted" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-heading font-bold text-ink truncate">{item.name}</p>
                      <p className="text-[11px] text-muted">
                        {formatPackUnit(item.pack_size, item.unit)}
                        {item.category ? ` · ${item.category}` : ''}
                      </p>
                    </div>
                    <span className="bg-lime text-ink text-[10px] font-heading font-extrabold px-2.5 py-1 rounded-lg shrink-0">
                      {t('libraryPick')}
                    </span>
                  </button>
                ))
              ) : (
                <p className="p-3 text-xs text-muted text-center">{t('noLibraryMatch')}</p>
              )}
            </div>
          )}

          <p className="text-[11px] text-ink/75">{t('searchLibraryHint')}</p>
        </section>
      )}

      {/* 2. Photo Upload */}
      <section className="bg-card rounded-card border border-ink/10 shadow-soft p-4 space-y-3">
        <span className="text-xs font-heading font-extrabold block">{t('photoSection')}</span>
        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl bg-lime/20 border-2 border-dashed border-ink/20 flex items-center justify-center overflow-hidden shrink-0">
            {uploadingPhoto ? (
              <Loader2 size={24} className="animate-spin text-ink" />
            ) : form.image_url ? (
              <img src={form.image_url} alt="Preview" className="w-full h-full object-cover" />
            ) : (
              <ImageIcon size={28} className="text-muted" />
            )}
          </div>

          <div className="flex-1 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <Button
                variant="dark"
                leftIcon={Camera}
                disabled={uploadingPhoto}
                onClick={() => cameraRef.current?.click()}
              >
                {t('cameraBtn')}
              </Button>
              <Button
                variant="ghost"
                leftIcon={ImageIcon}
                disabled={uploadingPhoto}
                onClick={() => galleryRef.current?.click()}
                className="bg-lime/40 border-ink/20"
              >
                {t('galleryBtn')}
              </Button>
            </div>
            <p className="text-[11px] text-muted">
              {uploadingPhoto ? t('uploadingPhoto') : t('photoHint')}
            </p>
          </div>
        </div>

        {/* Direct Image URL input */}
        <label className="block space-y-1.5 pt-2 border-t border-ink/5">
          <span className="text-xs font-heading font-bold text-ink">{t('imageUrlLabel')}</span>
          <input
            type="url"
            value={form.image_url}
            onChange={setField('image_url')}
            placeholder={t('imageUrlPlaceholder')}
            className={cn(inputClass, errors.image_url && 'border-danger')}
          />
          {errors.image_url && (
            <span className="text-[11px] font-bold text-danger">{t(errors.image_url)}</span>
          )}
        </label>

        <input
          ref={cameraRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          onChange={handlePhotoSelect}
          className="hidden"
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handlePhotoSelect}
          className="hidden"
        />
      </section>

      {/* 3. Main Fields */}
      <section className="bg-card rounded-card border border-ink/10 shadow-soft p-4 space-y-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('itemName')} *</span>
          <input
            type="text"
            value={form.name}
            onChange={setField('name')}
            placeholder={t('itemNamePlaceholder')}
            className={cn(inputClass, errors.name && 'border-danger')}
          />
          {errors.name && <span className="text-[11px] font-bold text-danger">{t(errors.name)}</span>}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('categoryLabel')} *</span>
          <select
            value={form.category_id}
            onChange={setField('category_id')}
            className={cn(inputClass, errors.category_id && 'border-danger')}
          >
            <option value="">{t('selectCategory')}</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
          {categories.length === 0 && (
            <button
              type="button"
              onClick={() => navigate('/categories')}
              className="text-xs font-heading font-bold text-ink underline decoration-green decoration-2 underline-offset-4 pt-1 block"
            >
              + {t('addCategory')}
            </button>
          )}
          {errors.category_id && (
            <span className="text-[11px] font-bold text-danger">{t(errors.category_id)}</span>
          )}
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold">{t('priceLabel')} *</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.price}
              onChange={setField('price')}
              placeholder="50"
              className={cn(inputClass, errors.price && 'border-danger')}
            />
            {errors.price && (
              <span className="text-[11px] font-bold text-danger">{t(errors.price)}</span>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold">{t('mrpLabel')}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              step="0.01"
              value={form.mrp}
              onChange={setField('mrp')}
              placeholder="60"
              className={cn(inputClass, errors.mrp && 'border-danger')}
            />
            {errors.mrp && <span className="text-[11px] font-bold text-danger">{t(errors.mrp)}</span>}
          </label>
        </div>

        {/* Pack size + Unit chips */}
        <div className="grid grid-cols-3 gap-3 items-end">
          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold">{t('packSizeLabel')}</span>
            <input
              type="text"
              value={form.pack_size}
              onChange={setField('pack_size')}
              placeholder={t('packSizePlaceholder')}
              className={inputClass}
            />
          </label>
          <div className="col-span-2 space-y-1.5">
            <span className="text-xs font-heading font-bold block">{t('unitLabel')}</span>
            <div className="grid grid-cols-3 gap-1.5">
              {ALLOWED_UNITS.map((u) => (
                <button
                  key={u}
                  type="button"
                  onClick={() => setForm((f) => ({ ...f, unit: u }))}
                  className={cn(
                    'min-h-[40px] rounded-xl font-heading font-extrabold text-xs border transition',
                    form.unit === u
                      ? 'bg-ink text-lime border-ink'
                      : 'bg-bg text-ink border-ink/15 hover:border-ink/40'
                  )}
                >
                  {u}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Stock */}
        <div className="space-y-2">
          <span className="text-xs font-heading font-bold block">{t('stockSection')}</span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, in_stock: true }))}
              className={cn(
                'h-12 rounded-xl border-2 font-heading font-extrabold text-xs transition',
                form.in_stock
                  ? 'bg-green text-ink border-ink'
                  : 'bg-bg text-muted border-ink/10'
              )}
            >
              {t('stockYes')}
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, in_stock: false }))}
              className={cn(
                'h-12 rounded-xl border-2 font-heading font-extrabold text-xs transition',
                !form.in_stock
                  ? 'bg-danger text-card border-danger'
                  : 'bg-bg text-muted border-ink/10'
              )}
            >
              {t('stockNo')}
            </button>
          </div>

          <label className="block space-y-1 pt-1">
            <span className="text-[11px] font-medium text-muted">{t('stockQtyLabel')}</span>
            <input
              type="number"
              inputMode="numeric"
              min="0"
              value={form.stock}
              onChange={setField('stock')}
              placeholder={t('stockQtyPlaceholder')}
              className={cn(inputClass, errors.stock && 'border-danger')}
            />
          </label>
        </div>

        {/* Description */}
        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('descriptionLabel')}</span>
          <textarea
            rows={2}
            value={form.description}
            onChange={setField('description')}
            placeholder={t('descriptionPlaceholder')}
            className={cn(inputClass, 'h-auto py-3 resize-none')}
          />
        </label>
      </section>

      {/* 4. Live Customer Card Preview */}
      <section className="bg-card rounded-card border border-ink/10 shadow-soft p-4 space-y-3">
        <span className="text-xs font-heading font-extrabold text-muted uppercase tracking-wider block">
          {t('livePreview')}
        </span>
        <div className="flex justify-center">
          <div
            className={cn(
              'w-44 bg-card rounded-card p-3 border border-ink/10 shadow-soft flex flex-col',
              !form.in_stock && 'opacity-70'
            )}
          >
            <div className="relative w-full aspect-square rounded-xl bg-lime/20 overflow-hidden flex items-center justify-center mb-2">
              {previewDiscount > 0 && (
                <span className="absolute top-1.5 left-1.5 bg-lime text-ink text-[10px] font-heading font-extrabold px-1.5 py-0.5 rounded-md border border-ink/10">
                  {previewDiscount}% OFF
                </span>
              )}
              {form.image_url ? (
                <img
                  src={form.image_url}
                  alt={form.name || 'Item'}
                  className={cn('w-full h-full object-cover', !form.in_stock && 'grayscale')}
                />
              ) : (
                <ImageIcon size={28} className="text-muted" />
              )}
            </div>
            <p className="text-[10px] font-medium text-muted uppercase">{previewPack || '1 pack'}</p>
            <h4 className="text-xs font-heading font-bold text-ink line-clamp-2 min-h-[2.4em] mt-0.5">
              {form.name.trim() || t('itemNamePlaceholder')}
            </h4>
            <div className="flex items-center justify-between pt-2 mt-auto">
              <div>
                <p className="text-sm font-heading font-black text-ink">
                  {formatCurrency(form.price || 0)}
                </p>
                {Number(form.mrp) > Number(form.price) && (
                  <p className="text-[10px] text-muted line-through">
                    {formatCurrency(form.mrp)}
                  </p>
                )}
              </div>
              <span
                className={cn(
                  'px-2.5 py-1 rounded-lg text-[10px] font-heading font-black',
                  form.in_stock ? 'bg-green text-ink' : 'bg-bg text-muted border border-ink/15'
                )}
              >
                {form.in_stock ? 'ADD +' : 'Notify'}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 5. Save Buttons */}
      <div className="space-y-2.5 pb-4">
        <Button
          variant="primary"
          size="lg"
          leftIcon={Check}
          isLoading={saving}
          disabled={uploadingPhoto}
          onClick={() => handleSubmit(false)}
          className="w-full"
        >
          {t('saveBtn')}
        </Button>

        {!isEdit && (
          <Button
            variant="dark"
            size="lg"
            leftIcon={Plus}
            isLoading={saving}
            disabled={uploadingPhoto}
            onClick={() => handleSubmit(true)}
            className="w-full"
          >
            {t('saveAndAnotherBtn')}
          </Button>
        )}
      </div>

      {/* Duplicate Name Warning */}
      <ConfirmDialog
        open={Boolean(dupDialog)}
        title={t('duplicateTitle')}
        description={dupDialog ? t('duplicateDesc', { name: dupDialog.existingName }) : ''}
        confirmLabel={t('saveAnyway')}
        cancelLabel={t('cancel')}
        destructive={false}
        isLoading={saving}
        onConfirm={async () => {
          const pending = dupDialog;
          setDupDialog(null);
          await persistProduct(pending.cleanPayload, pending.addAnother);
        }}
        onCancel={() => setDupDialog(null)}
      />
    </div>
  );
}
