import React, { useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Package, LayoutGrid, Image as ImageIcon, Settings, LogOut, Power } from 'lucide-react';
import VBadge from '../ui/VBadge';
import { useAuth } from '../../context/AuthContext';
import { useStoreStatus } from '../../context/StoreStatusContext';
import { useToast } from '../../context/ToastContext';
import { useI18n, LANGUAGES } from '../../i18n';
import { cn } from '../../lib/utils';

export default function AdminLayout() {
  const { signOut } = useAuth();
  const { settings, toggleStoreOpen } = useStoreStatus();
  const { showToast } = useToast();
  const { lang, setLang, t } = useI18n();
  const location = useLocation();
  const navigate = useNavigate();
  const [toggling, setToggling] = useState(false);

  const isOpen = settings?.is_open ?? true;

  const navItems = [
    { id: 'products', label: t('navProducts'), icon: Package, path: '/products' },
    { id: 'categories', label: t('navCategories'), icon: LayoutGrid, path: '/categories' },
    { id: 'banners', label: t('navBanners'), icon: ImageIcon, path: '/banners' },
    { id: 'settings', label: t('navSettings'), icon: Settings, path: '/settings' },
  ];

  const isActive = (path) => {
    if (path === '/products') {
      return location.pathname === '/' || location.pathname.startsWith('/products');
    }
    return location.pathname.startsWith(path);
  };

  const handleToggleOpen = async () => {
    if (toggling) return;
    setToggling(true);
    try {
      const next = await toggleStoreOpen();
      showToast(next ? t('storeOpenedToast') : t('storeClosedToast'), next ? 'success' : 'error');
    } catch {
      showToast(t('actionFailed'), 'error');
    } finally {
      setToggling(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col md:flex-row">
      {/* Desktop Left Sidebar */}
      <aside className="hidden md:flex md:w-64 md:flex-col md:fixed md:inset-y-0 bg-ink text-card border-r border-lime/20 z-30">
        <div className="p-4 flex items-center gap-3 border-b border-card/10">
          <VBadge letter="V" size="md" onClick={() => navigate('/products')} />
          <div className="min-w-0">
            <p className="font-heading font-extrabold text-sm text-lime truncate">
              {settings?.store_name || t('appName')}
            </p>
            <p className="text-[11px] text-card/60">{t('adminLabel')}</p>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={cn(
                  'w-full min-h-[48px] px-4 rounded-xl flex items-center gap-3 font-heading font-bold text-sm transition',
                  active
                    ? 'bg-lime text-ink shadow-soft'
                    : 'text-card/80 hover:bg-card/10 hover:text-card'
                )}
              >
                <Icon size={20} strokeWidth={active ? 2.6 : 2.2} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="p-3 border-t border-card/10">
          <button
            type="button"
            onClick={() => signOut()}
            className="w-full min-h-tap px-4 rounded-xl flex items-center gap-3 font-heading font-bold text-sm text-card/80 hover:bg-danger hover:text-card transition"
          >
            <LogOut size={18} />
            <span>{t('logout')}</span>
          </button>
        </div>
      </aside>

      {/* Right Column: Top Bar + Main Content */}
      <div className="flex-1 md:pl-64 flex flex-col min-w-0">
        {/* Sticky Top Bar */}
        <header className="sticky top-0 z-30 bg-card/95 backdrop-blur-md border-b border-ink/10 px-3.5 py-2.5">
          <div className="max-w-4xl mx-auto flex flex-wrap items-center justify-between gap-2">
            {/* Left: Mobile V-Badge + Big Store Open/Closed Toggle */}
            <div className="flex items-center gap-2.5">
              <div className="md:hidden">
                <VBadge letter="V" size="sm" onClick={() => navigate('/products')} />
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={isOpen}
                disabled={toggling}
                onClick={handleToggleOpen}
                className={cn(
                  'min-h-tap px-3.5 rounded-xl font-heading font-extrabold text-xs sm:text-sm flex items-center gap-2 border-2 transition active:scale-[0.98]',
                  isOpen
                    ? 'bg-lime text-ink border-ink shadow-chunky'
                    : 'bg-danger text-card border-danger shadow-soft'
                )}
              >
                <Power size={16} strokeWidth={2.8} />
                <span>{isOpen ? t('storeOpen') : t('storeClosed')}</span>
                <span
                  className={cn(
                    'w-9 h-5 rounded-full p-0.5 flex items-center transition-colors ml-0.5',
                    isOpen ? 'bg-ink justify-end' : 'bg-card/30 justify-start'
                  )}
                >
                  <span
                    className={cn(
                      'w-4 h-4 rounded-full',
                      isOpen ? 'bg-lime' : 'bg-card'
                    )}
                  />
                </span>
              </button>
            </div>

            {/* Right: EN/HI/PA Language Switch + Mobile Logout */}
            <div className="flex items-center gap-1.5">
              <div className="inline-flex bg-bg border border-ink/15 rounded-xl p-0.5">
                {LANGUAGES.map((l) => (
                  <button
                    key={l.code}
                    type="button"
                    onClick={() => setLang(l.code)}
                    className={cn(
                      'px-2.5 min-h-[34px] rounded-lg text-[11px] font-heading font-extrabold transition',
                      lang === l.code ? 'bg-ink text-lime' : 'text-muted hover:text-ink'
                    )}
                  >
                    {l.label}
                  </button>
                ))}
              </div>

              <button
                type="button"
                onClick={() => signOut()}
                aria-label={t('logout')}
                title={t('logout')}
                className="md:hidden w-11 h-11 rounded-xl bg-bg border border-ink/10 hover:bg-danger hover:text-card flex items-center justify-center text-ink transition"
              >
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 max-w-4xl w-full mx-auto px-3.5 sm:px-5 py-4 pb-24 md:pb-10">
          <Outlet />
        </main>
      </div>

      {/* Mobile Bottom Nav */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-card/95 backdrop-blur-md border-t border-ink/10 px-2 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="max-w-md mx-auto grid grid-cols-4 gap-1.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex flex-col items-center justify-center min-h-[52px] rounded-xl transition px-1',
                  active ? 'bg-lime text-ink' : 'text-muted hover:text-ink'
                )}
              >
                <Icon size={20} strokeWidth={active ? 2.7 : 2.1} />
                <span className="text-[11px] font-heading font-extrabold mt-0.5 truncate max-w-full">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
