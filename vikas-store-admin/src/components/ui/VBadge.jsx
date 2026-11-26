import React from 'react';
import { cn } from '../../lib/utils';

export default function VBadge({
  letter = 'V',
  icon: Icon = null,
  size = 'md',
  bordered = false,
  className = '',
  onClick,
}) {
  const sizes = {
    sm: 'w-9 h-9 text-sm rounded-xl',
    md: 'w-11 h-11 text-base rounded-badge min-h-tap min-w-tap',
    lg: 'w-14 h-14 text-xl rounded-2xl',
    xl: 'w-20 h-20 text-3xl rounded-3xl',
  };
  const iconSizes = { sm: 18, md: 22, lg: 28, xl: 36 };

  return (
    <div
      onClick={onClick}
      className={cn(
        'bg-lime text-ink font-heading font-black flex items-center justify-center shrink-0 select-none',
        sizes[size] || sizes.md,
        bordered && 'border-2 border-ink shadow-chunky',
        onClick && 'cursor-pointer active:scale-95 transition',
        className
      )}
    >
      {Icon ? <Icon size={iconSizes[size] || 22} strokeWidth={2.6} /> : letter}
    </div>
  );
}
