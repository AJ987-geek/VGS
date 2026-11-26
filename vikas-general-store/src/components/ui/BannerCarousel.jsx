import React, { useState, useEffect, useRef, useMemo } from 'react';
import { ArrowRight } from 'lucide-react';
import * as Icons from 'lucide-react';
import { cn } from '../../lib/utils';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import { useCatalog } from '../../context/CatalogContext';

export default function BannerCarousel({ onBannerClick, className = '' }) {
  const { settings } = useStoreSettings();
  const { banners: catalogBanners } = useCatalog();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const touchStartXRef = useRef(0);

  const banners = useMemo(() => {
    return catalogBanners
      .filter((b) => b.active !== false)
      .map((b) => {
        if (b.useFreeDeliveryMin) {
          const min = Number(settings.freeDeliveryMin);
          return {
            ...b,
            title:
              min > 0
                ? `Free delivery above Rs ${min.toLocaleString('en-IN')}`
                : 'Free delivery on every order',
          };
        }
        return b;
      });
  }, [catalogBanners, settings.freeDeliveryMin]);

  // Clamp index if banners are toggled off
  useEffect(() => {
    if (currentIndex >= banners.length && banners.length > 0) {
      setCurrentIndex(0);
    }
  }, [banners.length, currentIndex]);

  // Auto-scroll interval
  useEffect(() => {
    if (isPaused || banners.length <= 1) return;
    const interval = setInterval(() => {
      setCurrentIndex((prev) => (prev + 1) % banners.length);
    }, 4500);

    return () => clearInterval(interval);
  }, [isPaused, banners.length]);

  if (banners.length === 0) return null;

  const handleNext = () => {
    setCurrentIndex((prev) => (prev + 1) % banners.length);
  };

  const handlePrev = () => {
    setCurrentIndex((prev) => (prev - 1 + banners.length) % banners.length);
  };

  const handleTouchStart = (e) => {
    touchStartXRef.current = e.touches[0].clientX;
    setIsPaused(true);
  };

  const handleTouchEnd = (e) => {
    const deltaX = e.changedTouches[0].clientX - touchStartXRef.current;
    if (deltaX > 40) handlePrev();
    else if (deltaX < -40) handleNext();
    setIsPaused(false);
  };

  return (
    <div
      className={cn('relative w-full select-none', className)}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
    >
      {/* Banner Slides Carousel Viewport */}
      <div className="overflow-hidden rounded-banner shadow-soft">
        <div
          className="flex transition-transform duration-500 ease-out"
          style={{ transform: `translateX(-${currentIndex * 100}%)` }}
        >
          {banners.map((banner) => {
            if (banner.image) {
              return (
                <div
                  key={banner.id}
                  onClick={() => onBannerClick?.(banner)}
                  className="w-full shrink-0 h-[170px] sm:h-[200px] relative cursor-pointer bg-ink overflow-hidden"
                >
                  <img
                    src={banner.image}
                    alt={banner.title || 'Store offer banner'}
                    className="w-full h-full object-cover"
                  />
                  {(banner.title || banner.subtitle) && (
                    <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-ink/85 via-ink/40 to-transparent p-4 sm:p-6 text-white">
                      {banner.title && (
                        <h3 className="text-lg sm:text-2xl font-heading font-black leading-tight">
                          {banner.title}
                        </h3>
                      )}
                      {banner.subtitle && (
                        <p className="text-xs sm:text-sm text-white/85 mt-0.5 line-clamp-1">
                          {banner.subtitle}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              );
            }

            const Icon = Icons[banner.icon] || Icons.Sparkles;
            return (
              <div
                key={banner.id}
                onClick={() => onBannerClick?.(banner)}
                className={cn(
                  'w-full shrink-0 p-5 sm:p-7 min-h-[160px] sm:min-h-[190px] flex flex-col justify-between relative cursor-pointer',
                  banner.bgColor || 'bg-lime'
                )}
              >
                <div className="absolute right-3 -bottom-4 opacity-15 pointer-events-none">
                  <Icon size={140} strokeWidth={1.5} className="text-ink" />
                </div>

                <div className="flex items-center justify-between relative z-10">
                  <span
                    className={cn(
                      'text-[10px] sm:text-xs font-heading font-black px-2.5 py-1 rounded-full uppercase tracking-wider shadow-xs',
                      banner.accentColor || 'bg-ink text-lime'
                    )}
                  >
                    {banner.badge || 'OFFER'}
                  </span>

                  <span className="text-[11px] font-bold text-ink/80 flex items-center gap-1">
                    <Icon size={14} className="text-ink" />
                    <span>{banner.tag || 'Special Offer'}</span>
                  </span>
                </div>

                <div className="relative z-10 max-w-[85%] sm:max-w-md my-2">
                  <h3 className="text-lg sm:text-2xl font-heading font-black text-ink leading-tight tracking-tight">
                    {banner.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-ink/80 font-medium mt-1 line-clamp-2">
                    {banner.subtitle}
                  </p>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-1">
                  <div className="inline-flex items-center gap-1.5 bg-ink text-white hover:bg-black font-heading font-black text-xs px-3.5 py-1.5 rounded-xl shadow-xs active:scale-95 transition-transform tap-ripple">
                    <span>{banner.cta || 'Shop Now'}</span>
                    <ArrowRight size={13} className="text-lime" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Dot Indicators */}
      {banners.length > 1 && (
        <div className="flex items-center justify-center gap-1.5 mt-2.5">
          {banners.map((_, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => setCurrentIndex(idx)}
              aria-label={`Slide ${idx + 1}`}
              className={cn(
                'h-2 rounded-full transition-all duration-300',
                currentIndex === idx ? 'w-6 bg-ink' : 'w-2 bg-ink/20 hover:bg-ink/40'
              )}
            />
          ))}
        </div>
      )}
    </div>
  );
}
