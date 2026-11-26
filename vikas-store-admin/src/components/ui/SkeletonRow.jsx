import React from 'react';

export default function SkeletonRow() {
  return (
    <div className="bg-card rounded-card border border-ink/5 p-3 flex items-center gap-3 animate-pulse">
      <div className="w-14 h-14 rounded-xl bg-ink/10 shrink-0" />
      <div className="flex-1 space-y-2">
        <div className="h-3.5 bg-ink/10 rounded w-2/3" />
        <div className="h-3 bg-ink/5 rounded w-1/3" />
      </div>
      <div className="w-16 h-9 rounded-xl bg-ink/10 shrink-0" />
    </div>
  );
}
