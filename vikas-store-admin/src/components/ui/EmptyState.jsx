import React from 'react';
import VBadge from './VBadge';

export default function EmptyState({ letter = 'V', icon = null, title, description, action = null }) {
  return (
    <div className="bg-card rounded-card border border-ink/10 shadow-soft p-8 text-center space-y-3">
      <VBadge letter={letter} icon={icon} size="lg" bordered className="mx-auto" />
      <h3 className="text-base font-heading font-extrabold text-ink">{title}</h3>
      {description && <p className="text-xs text-muted max-w-xs mx-auto leading-relaxed">{description}</p>}
      {action && <div className="pt-2 flex justify-center">{action}</div>}
    </div>
  );
}
