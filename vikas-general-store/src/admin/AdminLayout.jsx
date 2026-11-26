import React from 'react';
import { Navigate, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  Package,
  LayoutGrid,
  Image as ImageIcon,
  Upload,
  Settings,
  LogOut,
  ExternalLink,
} from 'lucide-react';
import VBadge from '../components/ui/VBadge';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useStoreSettings } from '../context/StoreSettingsContext';
import { useAdminLang, LANGUAGES } from './i18n';
import { cn } from '../lib/utils';

export default function AdminLayout() {
  const { isAuthenticated, logout } = useAdminAuth();
  const { settings } = useStoreSettings();
  const { lang, setLang, t } = useAdminLang();
  const location = useLocation();
  const navigate = useNavigate();

  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />;
  }

  const navItems = [
    { id: 'products', label: t('navProducts'), icon: Package, path: '/admin' },
    { id: 'categories', label: t('navCategories'), icon: LayoutGrid, path: '/admin/categories' },
    { id: 'banners', label: t('navBanners'), icon: ImageIcon, path: '/admin/banners' },
    { id: 'bulk', label: t('navBulk'), icon: Upload, path: '/admin/bulk' },
    { id: 'settings', label: t('navSettings'), icon: Settings, path: '/admin/settings' },
  ];

  const isActive = (path) => {
    if (path === '/admin') {
      return location.pathname === '/admin' || location.pathname.startsWith('/admin/products');
    }
    return location.pathname.startsWith(path);
  };

  return (
    <div className="min-h-screen bg-bg text-ink pb-24 md:pb-10">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 bg-ink text-white border-b border-lime/20 shadow-soft">
        <div className="max-w-5xl mx-auto px-3.5 py-2.5 flex items-center justify-between gap-2">
          {/* Brand + Status */}
          <div className="flex items-center gap-2.5 min-w-0">
            <VBadge letter="V" size="sm" onClick={() => navigate('/admin')} />
            <div className="min-w-0">
              <div className="flex items-center gap-1.5">
                <span className="font-heading font-black text-sm text-lime truncate">
                  {t('adminTitle')}
                </span>
                <span
                  className={cn(
                    'w-2.5 h-2.5 rounded-full shrink-0',
                    settings.isOpen ? 'bg-green' : 'bg-danger'
                  )}
                  title={settings.isOpen ? t('storeOpen') : t('storeClosed')}
                />
              </div>
              <p className="text-[10px] text-white/60 truncate">{settings.storeName}</p>
            </div>
          </div>

          {/* Right Controls: Language Switch + View Store + Logout */}
          <div className="flex items-center gap-1.5 shrink-0">
            {/* EN / HI / PA Language Switcher */}
            <div className="inline-flex bg-white/10 rounded-xl p-0.5 border border-white/10">
              {LANGUAGES.map((l) => (
                <button
                  key={l.code}
                  type="button"
                  onClick={() => setLang(l.code)}
                  className={cn(
                    'px-2 py-1 rounded-lg text-[11px] font-heading font-black transition min-h-[30px]',
                    lang === l.code ? 'bg-lime text-ink' : 'text-white/75 hover:text-white'
                  )}
                >
                  {l.label}
                </button>
              ))}
            </div>

            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              title={t('viewStore')}
              className="hidden sm:inline-flex items-center gap-1 px-2.5 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-heading font-bold text-white transition"
            >
              <ExternalLink size={14} />
              <span>{t('viewStore')}</span>
            </a>

            <button
              type="button"
              onClick={() => {
                logout();
                navigate('/admin/login', { replace: true });
              }}
              aria-label={t('logout')}
              title={t('logout')}
              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-danger/80 text-white flex items-center justify-center transition"
            >
              <LogOut size={16} />
            </button>
          </div>
        </div>

        {/* Desktop Sub-Nav */}
        <div className="hidden md:block border-t border-white/10 bg-ink/95">
          <div className="max-w-5xl mx-auto px-3.5 flex items-center gap-2 py-2">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item.path);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => navigate(item.path)}
                  className={cn(
                    'inline-flex items-center gap-2 px-4 h-10 rounded-xl font-heading font-bold text-xs transition tap-ripple',
                    active
                      ? 'bg-lime text-ink shadow-xs'
                      : 'text-white/75 hover:text-white hover:bg-white/10'
                  )}
                >
                  <Icon size={16} strokeWidth={2.5} />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-5xl mx-auto px-3.5 py-4">
        <Outlet />
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-50 bg-card/95 backdrop-blur-md border-t border-ink/10 px-1.5 pt-1.5 pb-[max(8px,env(safe-area-inset-bottom))] shadow-[0_-4px_16px_rgba(0,0,0,0.06)]">
        <div className="max-w-md mx-auto grid grid-cols-5 gap-1">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => navigate(item.path)}
                className={cn(
                  'flex flex-col items-center justify-center min-h-[52px] rounded-xl transition tap-ripple px-1',
                  active ? 'bg-lime text-ink' : 'text-muted hover:text-ink'
                )}
              >
                <Icon size={20} strokeWidth={active ? 2.8 : 2.2} />
                <span className="text-[10px] font-heading font-black mt-0.5 truncate max-w-full">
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
