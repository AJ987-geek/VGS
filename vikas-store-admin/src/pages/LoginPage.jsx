import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import VBadge from '../components/ui/VBadge';
import Button from '../components/ui/Button';
import { useAuth } from '../context/AuthContext';
import { isSupabaseConfigured } from '../lib/supabase';
import { useI18n, LANGUAGES } from '../i18n';
import { cn } from '../lib/utils';

export default function LoginPage() {
  const { isAuthenticated, idleSignedOut, lockSecondsLeft, signIn } = useAuth();
  const { lang, setLang, t } = useI18n();
  const navigate = useNavigate();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    if (isAuthenticated) {
      navigate('/products', { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const isLocked = lockSecondsLeft > 0;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (isLocked || busy) return;
    setErrorMsg('');
    setBusy(true);
    try {
      const res = await signIn(email, password);
      if (res.ok) {
        navigate('/products', { replace: true });
      } else if (res.configError) {
        setErrorMsg(t('supabaseMissing'));
      } else if (!res.locked) {
        setErrorMsg(t('loginErrorGeneric'));
      }
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg text-ink flex flex-col justify-between px-4 py-6">
      {/* Top Language Bar */}
      <div className="max-w-md w-full mx-auto flex items-center justify-between">
        <div className="flex items-center gap-2">
          <VBadge letter="V" size="sm" bordered />
          <span className="font-heading font-extrabold text-sm">{t('appName')}</span>
        </div>

        <div className="inline-flex bg-card border border-ink/15 rounded-xl p-0.5 shadow-soft">
          {LANGUAGES.map((l) => (
            <button
              key={l.code}
              type="button"
              onClick={() => setLang(l.code)}
              className={cn(
                'px-2.5 min-h-[34px] rounded-lg text-xs font-heading font-extrabold transition',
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
        <div className="bg-card rounded-banner border-2 border-ink shadow-chunky p-6 space-y-5">
          {!isSupabaseConfigured && (
            <div className="bg-danger/10 border border-danger/30 text-danger text-xs font-bold p-3 rounded-xl">
              {t('supabaseMissing')}
            </div>
          )}

          {idleSignedOut && (
            <div className="bg-lime/40 border border-ink/20 text-ink text-xs font-bold p-3 rounded-xl">
              {t('idleLoggedOut')}
            </div>
          )}

          <div className="text-center space-y-2">
            <VBadge letter="V" size="xl" bordered className="mx-auto" />
            <h1 className="text-2xl font-heading font-black pt-1">{t('loginTitle')}</h1>
            <p className="text-xs text-muted leading-relaxed">{t('loginSubtitle')}</p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-xs font-heading font-bold">{t('emailLabel')}</span>
              <span className="relative block">
                <Mail size={18} className="absolute left-3.5 top-3.5 text-muted pointer-events-none" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder={t('emailPlaceholder')}
                  autoComplete="email"
                  required
                  disabled={isLocked || busy}
                  className="w-full h-12 bg-bg border border-ink/15 rounded-xl pl-11 pr-3.5 text-sm font-medium text-ink focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/60"
                />
              </span>
            </label>

            <label className="block space-y-1.5">
              <span className="text-xs font-heading font-bold">{t('passwordLabel')}</span>
              <span className="relative block">
                <Lock size={18} className="absolute left-3.5 top-3.5 text-muted pointer-events-none" />
                <input
                  type={showPass ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder={t('passwordPlaceholder')}
                  autoComplete="current-password"
                  required
                  disabled={isLocked || busy}
                  className="w-full h-12 bg-bg border border-ink/15 rounded-xl pl-11 pr-12 text-sm font-medium text-ink focus:outline-none focus:border-ink focus:ring-2 focus:ring-lime/60"
                />
                <button
                  type="button"
                  onClick={() => setShowPass((s) => !s)}
                  aria-label="Toggle password"
                  className="absolute right-1.5 top-1 w-10 h-10 rounded-lg flex items-center justify-center text-muted hover:text-ink"
                >
                  {showPass ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </span>
            </label>

            {isLocked && (
              <div className="bg-danger/10 border border-danger/30 text-danger text-xs font-bold p-3 rounded-xl">
                {t('lockedMessage', { seconds: lockSecondsLeft })}
              </div>
            )}

            {!isLocked && errorMsg && (
              <div className="bg-danger/10 border border-danger/30 text-danger text-xs font-bold p-3 rounded-xl">
                {errorMsg}
              </div>
            )}

            <Button
              type="submit"
              variant="primary"
              size="lg"
              isLoading={busy}
              disabled={isLocked || !isSupabaseConfigured}
              rightIcon={ArrowRight}
              className="w-full"
            >
              {t('continueBtn')}
            </Button>
          </form>
        </div>
      </main>

      <footer className="text-center text-[11px] text-muted">
        {t('appName')} · {t('adminLabel')}
      </footer>
    </div>
  );
}
