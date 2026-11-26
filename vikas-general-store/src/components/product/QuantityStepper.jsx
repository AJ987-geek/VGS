import React from 'react';
import { Plus, Minus } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function QuantityStepper({
  quantity = 0,
  onIncrement,
  onDecrement,
  className = '',
  size = 'md', // 'sm' | 'md'
}) {
  const isSm = size === 'sm';

  return (
    <div
      className={cn(
        'inline-flex items-center justify-between bg-ink text-lime font-heading font-black rounded-xl overflow-hidden shadow-sm select-none border border-lime/30',
        isSm ? 'h-8 min-w-[76px] px-1 text-xs' : 'h-10 min-w-[88px] px-1.5 text-sm',
        className
      )}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={onDecrement}
        aria-label="Decrease quantity"
        className={cn(
          'flex items-center justify-center text-lime hover:bg-white/10 active:scale-90 transition rounded-lg',
          isSm ? 'w-6 h-6 min-w-[24px]' : 'w-7 h-7 min-w-[28px]'
        )}
      >
        <Minus size={isSm ? 14 : 16} strokeWidth={3} />
      </button>

      <span className="font-extrabold text-center px-1 tabular-nums text-white">
        {quantity}
      </span>

      <button
        type="button"
        onClick={onIncrement}
        aria-label="Increase quantity"
        className={cn(
          'flex items-center justify-center text-lime hover:bg-white/10 active:scale-90 transition rounded-lg',
          isSm ? 'w-6 h-6 min-w-[24px]' : 'w-7 h-7 min-w-[28px]'
        )}
      >
        <Plus size={isSm ? 14 : 16} strokeWidth={3} />
      </button>
    </div>
  );
}

