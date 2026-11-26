import React, { useEffect, useState } from 'react';
import { Save, Loader2 } from 'lucide-react';
import Button from '../components/ui/Button';
import { useStoreStatus } from '../context/StoreStatusContext';
import { useToast } from '../context/ToastContext';
import { validateSettingsInput } from '../lib/validation';
import { useI18n } from '../i18n';
import { cn } from '../lib/utils';

const inputClass =
  'w-full h-12 bg-bg border border-ink/15 rounded-xl px-3.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/60 transition';

export default function SettingsPage() {
  const { settings, loading, saveSettings } = useStoreStatus();
  const { showToast } = useToast();
  const { t } = useI18n();

  const [form, setForm] = useState({
    store_name: '',
    whatsapp_number: '',
    phone: '',
    address: '',
    opening_hours: '',
    delivery_fee: '0',
    free_delivery_min: '0',
  });
  const [errors, setErrors] = useState({});
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!settings) return;
    setForm({
      store_name: settings.store_name || '',
      whatsapp_number: settings.whatsapp_number || '',
      phone: settings.phone || '',
      address: settings.address || '',
      opening_hours: settings.opening_hours || '',
      delivery_fee: String(settings.delivery_fee ?? 0),
      free_delivery_min: String(settings.free_delivery_min ?? 0),
    });
  }, [settings]);

  const setField = (key) => (e) => {
    setErrors((prev) => ({ ...prev, [key]: undefined }));
    setForm((f) => ({ ...f, [key]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const { valid, errors: vErrors, clean } = validateSettingsInput(form);
    if (!valid) {
      setErrors(vErrors);
      return;
    }

    setSaving(true);
    try {
      await saveSettings({ ...clean, is_open: settings?.is_open ?? true });
      showToast(t('settingsSaved'));
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setSaving(false);
    }
  };

  if (loading && !settings) {
    return (
      <div className="py-16 flex justify-center">
        <Loader2 className="w-8 h-8 animate-spin text-ink" />
      </div>
    );
  }

  return (
    <div className="max-w-xl mx-auto space-y-4">
      <div>
        <h1 className="text-xl font-heading font-black">{t('settingsTitle')}</h1>
        <p className="text-xs text-muted">{t('settingsSubtitle')}</p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-card rounded-card border border-ink/10 shadow-soft p-4 sm:p-5 space-y-4"
      >
        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('storeNameLabel')} *</span>
          <input
            type="text"
            value={form.store_name}
            onChange={setField('store_name')}
            className={cn(inputClass, errors.store_name && 'border-danger')}
          />
          {errors.store_name && (
            <span className="text-[11px] font-bold text-danger">{t(errors.store_name)}</span>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('whatsappLabel')} *</span>
          <input
            type="tel"
            inputMode="numeric"
            value={form.whatsapp_number}
            onChange={setField('whatsapp_number')}
            placeholder="919736013704"
            className={cn(inputClass, errors.whatsapp_number && 'border-danger')}
          />
          {errors.whatsapp_number ? (
            <span className="text-[11px] font-bold text-danger">{t(errors.whatsapp_number)}</span>
          ) : (
            <span className="text-[11px] text-muted">{t('whatsappHint')}</span>
          )}
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('phoneLabel')}</span>
          <input
            type="tel"
            value={form.phone}
            onChange={setField('phone')}
            placeholder="+91 97360 13704"
            className={inputClass}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('addressLabel')}</span>
          <textarea
            rows={2}
            value={form.address}
            onChange={setField('address')}
            className={cn(inputClass, 'h-auto py-3 resize-none')}
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-heading font-bold">{t('hoursLabel')}</span>
          <input
            type="text"
            value={form.opening_hours}
            onChange={setField('opening_hours')}
            placeholder="6:00 AM - 11:00 PM"
            className={inputClass}
          />
        </label>

        <div className="grid grid-cols-2 gap-3">
          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold">{t('deliveryFeeLabel')}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={form.delivery_fee}
              onChange={setField('delivery_fee')}
              className={cn(inputClass, errors.delivery_fee && 'border-danger')}
            />
            {errors.delivery_fee && (
              <span className="text-[11px] font-bold text-danger">{t(errors.delivery_fee)}</span>
            )}
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-heading font-bold">{t('freeDeliveryLabel')}</span>
            <input
              type="number"
              inputMode="decimal"
              min="0"
              value={form.free_delivery_min}
              onChange={setField('free_delivery_min')}
              className={cn(inputClass, errors.free_delivery_min && 'border-danger')}
            />
            {errors.free_delivery_min && (
              <span className="text-[11px] font-bold text-danger">
                {t(errors.free_delivery_min)}
              </span>
            )}
          </label>
        </div>

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            leftIcon={Save}
            isLoading={saving}
            className="w-full"
          >
            {t('saveSettings')}
          </Button>
        </div>
      </form>
    </div>
  );
}
