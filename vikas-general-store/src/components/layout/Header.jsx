import React from 'react';
import { MapPin, ChevronDown, User, Zap, ShoppingBag } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import logoImg from '../../assets/v.png';
import { useCart } from '../../context/CartContext';
import { useStoreSettings } from '../../context/StoreSettingsContext';
import SearchBar from '../ui/SearchBar';
import { cn } from '../../lib/utils';

export default function Header({
  location = 'Sector 14, Gandhinagar',
  onLocationClick,
  onProfileClick,
  showSearchBar = true,
  searchQuery,
  onSearchChange,
  onSearchClear,
  searchPlaceholder = 'Search for atta, milk, chips...',
  className = '',
}) {
  const navigate = useNavigate();
  const loc = useLocation();
  const isSearchPage = loc.pathname === '/search';
  const cart = useCart();
  const { settings } = useStoreSettings();
  const totalItems = cart ? cart.totalItems : 0;
  const isBouncing = cart?.isCartBouncing;

  return (
    <header
      className={cn(
        'sticky top-0 z-40 bg-card/95 backdrop-blur-md border-b border-ink/5 transition-all shadow-xs',
        className
      )}
    >
      {/* Store Closed Banner (shown immediately when admin closes the store) */}
      {settings && settings.isOpen === false && (
        <div className="bg-danger text-white text-center px-3.5 py-2 text-xs font-heading font-black tracking-tight">
          {settings.storeName} is currently closed · Ordering is paused ({settings.openingHours})
        </div>
      )}
      <div className="max-w-7xl mx-auto space-y-2.5 px-3.5 sm:px-4 pt-2.5 pb-3">
        {/* Top Row: Store Brand, Delivery Pill, Location & Profile */}
        <div className="flex items-center justify-between gap-2.5 sm:gap-4">
          {/* Left Side: Store Logo & 15m Delivery Pill */}
          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {/* Logo */}
            <div
              onClick={() => navigate('/')}
              className="flex items-center gap-2 cursor-pointer group select-none tap-ripple"
            >
              <div className="w-10 h-10 sm:w-11 sm:h-11 rounded-2xl bg-lime/30 border border-ink/10 flex items-center justify-center overflow-hidden shadow-xs group-hover:scale-105 transition-transform">
                <img
                  src={logoImg}
                  alt="Vikas General Store Logo"
                  className="w-8 h-8 object-contain"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = '/v.png';
                  }}
                />
              </div>

              <div className="hidden xs:flex flex-col">
                <span className="font-heading font-black text-sm sm:text-base leading-none text-ink tracking-tight">
                  Vikas General
                </span>
                <span className="text-[10px] sm:text-xs font-heading font-bold text-muted uppercase tracking-wider">
                  Kirana Store
                </span>
              </div>
            </div>

            {/* Delivery in 15 mins Lime Pill */}
            <div className="bg-lime text-ink text-[10px] sm:text-[11px] font-heading font-black px-2.5 py-1 rounded-full flex items-center gap-1 shadow-xs border border-ink/10 shrink-0 select-none">
              <Zap size={13} className="fill-ink text-ink animate-pulse" />
              <span className="whitespace-nowrap tracking-tight">15 MINS</span>
            </div>
          </div>

          {/* Right Side: Location line & Profile icon */}
          <div className="flex items-center gap-1.5 sm:gap-3">
            {/* Location Line */}
            

            {/* Desktop / Tablet Cart Shortcut */}
            <button
              type="button"
              onClick={() => navigate('/cart')}
              className={cn(
                'hidden md:flex items-center gap-2 bg-ink text-lime font-heading font-bold px-3.5 py-2 rounded-xl text-xs hover:bg-black transition shadow-sm tap-ripple',
                isBouncing && 'animate-cart-bounce'
              )}
            >
              <ShoppingBag size={16} />
              <span>{totalItems} items</span>
            </button>

            {/* Profile Icon */}
            <button
              type="button"
              onClick={onProfileClick || (() => navigate('/account'))}
              aria-label="User Account"
              className="w-9 h-9 sm:w-10 sm:h-10 min-w-[36px] rounded-2xl bg-bg hover:bg-lime/30 border border-ink/10 flex items-center justify-center text-ink transition active:scale-95 shadow-xs tap-ripple"
            >
              <User size={18} strokeWidth={2.5} />
            </button>
          </div>
        </div>

        {/* Row 2: Full-Width SearchBar Below */}
        {showSearchBar && (
          <div
            className="w-full"
            /* When NOT on /search, clicking the bar navigates there */
            onClick={!isSearchPage ? () => navigate('/search') : undefined}
          >
            <SearchBar
              /* On non-search pages: render as a read-only decoy that redirects on click */
              {...(!isSearchPage
                ? { readOnly: true, defaultValue: '' }
                : {
                    value: searchQuery ?? '',
                    onChange: onSearchChange ?? (() => {}),
                    onClear: onSearchClear,
                  })}
              placeholder={searchPlaceholder}
            />
          </div>
        )}
      </div>
    </header>
  );
}
