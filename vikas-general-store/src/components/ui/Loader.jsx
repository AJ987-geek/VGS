import React from 'react';
import { cn } from '../../lib/utils';
import VBadge from './VBadge';

export default function Loader({
  size = 'md', // 'sm' | 'md' | 'lg'
  text = 'Fetching fresh groceries...',
  className = '',
}) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center p-6 gap-3 select-none',
        className
      )}
    >
      {/* V-Badge Spinner */}
      <div className="relative">
        {/* Glow / Pulse ring */}
        <div className="absolute inset-0 bg-lime rounded-2xl blur-md opacity-60 animate-ping" />

        {/* Rotating outer dash ring */}
        <div className="relative w-14 h-14 rounded-2xl flex items-center justify-center">
          <div className="absolute inset-0 border-2 border-dashed border-ink rounded-2xl animate-[spin_4s_linear_infinite]" />
          <VBadge
            letter="V"
            size="md"
            className="shadow-md animate-[bounce_1.5s_infinite]"
          />
        </div>
      </div>

      {text && (
        <p className="text-xs font-heading font-bold text-ink/80 tracking-tight animate-pulse">
          {text}
        </p>
      )}
    </div>
  );
}

