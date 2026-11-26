import React from 'react';
import * as Icons from 'lucide-react';
import { cn } from '../../lib/utils';
import VBadge from '../ui/VBadge';

export default function CategoryTile({
  category,
  isActive = false,
  onClick,
  className = '',
}) {
  if (!category) return null;

  const { name, shortName, icon: iconName, itemCount } = category;

  // Resolve Lucide Icon component dynamically
  const IconComponent = Icons[iconName] || Icons.ShoppingBag;

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        'group flex flex-col items-center text-center p-2 rounded-2xl transition-all duration-150 active:scale-95 focus:outline-none min-w-[72px] sm:min-w-[80px]',
        isActive && 'scale-105',
        className
      )}
    >
      {/* VBadge-style rounded square tile */}
      <div
        className={cn(
          'w-14 h-14 sm:w-16 sm:h-16 rounded-2xl flex items-center justify-center transition-all shadow-soft mb-2 border-2',
          isActive
            ? 'bg-ink text-lime border-lime shadow-chunky'
            : 'bg-lime text-ink border-ink/10 group-hover:border-ink/30 group-hover:shadow-md'
        )}
      >
        <IconComponent
          size={26}
          strokeWidth={2.5}
          className={cn(
            'transition-transform duration-200 group-hover:scale-110',
            isActive ? 'text-lime' : 'text-ink'
          )}
        />
      </div>

      {/* Category Name Label */}
      <span
        className={cn(
          'text-xs font-heading font-bold leading-tight max-w-[84px] line-clamp-2 transition-colors',
          isActive ? 'text-ink font-black' : 'text-ink/80 group-hover:text-ink'
        )}
      >
        {shortName || name}
      </span>

      {typeof itemCount === 'number' && (
        <span className="text-[10px] text-muted font-medium mt-0.5">
          {itemCount} items
        </span>
      )}
    </button>
  );
}

