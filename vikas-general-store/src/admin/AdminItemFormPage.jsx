import React, { useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  ArrowLeft,
  Search,
  Camera,
  Image as ImageIcon,
  Check,
  Sparkles,
  Plus,
} from 'lucide-react';
import Button from '../components/ui/Button';
import { useCatalog } from '../context/CatalogContext';
import { useAdminLang } from './i18n';
import { searchItemLibrary, splitUnit } from './itemLibrary';
import { compressSquareImage } from './imageUtils';
import { cn } from '../lib/utils';

const UNITS = ['kg', 'g', 'L', 'ml', 'pcs', 'pack'];
const FALLBACK_IMG =
  'https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=400&q=80';

const inputClass =
  'w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50 transition';

function buildInitialState(existing, defaultCategory) {
  if (!existing) {
    return {
      name: '',
      category: defaultCategory || 'dairy-bread-eggs',
      price: '',
      mrp: '',
      packSize: '1',
      unit: 'pack',
      inStock: true,
      stockQty: '20',
      description: '',
      image: '',
    };
  }
  const { packSize, unit } = splitUnit(existing.unit);
  return {
    name: existing.name || '',
    category: existing.category || defaultCategory || 'dairy-bread-eggs',
    price: String(existing.price ?? ''),
    mrp: existing.mrp && existing.mrp > existing.price ? String(existing.mrp) : '',
    packSize,
    unit,
    inStock: (Number(existing.stock) || 0) > 0,
    stockQty: String(existing.stock ?? 20),
    description: existing.description || '',
    image: existing.image || '',
  };
}

