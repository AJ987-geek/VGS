import React from 'react';
import { ShieldCheck, Zap, Tag, CheckCircle2 } from 'lucide-react';
import { cn } from '../../lib/utils';
import VBadge from './VBadge';

export default function TrustStrip({ className = '' }) {
  const trustItems = [
    {
      id: 'fresh',
      title: 'Fresh',
      desc: 'Handpicked daily produce & authentic branded staples',
      icon: ShieldCheck,
      badge: '100%',
    },
    {
      id: 'fast',
      title: 'Fast',
      desc: '15-minute express kirana delivery to your doorstep',
      icon: Zap,
      badge: '15 Min',
    },
    {
      id: 'fair',
      title: 'Fair Prices',
      desc: 'Genuine retail MRP discounts & zero hidden surcharges',
      icon: Tag,
      badge: 'MRP Off',
    },
  ];

  return (
    <section className={cn('w-full py-4', className)}>
      <div className="bg-card rounded-banner p-4 sm:p-5 border border-ink/5 shadow-soft">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          {trustItems.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 p-3 rounded-2xl bg-bg border border-ink/5 hover:border-ink/15 transition-all tap-ripple"
              >
                {/* Lime VBadge-style icon square */}
                <div className="w-12 h-12 rounded-2xl bg-lime flex items-center justify-center shrink-0 border border-ink/10 shadow-xs">
                  <Icon size={22} className="text-ink" strokeWidth={2.75} />
                </div>

                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-heading font-black text-ink">
                      {item.title}
                    </h4>
                    <span className="text-[9px] font-heading font-black bg-ink text-lime px-1.5 py-0.2 rounded-md">
                      {item.badge}
                    </span>
                  </div>
                  <p className="text-[11px] text-muted leading-tight mt-0.5">
                    {item.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

