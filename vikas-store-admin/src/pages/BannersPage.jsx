import React, { useEffect, useRef, useState } from 'react';
import {
  Upload,
  Trash2,
  ArrowUp,
  ArrowDown,
  Image as ImageIcon,
  Loader2,
} from 'lucide-react';
import Button from '../components/ui/Button';
import ConfirmDialog from '../components/ui/ConfirmDialog';
import EmptyState from '../components/ui/EmptyState';
import SkeletonRow from '../components/ui/SkeletonRow';
import {
  fetchBanners,
  createBanner,
  updateBanner,
  deleteBanner,
  reorderBanners,
  uploadToProductImages,
} from '../lib/api';
import { processBannerImage } from '../lib/imageUpload';
import { useToast } from '../context/ToastContext';
import { useI18n } from '../i18n';
import { cn } from '../lib/utils';

export default function BannersPage() {
  const { showToast } = useToast();
  const { t } = useI18n();

  const fileRef = useRef(null);
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetchBanners()
      .then(setBanners)
      .catch(() => showToast(t('actionFailed'), 'error'))
      .finally(() => setLoading(false));
  }, [showToast, t]);

  const handleUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;

    setUploading(true);
    try {
      const processed = await processBannerImage(file, 1200);
      const imageUrl = await uploadToProductImages(processed, 'banners');
      const created = await createBanner({
        image_url: imageUrl,
        active: true,
        sort_order: banners.length,
      });
      setBanners((prev) => [...prev, created]);
      showToast(t('bannerAdded'));
    } catch (err) {
      const key =
        err?.message === 'invalidImageType' || err?.message === 'imageTooLarge'
          ? err.message
          : 'actionFailed';
      showToast(t(key), 'error');
    } finally {
      setUploading(false);
    }
  };

  const handleToggle = async (banner) => {
    const next = !banner.active;
    setBanners((prev) => prev.map((b) => (b.id === banner.id ? { ...b, active: next } : b)));
    try {
      await updateBanner(banner.id, { active: next });
      showToast(t('bannerUpdated'), 'success', 1800);
    } catch {
      setBanners((prev) => prev.map((b) => (b.id === banner.id ? { ...b, active: !next } : b)));
      showToast(t('actionFailed'), 'error');
    }
  };

  const moveBy = async (idx, delta) => {
    const target = idx + delta;
    if (target < 0 || target >= banners.length) return;
    const prev = banners;
    const next = [...banners];
    [next[idx], next[target]] = [next[target], next[idx]];
    setBanners(next);
    try {
      await reorderBanners(next);
      showToast(t('orderSaved'), 'success', 1800);
    } catch {
      setBanners(prev);
      showToast(t('actionFailed'), 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await deleteBanner(deleteTarget.id);
      setBanners((prev) => prev.filter((b) => b.id !== deleteTarget.id));
      showToast(t('bannerDeleted'));
      setDeleteTarget(null);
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
          <h1 className="text-xl font-heading font-black">{t('bannersTitle')}</h1>
          <p className="text-xs text-muted">{t('bannersSubtitle')}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="primary"
            leftIcon={uploading ? Loader2 : Upload}
            isLoading={uploading}
            onClick={() => fileRef.current?.click()}
          >
            {t('uploadBanner')}
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleUpload}
          className="hidden"
        />
      </div>

      <p className="text-[11px] text-muted">{t('bannerHint')}</p>

      {loading ? (
        <div className="space-y-3">
          <SkeletonRow />
          <SkeletonRow />
        </div>
      ) : banners.length === 0 ? (
        <EmptyState
          icon={ImageIcon}
          title={t('noBannersTitle')}
          description={t('noBannersDesc')}
          action={
            <Button variant="primary" leftIcon={Upload} onClick={() => fileRef.current?.click()}>
              {t('uploadBanner')}
            </Button>
          }
        />
      ) : (
        <div className="space-y-3">
          {banners.map((banner, idx) => (
            <div
              key={banner.id}
              className={cn(
                'bg-card rounded-card border border-ink/10 shadow-soft overflow-hidden transition',
                !banner.active && 'opacity-65'
              )}
            >
              <div className="aspect-[2.2/1] w-full bg-bg overflow-hidden">
                <img
                  src={banner.image_url}
                  alt={`Offer banner ${idx + 1}`}
                  loading="lazy"
                  className="w-full h-full object-cover"
                />
              </div>

              <div className="p-3 flex items-center justify-between gap-2">
                {/* Active Toggle */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={Boolean(banner.active)}
                  onClick={() => handleToggle(banner)}
                  className="inline-flex items-center gap-2.5 min-h-tap"
                >
                  <span
                    className={cn(
                      'w-12 h-7 rounded-full p-0.5 flex items-center transition-colors',
                      banner.active ? 'bg-green justify-end' : 'bg-muted/40 justify-start'
                    )}
                  >
                    <span className="w-6 h-6 rounded-full bg-card shadow-xs" />
                  </span>
                  <span className="text-xs font-heading font-extrabold text-ink">
                    {banner.active ? t('bannerActive') : t('bannerInactive')}
                  </span>
                </button>

                {/* Reorder + Delete */}
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveBy(idx, -1)}
                    aria-label="Move up"
                    className="w-11 h-11 rounded-xl bg-bg hover:bg-lime/40 disabled:opacity-30 flex items-center justify-center text-ink"
                  >
                    <ArrowUp size={16} />
                  </button>
                  <button
                    type="button"
                    disabled={idx === banners.length - 1}
                    onClick={() => moveBy(idx, 1)}
                    aria-label="Move down"
                    className="w-11 h-11 rounded-xl bg-bg hover:bg-lime/40 disabled:opacity-30 flex items-center justify-center text-ink"
                  >
                    <ArrowDown size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(banner)}
                    aria-label={t('delete')}
                    className="w-11 h-11 rounded-xl bg-bg hover:bg-danger/15 flex items-center justify-center text-muted hover:text-danger"
                  >
                    <Trash2 size={18} />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title={t('deleteBannerTitle')}
        description={t('deleteBannerDesc')}
        confirmLabel={t('delete')}
        cancelLabel={t('cancel')}
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
