import React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function Button({
  children,
  variant = 'primary', // 'primary' | 'dark' | 'ghost' | 'danger'
  size = 'md',        // 'sm' | 'md' | 'lg'
  isLoading = false,
  disabled = false,
  leftIcon: LeftIcon = null,
  rightIcon: RightIcon = null,
  className = '',
  onClick,
  type = 'button',
  ...props
}) {
  const baseClasses =
    'relative inline-flex items-center justify-center font-heading font-bold tracking-tight rounded-xl transition-all duration-150 active:scale-95 disabled:opacity-50 disabled:pointer-events-none select-none';

  const sizeClasses = {
    sm: 'text-xs h-9 px-3 min-w-[70px]',
    md: 'text-sm h-11 px-4 min-h-[44px] min-w-[44px]',
    lg: 'text-base h-13 px-6 py-3 min-h-[48px] rounded-2xl',
  };

  const variantClasses = {
    primary:
      'bg-green text-ink hover:brightness-105 shadow-sm border border-black/5 active:bg-[#72c94e]',
    dark:
      'bg-ink text-lime hover:bg-black border border-lime/30 shadow-md',
    ghost:
      'bg-transparent text-ink hover:bg-black/5 border border-transparent',
    danger:
      'bg-danger text-card hover:brightness-110 shadow-sm',
  };

  return (
    <button
      type={type}
      disabled={disabled || isLoading}
      onClick={onClick}
      className={cn(
        baseClasses,
        sizeClasses[size] || sizeClasses.md,
        variantClasses[variant] || variantClasses.primary,
        className
      )}
      {...props}
    >
      {isLoading ? (
        <span className="flex items-center gap-2">
          <Loader2 className="w-4 h-4 animate-spin text-current" />
          <span>Loading...</span>
        </span>
      ) : (
        <span className="flex items-center justify-center gap-2">
          {LeftIcon && <LeftIcon className="w-4 h-4 shrink-0" strokeWidth={2.5} />}
          <span>{children}</span>
          {RightIcon && <RightIcon className="w-4 h-4 shrink-0" strokeWidth={2.5} />}
        </span>
      )}
    </button>
  );
}

