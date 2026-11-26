import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '../lib/supabase';

export const DEFAULT_STORE_SETTINGS = {
  storeName: 'Vikas General Store',
  whatsappNumber: '919736013704',
  phone: '+91 97360 13704',
  deliveryFee: 25,
  freeDeliveryMin: 199,
  address: 'Shop No. 4, Market Complex, Sector 14, Kirana Lane, Gandhinagar, Gujarat 382016',
  openingHours: '6:00 AM – 11:00 PM, all 7 days',
  isOpen: true,
};

function mapSettingsRow(row) {
  if (!row) return DEFAULT_STORE_SETTINGS;
  return {
    storeName: row.store_name || DEFAULT_STORE_SETTINGS.storeName,
    whatsappNumber: row.whatsapp_number || DEFAULT_STORE_SETTINGS.whatsappNumber,
    phone: row.phone || DEFAULT_STORE_SETTINGS.phone,
    deliveryFee:
      row.delivery_fee !== null && row.delivery_fee !== undefined
        ? Number(row.delivery_fee)
        : DEFAULT_STORE_SETTINGS.deliveryFee,
    freeDeliveryMin:
      row.free_delivery_min !== null && row.free_delivery_min !== undefined
        ? Number(row.free_delivery_min)
        : DEFAULT_STORE_SETTINGS.freeDeliveryMin,
    address: row.address || DEFAULT_STORE_SETTINGS.address,
    openingHours: row.opening_hours || DEFAULT_STORE_SETTINGS.openingHours,
    isOpen: row.is_open !== false,
  };
}

const StoreSettingsContext = createContext(null);

export function StoreSettingsProvider({ children }) {
  const [settings, setSettings] = useState(DEFAULT_STORE_SETTINGS);

  const loadSettings = useCallback(async () => {
    if (!isSupabaseConfigured || !supabase) return;
    try {
      const { data, error } = await supabase
        .from('store_settings')
        .select(
          'id, store_name, whatsapp_number, phone, address, opening_hours, delivery_fee, free_delivery_min, is_open'
        )
        .eq('id', 1)
        .maybeSingle();
      if (!error && data) {
        setSettings(mapSettingsRow(data));
      }
    } catch {
      /* keep defaults on error */
    }
  }, []);

  useEffect(() => {
    loadSettings();
    const onFocus = () => loadSettings();
    window.addEventListener('focus', onFocus);

    let channel = null;
    if (isSupabaseConfigured && supabase) {
      channel = supabase
        .channel('public-settings-sync')
        .on(
          'postgres_changes',
          { event: '*', schema: 'public', table: 'store_settings' },
          loadSettings
        )
        .subscribe();
    }

    return () => {
      window.removeEventListener('focus', onFocus);
      if (channel && supabase) supabase.removeChannel(channel);
    };
  }, [loadSettings]);

  const updateSettings = (patch) => setSettings((s) => ({ ...s, ...patch }));
  const resetSettings = () => setSettings(DEFAULT_STORE_SETTINGS);

  return (
    <StoreSettingsContext.Provider
      value={{ settings, updateSettings, resetSettings, refreshSettings: loadSettings }}
    >
      {children}
    </StoreSettingsContext.Provider>
  );
}

export function useStoreSettings() {
  const ctx = useContext(StoreSettingsContext);
  if (!ctx) throw new Error('useStoreSettings must be used within a StoreSettingsProvider');
  return ctx;
}
