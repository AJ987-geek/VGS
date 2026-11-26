import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Button({
  children,
  variant = 'primary', // 'primary' | 'dark' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  isLoading = false,
  disabled = false,
  leftIcon: LeftIcon = null,
  rightIcon: RightIcon = null,
  type = 'button',
  className = '',
  onClick,
  ...props
}) {
  const sizes = {
    sm: 'text-xs min-h-[40px] px-3.5 rounded-xl',
    md: 'text-sm min-h-tap px-4 rounded-xl',
    lg: 'text-base min-h-[52px] px-5 rounded-2xl',
  };

  const variants = {
    primary: 'bg-green text-ink border-2 border-ink shadow-chunky hover:brightness-105',
    dark: 'bg-ink text-lime border-2 border-ink hover:bg-ink/90 shadow-soft',
    ghost: 'bg-card text-ink border border-ink/15 hover:bg-bg',
    danger: 'bg-danger text-card border-2 border-danger hover:brightness-110 shadow-soft',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={cn(
        'inline-flex items-center justify-center gap-2 font-heading font-extrabold tracking-tight transition active:scale-[0.98] disabled:opacity-50 disabled:pointer-events-none select-none',
        sizes[size] || sizes.md,
        variants[variant] || variants.primary,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <Loader2 className="w-5 h-5 animate-spin" />
      ) : (
        <>
          {LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" strokeWidth={2.6} />}
          <span>{children}</span>
          {RightIcon && <RightIcon className="w-4 h-4 shrink-0" strokeWidth={2.6} />}
        </>
      )}
    </button>
  );
}
