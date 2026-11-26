import React from 'react';
import { MapPin, Phone, MessageCircle, Clock, Heart, Shield, ArrowUpRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import logoImg from '../../assets/v.png';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { normalizeWhatsAppNumber } from '../../lib/whatsapp';

export default function Footer({ className = '' }) {
  const { settings } = useStoreSettings();
  const waLink = `https://wa.me/${normalizeWhatsAppNumber(settings.whatsappNumber)}?text=${encodeURIComponent(
    `Hi ${settings.storeName}, I want to order groceries`
  )}`;
  const telLink = `tel:${settings.phone.replace(/[^\d+]/g, '')}`;
  return (
    <footer className="bg-ink text-white rounded-t-banner pt-8 pb-28 md:pb-10 px-4 mt-8 shadow-float border-t border-lime/20">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Top Header Row with Logo & Store Name */}
        <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-lime/20 border border-lime/40 flex items-center justify-center p-1 shadow-sm">
              <img
                src={logoImg}
                alt="Vikas General Store Logo"
                className="w-9 h-9 object-contain"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = '/v.png';
                }}
              />
            </div>
            <div>
              <h3 className="text-lg font-heading font-black text-white leading-tight">
                Vikas General Store
              </h3>
              <p className="text-xs text-lime font-bold">
                Your Neighborhood Kirana • 15 Mins Delivery
              </p>
            </div>
          </div>

          {/* Quick WhatsApp Action Button */}
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 bg-green hover:bg-[#72c94e] text-ink font-heading font-black text-xs px-4 py-2.5 rounded-xl shadow-xs transition active:scale-95 tap-ripple"
          >
            <MessageCircle size={16} className="fill-ink text-ink" />
            <span>Order on WhatsApp</span>
            <ArrowUpRight size={14} />
          </a>
        </div>

        {/* Store Info Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-5 text-xs text-white/80">
          {/* Address */}
          <div className="flex items-start gap-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/5">
            <MapPin size={18} className="text-lime shrink-0 mt-0.5" />
            <div>
              <h4 className="font-heading font-bold text-white mb-1">
                Store Location
              </h4>
              <p className="leading-relaxed">
                {settings.address}
              </p>
            </div>
          </div>

          {/* Contact & Phone */}
          <div className="flex items-start gap-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/5">
            <Phone size={18} className="text-lime shrink-0 mt-0.5" />
            <div>
              <h4 className="font-heading font-bold text-white mb-1">
                Call Helpline
              </h4>
              <p className="leading-relaxed">
                Questions or instant delivery status:
              </p>
              <a
                href={telLink}
                className="font-heading font-black text-lime hover:underline block mt-0.5 text-sm"
              >
                {settings.phone}
              </a>
            </div>
          </div>

          {/* Opening Hours */}
          <div className="flex items-start gap-2.5 bg-white/5 p-3.5 rounded-2xl border border-white/5">
            <Clock size={18} className="text-lime shrink-0 mt-0.5" />
            <div>
              <h4 className="font-heading font-bold text-white mb-1">
                Store Timings
              </h4>
              <p className="leading-relaxed">
                <strong className="text-lime">{settings.openingHours}</strong>
              </p>
              <span className="inline-block mt-1 text-[10px] bg-green/20 text-green px-2 py-0.5 rounded-full font-bold">
                Orders Dispatched in 5 Mins
              </span>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="pt-4 flex flex-wrap items-center justify-between gap-3 text-[11px] text-muted border-t border-white/10">
          <p>© 2026 Vikas General Store. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <Link to="/design" className="hover:text-lime transition font-bold">
              Design System (/design)
            </Link>
            <Link to="/categories" className="hover:text-lime transition">
              Categories
            </Link>
            <Link to="/cart" className="hover:text-lime transition">
              Cart
            </Link>
            <Link to="/account" className="hover:text-lime transition">
              Account
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}

