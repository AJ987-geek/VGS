import React from 'react';
import { cn } from '../../lib/utils';

export default function VBadge({
  letter = 'V',
  icon: Icon = null,
  size = 'md',
  bordered = false,
  pulse = false,
  className = '',
  onClick,
  ...props
}) {
  const sizeClasses = {
    xs: 'w-7 h-7 text-xs rounded-lg',
    sm: 'w-9 h-9 text-sm rounded-xl',
    md: 'w-11 h-11 text-base rounded-2xl min-h-[44px] min-w-[44px]',
    lg: 'w-14 h-14 text-xl rounded-2xl min-h-[44px] min-w-[44px]',
    xl: 'w-20 h-20 text-3xl rounded-3xl min-h-[44px] min-w-[44px]',
  };

  const iconSizes = {
    xs: 14,
    sm: 18,
    md: 22,
    lg: 28,
    xl: 38,
  };

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-lime text-ink font-heading font-black flex items-center justify-center select-none shadow-sm transition-transform active:scale-95',
        bordered && 'border-2 border-ink',
        pulse && 'animate-pulse',
        sizeClasses[size] || sizeClasses.md,
        onClick && 'cursor-pointer',
        className
      )}
      {...props}
    >
      {Icon ? (
        <Icon size={iconSizes[size] || 22} strokeWidth={2.75} className="text-ink" />
      ) : (
        <span className="leading-none tracking-tight">{letter}</span>
      )}
    </div>
  );
}

