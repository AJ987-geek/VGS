import React, { useState } from 'react';
import { Save, RotateCcw, MessageCircle, Check, Power } from 'lucide-react';
import Button from '../components/ui/Button';
import { useStoreSettings, DEFAULT_STORE_SETTINGS } from '../context/StoreSettingsContext';
import { useAdminLang } from './i18n';
import { normalizeWhatsAppNumber, buildWhatsAppUrl } from '../lib/whatsapp';
import { cn } from '../lib/utils';

const inputClass =
  'w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50 transition';

function Field({ label, hint, error, children }) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-heading font-bold text-ink">{label}</span>
      {children}
      {error ? (
        <span className="block text-[11px] font-medium text-danger">{error}</span>
      ) : hint ? (
        <span className="block text-[11px] text-muted">{hint}</span>
      ) : null}
    </label>
  );
}

export default function AdminSettingsPage() {
  const { settings, updateSettings, resetSettings } = useStoreSettings();
  const { t } = useAdminLang();
  const [form, setForm] = useState(settings);
  const [saved, setSaved] = useState(false);

  const set = (key) => (e) => {
    setSaved(false);
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  // Big immediate Store Open / Closed toggle
  const handleToggleStoreOpen = () => {
    const nextOpen = !settings.isOpen;
    updateSettings({ isOpen: nextOpen });
    setForm((f) => ({ ...f, isOpen: nextOpen }));
  };

  const waDigits = normalizeWhatsAppNumber(form.whatsappNumber);
  const errors = {
    whatsappNumber:
      waDigits.length < 11 || waDigits.length > 15
        ? 'Enter a valid number with country code, e.g. 91 97360 13704'
        : null,
    deliveryFee: Number(form.deliveryFee) < 0 || form.deliveryFee === '' ? 'Must be 0 or more' : null,
    freeDeliveryMin:
      Number(form.freeDeliveryMin) < 0 || form.freeDeliveryMin === '' ? 'Must be 0 or more' : null,
    storeName: !form.storeName?.trim() ? 'Required' : null,
  };
  const hasErrors = Object.values(errors).some(Boolean);

  const handleSave = (e) => {
    e.preventDefault();
    if (hasErrors) return;
    updateSettings({
      ...form,
      storeName: form.storeName.trim(),
      whatsappNumber: waDigits,
      deliveryFee: Number(form.deliveryFee),
      freeDeliveryMin: Number(form.freeDeliveryMin),
      isOpen: settings.isOpen,
    });
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const handleReset = () => {
    if (!window.confirm('Reset all store settings to defaults?')) return;
    resetSettings();
    setForm(DEFAULT_STORE_SETTINGS);
    setSaved(true);
  };

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <h1 className="text-xl font-heading font-black text-ink">{t('settingsTitle')}</h1>

      {/* BIG Store Open / Closed Toggle Card */}
      <section
        className={cn(
          'rounded-banner p-5 border-2 shadow-chunky transition-colors space-y-4',
          settings.isOpen
            ? 'bg-lime border-ink text-ink'
            : 'bg-ink border-danger text-white'
        )}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="space-y-1">
            <span
              className={cn(
                'inline-block text-[10px] font-heading font-black uppercase px-2.5 py-0.5 rounded-full',
                settings.isOpen ? 'bg-ink text-lime' : 'bg-danger text-white'
              )}
            >
              {t('storeStatus')}
            </span>
            <h2 className="text-2xl font-heading font-black leading-tight">
              {settings.isOpen ? t('storeOpen') : t('storeClosed')}
            </h2>
            <p
              className={cn(
                'text-xs leading-snug',
                settings.isOpen ? 'text-ink/80' : 'text-white/75'
              )}
            >
              {settings.isOpen ? t('storeOpenDesc') : t('storeClosedDesc')}
            </p>
          </div>

          <div
            className={cn(
              'w-12 h-12 rounded-2xl flex items-center justify-center shrink-0',
              settings.isOpen ? 'bg-ink text-lime' : 'bg-danger text-white'
            )}
          >
            <Power size={24} strokeWidth={2.8} />
          </div>
        </div>

        <button
          type="button"
          onClick={handleToggleStoreOpen}
          className={cn(
            'w-full h-14 rounded-2xl font-heading font-black text-sm flex items-center justify-center gap-2 active:scale-[0.98] transition tap-ripple',
            settings.isOpen
              ? 'bg-ink text-lime hover:bg-black'
              : 'bg-green text-ink hover:brightness-105'
          )}
        >
          <Power size={18} strokeWidth={2.8} />
          <span>{settings.isOpen ? t('tapToClose') : t('tapToOpen')}</span>
        </button>
      </section>

      {/* Store Settings Form */}
      <form onSubmit={handleSave} className="space-y-4">
        <section className="bg-card rounded-card border border-ink/5 shadow-soft p-4 space-y-4">
          <Field label={t('storeName')} error={errors.storeName}>
            <input value={form.storeName} onChange={set('storeName')} className={inputClass} />
          </Field>

          <Field
            label={t('whatsappNumber')}
            hint={`wa.me/${waDigits || '…'}`}
            error={errors.whatsappNumber}
          >
            <input
              type="tel"
              inputMode="tel"
              value={form.whatsappNumber}
              onChange={set('whatsappNumber')}
              placeholder="91 97360 13704"
              className={inputClass}
            />
          </Field>

          <Field label={t('phoneNumber')}>
            <input type="tel" value={form.phone} onChange={set('phone')} className={inputClass} />
          </Field>

          <Field label={t('address')}>
            <textarea
              rows={2}
              value={form.address}
              onChange={set('address')}
              className={cn(inputClass, 'h-auto py-3 resize-none')}
            />
          </Field>

          <Field label={t('openingHours')}>
            <input
              value={form.openingHours}
              onChange={set('openingHours')}
              className={inputClass}
            />
          </Field>

          <div className="grid grid-cols-2 gap-3">
            <Field label={t('deliveryFee')} error={errors.deliveryFee}>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={form.deliveryFee}
                onChange={set('deliveryFee')}
                className={inputClass}
              />
            </Field>
            <Field label={t('freeDeliveryMin')} error={errors.freeDeliveryMin}>
              <input
                type="number"
                min="0"
                inputMode="numeric"
                value={form.freeDeliveryMin}
                onChange={set('freeDeliveryMin')}
                className={inputClass}
              />
            </Field>
          </div>

          {!errors.whatsappNumber && (
            <a
              href={buildWhatsAppUrl(waDigits, 'Test message from Vikas General Store Admin')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 text-xs font-heading font-bold text-ink underline decoration-green decoration-2 underline-offset-4 min-h-[44px]"
            >
              <MessageCircle size={15} /> {t('testWhatsApp')}
            </a>
          )}
        </section>

        <div className="flex gap-3">
          <Button
            type="button"
            variant="ghost"
            leftIcon={RotateCcw}
            onClick={handleReset}
            className="border border-ink/15"
          >
            {t('resetDefaults')}
          </Button>
          <Button
            type="submit"
            variant={saved ? 'primary' : 'dark'}
            leftIcon={saved ? Check : Save}
            disabled={hasErrors}
            className="flex-1 !h-12"
          >
            {saved ? t('settingsSaved') : t('saveSettings')}
          </Button>
        </div>
      </form>
    </div>
  );
}
