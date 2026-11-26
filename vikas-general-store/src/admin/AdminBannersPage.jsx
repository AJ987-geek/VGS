import React, { useRef, useState } from 'react';
import { Plus, Upload, Trash2, X, Check, Image as ImageIcon } from 'lucide-react';
import Button from '../components/ui/Button';
import { useCatalog } from '../context/CatalogContext';
import { useAdminLang } from './i18n';
import { compressBannerImage } from './imageUtils';
import { cn } from '../lib/utils';

export default function AdminBannersPage() {
  const { banners, addBanner, toggleBanner, deleteBanner } = useCatalog();
  const { t } = useAdminLang();

  const [showForm, setShowForm] = useState(false);
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [image, setImage] = useState('');
  const [busy, setBusy] = useState(false);
  const fileRef = useRef(null);

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const dataUrl = await compressBannerImage(file);
      setImage(dataUrl);
    } catch {
      /* ignore */
    } finally {
      setBusy(false);
      e.target.value = '';
    }
  };

  const handleCreate = (e) => {
    e.preventDefault();
    if (!image && !title.trim()) return;
    addBanner({
      title: title.trim() || 'Special Store Offer',
      subtitle: subtitle.trim(),
      image: image || null,
    });
    setTitle('');
    setSubtitle('');
    setImage('');
    setShowForm(false);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-heading font-black text-ink">{t('bannersTitle')}</h1>
          <p className="text-xs text-muted">{t('bannersSub')}</p>
        </div>

        <Button
          variant="primary"
          size="lg"
          leftIcon={Plus}
          onClick={() => setShowForm(true)}
          className="!h-12 !px-4 shadow-chunky border-2 border-ink !text-sm"
        >
          {t('addBanner')}
        </Button>
      </div>

      {/* Create Banner Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-card rounded-card border-2 border-ink shadow-chunky p-4 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-heading font-black text-ink">{t('addBanner')}</h2>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="w-9 h-9 rounded-xl bg-bg flex items-center justify-center text-muted hover:text-ink"
            >
              <X size={18} />
            </button>
          </div>

          {/* Image Upload Box */}
          <div
            onClick={() => fileRef.current?.click()}
            className="w-full h-36 rounded-banner bg-lime/20 border-2 border-dashed border-ink/25 flex flex-col items-center justify-center gap-2 cursor-pointer overflow-hidden relative hover:bg-lime/30 transition"
          >
            {image ? (
              <img src={image} alt="Banner preview" className="w-full h-full object-cover" />
            ) : (
              <>
                <div className="w-11 h-11 rounded-2xl bg-ink text-lime flex items-center justify-center">
                  <Upload size={20} />
                </div>
                <span className="text-xs font-heading font-black text-ink">
                  {busy ? '...' : t('uploadBannerPhoto')}
                </span>
              </>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            onChange={handleFile}
            className="hidden"
          />

          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold text-ink">{t('bannerTitle')}</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder={t('bannerTitlePlaceholder')}
              className="w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50"
            />
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold text-ink">{t('bannerSubtitle')}</span>
            <input
              type="text"
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder={t('bannerSubtitlePlaceholder')}
              className="w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50"
            />
          </label>

          <div className="flex gap-2">
            <Button
              type="button"
              variant="ghost"
              onClick={() => setShowForm(false)}
              className="border border-ink/15"
            >
              {t('cancel')}
            </Button>
            <Button
              type="submit"
              variant="primary"
              leftIcon={Check}
              disabled={!image && !title.trim()}
              className="flex-1"
            >
              {t('createBanner')}
            </Button>
          </div>
        </form>
      )}

      {/* Banners List */}
      <div className="space-y-3">
        {banners.map((banner) => (
          <div
            key={banner.id}
            className={cn(
              'bg-card rounded-card border border-ink/5 shadow-soft overflow-hidden transition',
              !banner.active && 'opacity-65'
            )}
          >
            {/* Preview Strip */}
            {banner.image ? (
              <div className="relative h-36 w-full bg-ink">
                <img
                  src={banner.image}
                  alt={banner.title}
                  className="w-full h-full object-cover"
                />
                {banner.title && (
                  <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 to-transparent p-3 text-white">
                    <p className="text-sm font-heading font-black">{banner.title}</p>
                    {banner.subtitle && (
                      <p className="text-[11px] text-white/80 line-clamp-1">{banner.subtitle}</p>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <div className={cn('p-4', banner.bgColor || 'bg-lime')}>
                <span className="inline-block bg-ink text-lime text-[10px] font-heading font-black px-2 py-0.5 rounded-full uppercase mb-1.5">
                  {banner.badge || 'OFFER'}
                </span>
                <h3 className="text-base font-heading font-black text-ink leading-snug">
                  {banner.title}
                </h3>
                {banner.subtitle && (
                  <p className="text-xs text-ink/80 mt-0.5 line-clamp-1">{banner.subtitle}</p>
                )}
              </div>
            )}

            {/* Controls Bar */}
            <div className="p-3 flex items-center justify-between gap-3 bg-card">
              <button
                type="button"
                role="switch"
                aria-checked={banner.active}
                onClick={() => toggleBanner(banner.id)}
                className="flex items-center gap-2.5 min-h-[44px] tap-ripple"
              >
                <span
                  className={cn(
                    'w-12 h-7 rounded-full p-0.5 flex items-center transition-colors',
                    banner.active ? 'bg-green justify-end' : 'bg-muted/40 justify-start'
                  )}
                >
                  <span className="w-6 h-6 rounded-full bg-card shadow-xs" />
                </span>
                <span className="text-xs font-heading font-black text-ink">
                  {banner.active ? t('bannerActive') : t('bannerHidden')}
                </span>
              </button>

              <button
                type="button"
                onClick={() => {
                  if (window.confirm(`${t('delete')} "${banner.title || 'Banner'}"?`)) {
                    deleteBanner(banner.id);
                  }
                }}
                className="w-11 h-11 rounded-xl bg-bg hover:bg-danger/15 text-muted hover:text-danger flex items-center justify-center transition tap-ripple"
                aria-label={t('delete')}
              >
                <Trash2 size={18} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