export default function AdminItemFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { products, categories, addProduct, updateProduct } = useCatalog();
  const { t } = useAdminLang();

  const existing = useMemo(
    () => (isEdit ? products.find((p) => p.id === id) : null),
    [isEdit, products, id]
  );

  const defaultCat = categories[0]?.id || 'dairy-bread-eggs';
  const [form, setForm] = useState(() => buildInitialState(existing, defaultCat));
  const [libraryQuery, setLibraryQuery] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [photoBusy, setPhotoBusy] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const cameraRef = useRef(null);
  const galleryRef = useRef(null);

  const suggestions = useMemo(() => searchItemLibrary(libraryQuery, 6), [libraryQuery]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handlePickSuggestion = (item) => {
    setForm((f) => ({
      ...f,
      name: item.name,
      category: categories.some((c) => c.id === item.category) ? item.category : defaultCat,
      packSize: item.packSize || '1',
      unit: UNITS.includes(item.unit) ? item.unit : 'pack',
      price: item.price ? String(item.price) : f.price,
      mrp: item.mrp ? String(item.mrp) : '',
      description: item.description || '',
      image: item.image || f.image,
    }));
    setLibraryQuery(item.name);
    setShowSuggestions(false);
  };

  const handlePhotoFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setPhotoBusy(true);
    try {
      const squareDataUrl = await compressSquareImage(file, 480, 0.78);
      setForm((f) => ({ ...f, image: squareDataUrl }));
    } catch {
      setError('Could not process photo. Please try another image.');
    } finally {
      setPhotoBusy(false);
      e.target.value = '';
    }
  };

  const submitForm = (addAnother = false) => {
    setError('');
    if (!form.name.trim()) {
      setError(t('requiredName'));
      return;
    }
    const priceNum = Number(form.price);
    if (!priceNum || Number.isNaN(priceNum) || priceNum <= 0) {
      setError(t('requiredPrice'));
      return;
    }

    const mrpNum = Number(form.mrp);
    const finalMrp = mrpNum > priceNum ? mrpNum : priceNum;
    const sizeText = String(form.packSize || '1').trim();
    const formattedUnit = `${sizeText} ${form.unit}`.trim();
    const stockNum = form.inStock ? Math.max(1, Number(form.stockQty) || 20) : 0;

    const payload = {
      name: form.name.trim(),
      category: form.category,
      price: priceNum,
      mrp: finalMrp,
      unit: formattedUnit,
      stock: stockNum,
      description: form.description.trim(),
      image: form.image || FALLBACK_IMG,
      images: [form.image || FALLBACK_IMG],
    };

    if (isEdit && existing) {
      updateProduct(existing.id, payload);
      navigate('/admin');
      return;
    }

    addProduct(payload);

    if (addAnother) {
      setForm(buildInitialState(null, form.category));
      setLibraryQuery('');
      setToast(t('savedToast'));
      window.scrollTo({ top: 0, behavior: 'smooth' });
      setTimeout(() => setToast(''), 3000);
    } else {
      navigate('/admin');
    }
  };

  return (
    <div className="max-w-xl mx-auto space-y-4 pb-6">
      {/* Back + Title */}
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => navigate('/admin')}
          className="flex items-center gap-1.5 min-h-[44px] px-2 -ml-2 rounded-xl text-xs font-heading font-bold text-ink hover:bg-card transition"
        >
          <ArrowLeft size={18} />
          <span>{t('back')}</span>
        </button>
        <h1 className="text-lg font-heading font-black text-ink">
          {isEdit ? t('editItem') : t('addNewItem')}
        </h1>
      </div>

      {/* Saved Toast */}
      {toast && (
        <div className="bg-ink text-lime px-4 py-3 rounded-2xl text-xs font-heading font-black flex items-center gap-2 shadow-soft">
          <Check size={16} strokeWidth={3} />
          <span>{toast}</span>
        </div>
      )}

      {/* 1. Smart Item Library Search (shown prominently for quick add) */}
      {!isEdit && (
        <section className="bg-lime/25 border-2 border-lime rounded-card p-4 space-y-2.5">
          <div className="flex items-center gap-1.5">
            <Sparkles size={16} className="text-ink" />
            <span className="text-xs font-heading font-black text-ink">
              {t('searchLibraryLabel')}
            </span>
          </div>

          <div className="relative">
            <div className="flex items-center bg-card border-2 border-ink/20 focus-within:border-ink rounded-xl px-3 h-12">
              <Search size={18} className="text-muted mr-2 shrink-0" />
              <input
                type="text"
                value={libraryQuery}
                onFocus={() => setShowSuggestions(true)}
                onChange={(e) => {
                  setLibraryQuery(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={t('searchLibraryPlaceholder')}
                className="flex-1 bg-transparent text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none"
              />
            </div>

            {showSuggestions && libraryQuery.trim().length > 0 && (
              <div className="mt-2 bg-card rounded-2xl border border-ink/15 shadow-float overflow-hidden divide-y divide-ink/5">
                {suggestions.length > 0 ? (
                  suggestions.map((item) => (
                    <button
                      key={item.name}
                      type="button"
                      onClick={() => handlePickSuggestion(item)}
                      className="w-full p-2.5 flex items-center gap-3 hover:bg-lime/20 text-left transition tap-ripple"
                    >
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-11 h-11 rounded-lg object-contain bg-lime/15 p-1 shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-heading font-bold text-ink truncate">
                          {item.name}
                        </p>
                        <p className="text-[11px] text-muted">
                          {item.packSize} {item.unit} · ₹{item.price}
                        </p>
                      </div>
                      <span className="bg-lime text-ink text-[10px] font-heading font-black px-2 py-1 rounded-lg shrink-0">
                        {t('libraryMatchBadge')}
                      </span>
                    </button>
                  ))
                ) : (
                  <div className="p-3 text-xs text-muted text-center">
                    {t('noMatchUpload')}
                  </div>
                )}
              </div>
            )}
          </div>

          <p className="text-[11px] text-ink/75">{t('libraryHint')}</p>
        </section>
      )}

      {/* 2. Photo Upload (Camera / Gallery -> auto square crop & compress) */}
      <section className="bg-card rounded-card border border-ink/5 shadow-soft p-4 space-y-3">
        <span className="text-xs font-heading font-black text-ink block">{t('itemPhoto')}</span>

        <div className="flex items-center gap-4">
          <div className="w-24 h-24 rounded-2xl bg-lime/20 border-2 border-dashed border-ink/20 flex items-center justify-center overflow-hidden shrink-0">
            {photoBusy ? (
              <span className="text-[11px] font-heading font-bold text-ink">...</span>
            ) : form.image ? (
              <img
                src={form.image}
                alt="Preview"
                className="w-full h-full object-cover"
              />
            ) : (
              <ImageIcon size={28} className="text-muted" />
            )}
          </div>

          <div className="flex-1 space-y-2">
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => cameraRef.current?.click()}
                className="h-12 rounded-xl bg-ink text-lime font-heading font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition tap-ripple"
              >
                <Camera size={16} />
                <span>{t('takePhoto')}</span>
              </button>

              <button
                type="button"
                onClick={() => galleryRef.current?.click()}
                className="h-12 rounded-xl bg-lime text-ink font-heading font-black text-xs flex items-center justify-center gap-1.5 border border-ink/15 active:scale-95 transition tap-ripple"
              >
                <ImageIcon size={16} />
                <span>{t('chooseGallery')}</span>
              </button>
            </div>
            <p className="text-[11px] text-muted">{t('photoAutoNote')}</p>
          </div>
        </div>

        {/* Hidden file inputs */}
        <input
          ref={cameraRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={handlePhotoFile}
          className="hidden"
        />
        <input
          ref={galleryRef}
          type="file"
          accept="image/*"
          onChange={handlePhotoFile}
          className="hidden"
        />
      </section>

      {/* 3. Item Details Form */}
      <section className="bg-card rounded-card border border-ink/5 shadow-soft p-4 space-y-4">
        {/* Name */}
        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold text-ink">{t('itemName')} *</span>
          <input
            type="text"
            value={form.name}
            onChange={set('name')}
            placeholder={t('itemNamePlaceholder')}
            className={inputClass}
          />
        </label>

        {/* Category */}
        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold text-ink">{t('category')}</span>
          <select
            value={form.category}
            onChange={set('category')}
            className={inputClass}
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </label>

        {/* Price & MRP */}
        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold text-ink">{t('price')} *</span>
            <input
              type="number"
              inputMode="decimal"
              min="1"
              value={form.price}
              onChange={set('price')}
              placeholder="e.g. 50"
              className={inputClass}
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold text-ink">{t('mrp')}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={form.mrp}
              onChange={set('mrp')}
              placeholder="e.g. 60"
              className={inputClass}
            />
          </label>
        </div>

        {/* Pack Size & Unit Chips */}
        <div className="space-y-2">
          <div className="grid grid-cols-3 gap-3 items-end">
            <label className="block space-y-1.5">
              <span className="text-xs font-heading font-bold text-ink">{t('packSize')}</span>
              <input
                type="text"
                inputMode="decimal"
                value={form.packSize}
                onChange={set('packSize')}
                placeholder={t('packSizePlaceholder')}
                className={inputClass}
              />
            </label>
            <div className="col-span-2 space-y-1.5">
              <span className="text-xs font-heading font-bold text-ink block">{t('unit')}</span>
              <div className="grid grid-cols-3 gap-1.5">
                {UNITS.map((u) => {
                  const active = form.unit === u;
                  return (
                    <button
                      key={u}
                      type="button"
                      onClick={() => setForm((f) => ({ ...f, unit: u }))}
                      className={cn(
                        'h-10 rounded-xl font-heading font-black text-xs border transition tap-ripple',
                        active
                          ? 'bg-ink text-lime border-ink'
                          : 'bg-bg text-ink border-ink/15 hover:border-ink/40'
                      )}
                    >
                      {u}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Stock Available (Yes / No + optional quantity) */}
        <div className="space-y-2 pt-1">
          <span className="text-xs font-heading font-bold text-ink block">
            {t('stockAvailable')}
          </span>
          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, inStock: true }))}
              className={cn(
                'h-12 rounded-xl border-2 font-heading font-black text-xs transition tap-ripple',
                form.inStock
                  ? 'bg-green text-ink border-ink shadow-xs'
                  : 'bg-bg text-muted border-ink/10'
              )}
            >
              {t('stockYes')}
            </button>
            <button
              type="button"
              onClick={() => setForm((f) => ({ ...f, inStock: false }))}
              className={cn(
                'h-12 rounded-xl border-2 font-heading font-black text-xs transition tap-ripple',
                !form.inStock
                  ? 'bg-danger text-white border-danger shadow-xs'
                  : 'bg-bg text-muted border-ink/10'
              )}
            >
              {t('stockNo')}
            </button>
          </div>

          {form.inStock && (
            <label className="block space-y-1 pt-1">
              <span className="text-[11px] font-medium text-muted">{t('stockQty')}</span>
              <input
                type="number"
                inputMode="numeric"
                min="1"
                value={form.stockQty}
                onChange={set('stockQty')}
                className={inputClass}
              />
            </label>
          )}
        </div>

        {/* Description (Optional) */}
        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold text-ink">{t('description')}</span>
          <textarea
            rows={2}
            value={form.description}
            onChange={set('description')}
            placeholder={t('descriptionPlaceholder')}
            className={cn(inputClass, 'h-auto py-3 resize-none')}
          />
        </label>
      </section>

      {error && (
        <div className="bg-danger/10 border border-danger/30 text-danger text-xs font-bold px-4 py-3 rounded-xl">
          {error}
        </div>
      )}

      {/* Action Buttons */}
      <div className="space-y-2.5">
        <Button
          type="button"
          variant="primary"
          size="lg"
          leftIcon={Check}
          onClick={() => submitForm(false)}
          className="w-full !h-14 !text-base shadow-chunky border-2 border-ink"
        >
          {t('save')}
        </Button>

        {!isEdit && (
          <Button
            type="button"
            variant="dark"
            size="lg"
            leftIcon={Plus}
            onClick={() => submitForm(true)}
            className="w-full !h-12 !text-sm"
          >
            {t('saveAndAddAnother')}
          </Button>
        )}
      </div>
    </div>
  );
}
