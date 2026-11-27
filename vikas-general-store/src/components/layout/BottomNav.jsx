import React from 'react';
import { Home, Grid, ShoppingBag, User } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useCart } from '../../context/CartContext';
import { cn } from '../../lib/utils';

export default function BottomNav({
  activeTab: controlledTab,
  onTabChange,
  cartCountOverride,
  className = '',
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const cart = useCart();

  const totalItems =
    typeof cartCountOverride === 'number'
      ? cartCountOverride
      : cart
      ? cart.totalItems
      : 0;

  const isBouncing = cart?.isCartBouncing;

  // Determine current active tab
  let currentTab = controlledTab;
  if (!currentTab && location) {
    if (location.pathname === '/') currentTab = 'home';
    else if (
      location.pathname.startsWith('/categories') ||
      location.pathname.startsWith('/category')
    )
      currentTab = 'categories';
    else if (location.pathname.startsWith('/cart')) currentTab = 'cart';
    else if (location.pathname.startsWith('/account')) currentTab = 'account';
    else if (location.pathname.startsWith('/design')) currentTab = 'design';
    else currentTab = 'home';
  }

  const tabs = [
    { id: 'home', label: 'Home', icon: Home, path: '/' },
    { id: 'categories', label: 'Categories', icon: Grid, path: '/categories' },
    { id: 'cart', label: 'Cart', icon: ShoppingBag, path: '/cart', badge: totalItems },
    { id: 'account', label: 'Account', icon: User, path: '/account' },
  ];

  const handleTabClick = (tab) => {
    if (onTabChange) {
      onTabChange(tab.id);
    } else {
      navigate(tab.path);
    }
  };

  return (
    <nav
      className={cn(
        'fixed bottom-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-md border-t border-ink/10 px-3 py-2 shadow-float select-none md:hidden',
        className
      )}
    >
      <div className="max-w-md mx-auto flex items-center justify-around">
        {tabs.map((tab) => {
          const isActive = currentTab === tab.id;
          const Icon = tab.icon;
          const isCartTab = tab.id === 'cart';

          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleTabClick(tab)}
              className={cn(
                'relative flex items-center justify-center transition-all duration-200 min-h-[44px] min-w-[44px] px-3 py-1.5 rounded-full tap-ripple',
                isActive
                  ? 'bg-lime text-ink font-heading font-black shadow-xs'
                  : 'text-muted hover:text-ink',
                isCartTab && isBouncing && 'animate-cart-bounce'
              )}
            >
              {/* Icon Container with Badge */}
              <div className="relative flex items-center justify-center">
                <Icon
                  size={20}
                  strokeWidth={isActive ? 2.75 : 2}
                  className={cn(
                    'transition-transform',
                    isActive ? 'text-ink' : 'text-ink/80',
                    isCartTab && isBouncing && 'scale-110 text-ink'
                  )}
                />

                {/* Lime Count Badge for Cart */}
                {isCartTab && totalItems > 0 && (
                  <span
                    className={cn(
                      'absolute -top-2.5 -right-3 text-[10px] font-heading font-black h-5 min-w-[20px] px-1 rounded-full flex items-center justify-center border border-ink shadow-xs transition-transform',
                      isActive ? 'bg-ink text-lime' : 'bg-lime text-ink',
                      isBouncing && 'scale-125'
                    )}
                  >
                    {totalItems}
                  </span>
                )}
              </div>

              {/* Label: Shown when active for a chunky pill look */}
              {isActive && (
                <span className="ml-1.5 text-xs font-heading font-black tracking-tight text-ink">
                  {tab.label}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </nav>
  );
}
