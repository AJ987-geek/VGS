import React from 'react';
import { cn } from '../../lib/utils';

export default function SkeletonCard({ className = '' }) {
  return (
    <div
      className={cn(
        'bg-card rounded-card p-3 border border-ink/5 shadow-soft flex flex-col justify-between select-none',
        className
      )}
    >
      {/* Media placeholder */}
      <div className="w-full aspect-square rounded-xl bg-ink/5 relative overflow-hidden mb-2.5">
        <div className="absolute inset-0 animate-shimmer" />
      </div>

      {/* Content lines */}
      <div className="flex-1 flex flex-col justify-between">
        <div>
          {/* Unit line */}
          <div className="w-12 h-2.5 rounded-full bg-ink/5 relative overflow-hidden mb-2">
            <div className="absolute inset-0 animate-shimmer" />
          </div>

          {/* Title line 1 */}
          <div className="w-full h-3.5 rounded-full bg-ink/10 relative overflow-hidden mb-1.5">
            <div className="absolute inset-0 animate-shimmer" />
          </div>

          {/* Title line 2 */}
          <div className="w-2/3 h-3.5 rounded-full bg-ink/10 relative overflow-hidden mb-3">
            <div className="absolute inset-0 animate-shimmer" />
          </div>
        </div>

        {/* Bottom Price & ADD Button placeholder */}
        <div className="flex items-center justify-between pt-1 mt-auto">
          <div className="w-14 h-5 rounded-md bg-ink/10 relative overflow-hidden">
            <div className="absolute inset-0 animate-shimmer" />
          </div>

          <div className="w-16 h-8 rounded-xl bg-ink/10 relative overflow-hidden">
            <div className="absolute inset-0 animate-shimmer" />
          </div>
        </div>
      </div>
    </div>
  );
}

