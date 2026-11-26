import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, User, Eye, EyeOff, ArrowRight } from 'lucide-react';
import VBadge from '../components/ui/VBadge';
import Button from '../components/ui/Button';
import { useAdminAuth } from '../context/AdminAuthContext';
import { useAdminLang, LANGUAGES } from './i18n';
import { cn } from '../lib/utils';

export default function AdminLoginPage() {
  const { login } = useAdminAuth();
  const { lang, setLang, t } = useAdminLang();
  const navigate = useNavigate();

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    const res = login(identifier, password);
    if (!res.ok) {
      setError(t('invalidCreds'));
      return;
    }
    navigate('/admin', { replace: true });
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between px-4 py-6">
      {/* Top Language Switcher */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <VBadge letter="V" size="sm" bordered />
          <span className="font-heading font-black text-sm text-ink">Vikas General Store</span>
        </div>

        <div className="inline-flex bg-card border border-ink/10 rounded-xl p-1 shadow-xs">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={cn(
                'px-2.5 py-1 rounded-lg text-xs font-heading font-black transition min-h-[32px]',
                lang === l.code ? 'bg-ink text-lime' : 'text-muted hover:text-ink'
              )}
            >
              {l.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Card */}
      <main className="max-w-md w-full mx-auto my-auto py-8">
        <div className="bg-card rounded-banner border border-ink/10 shadow-soft p-6 space-y-6">
          {/* Header */}
          <div className="text-center space-y-2">
            <VBadge letter="V" size="xl" bordered className="mx-auto shadow-chunky" />
            <h1 className="text-2xl font-heading font-black text-ink pt-1">
              {t('loginHeading')}
            </h1>
            <p className="text-xs text-muted leading-relaxed">{t('loginSub')}</p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-heading font-bold text-ink">{t('emailOrPhone')}</span>
              <span className="relative block">
                <User size={18} className="absolute left-3.5 top-3.5 text-muted pointer-events-none" />
                <input
                  type="text"
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder={t('emailOrPhonePlaceholder')}
                  autoComplete="username"
                  required
                  className="w-full h-12 bg-bg border border-ink/15 rounded-xl pl-11 pr-3.5 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50"
                />
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-heading font-bold text-ink">{t('password')}</span>
              <span className="relative block">
                <Lock size={18} className="absolute left-3.5 top-3.5 text-muted pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('passwordPlaceholder')}
                  autoComplete="current-password"
                  required
                  className="w-full h-12 bg-bg border border-ink/15 rounded-xl pl-11 pr-12 text-sm font-medium text-ink placeholder:text-muted/70 focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/50"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password visibility"
                  className="absolute right-2 top-1.5 w-9 h-9 rounded-lg flex items-center justify-center text-muted hover:text-ink"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {error && (
              <div className="bg-danger/10 border border-danger/30 text-danger text-xs font-bold px-3.5 py-2.5 rounded-xl">
                {error}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              rightIcon={ArrowRight}
              className="w-full !h-14 !text-base shadow-chunky border-2 border-ink"
            >
              {t('signIn')}
            </Button>
          </form>

          {/* Subtle demo credentials helper */}
          <div className="bg-lime/25 border border-lime rounded-xl p-3 text-center">
            <p className="text-[11px] font-medium text-ink">{t('demoHint')}</p>
          </div>
        </div>
      </main>

      <div className="text-center text-[11px] text-muted">
        Vikas General Store · {t('shopOwnerPanel')}
      </div>
    </div>
  );
}
