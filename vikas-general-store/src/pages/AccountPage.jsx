import React from 'react';
import { Phone, MapPin, Clock } from 'lucide-react';
import Header from '../components/layout/Header';
import BottomNav from '../components/layout/BottomNav';
import VBadge from '../components/ui/VBadge';
import { useStoreSettings } from '../context/StoreSettingsContext';

export default function AccountPage() {
  const { settings } = useStoreSettings();
  return (
    <div className="min-h-screen bg-bg text-ink pb-24 md:pb-12">
      <Header showSearchBar={false} />

      <main className="max-w-xl mx-auto px-4 py-5 space-y-4">
        {/* Profile Card */}
        <div className="bg-card rounded-card p-5 border border-ink/5 shadow-soft flex items-center gap-4">
          <VBadge letter="V" size="lg" bordered />
          <div>
            <h2 className="text-lg font-heading font-black text-ink">
              Vikas Kirana Customer
            </h2>
            <p className="text-xs text-muted font-medium">+91 98765 43210</p>
            <span className="inline-block mt-1 bg-lime text-ink text-[10px] font-heading font-black px-2 py-0.5 rounded-full">
              VIP Regular Member
            </span>
          </div>
        </div>

        {/* Store Information */}
        <div className="bg-ink text-white rounded-banner p-5 shadow-float space-y-3">
          <div className="flex items-center justify-between">
            <h3 className="font-heading font-black text-sm text-lime">
              Store Information
            </h3>
            <span className="text-[10px] font-bold bg-white/15 px-2 py-0.5 rounded-full text-white">
              Open Now (6 AM - 11 PM)
            </span>
          </div>

          <div className="space-y-2 text-xs text-white/80">
            <div className="flex items-start gap-2">
              <MapPin size={16} className="text-lime shrink-0 mt-0.5" />
              <span>{settings.address}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone size={16} className="text-lime shrink-0" />
              <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="hover:text-lime">
                Helpline: {settings.phone}
              </a>
            </div>
            <div className="flex items-center gap-2">
              <Clock size={16} className="text-lime shrink-0" />
              <span>Average delivery speed: 12-15 minutes</span>
            </div>
          </div>
        </div>

        <div className="text-center pt-2">
          <p className="text-[11px] text-muted font-medium">
            Vikas General Store Web App v1.0 • Built with React & Tailwind CSS
          </p>
        </div>
      </main>

      <BottomNav />
    </div>
  );
}

