import React from 'react';
import { AlertTriangle } from 'lucide-react';
import Button from './Button';

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel,
  destructive = true,
  isLoading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 bg-ink/60 backdrop-blur-[2px] flex items-center justify-center p-4"
      onClick={isLoading ? undefined : onCancel}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="bg-card rounded-banner max-w-sm w-full p-5 space-y-4 border-2 border-ink shadow-float"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          <div
            className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${
              destructive ? 'bg-danger/15 text-danger' : 'bg-lime text-ink'
            }`}
          >
            <AlertTriangle size={22} strokeWidth={2.5} />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-heading font-extrabold text-ink leading-snug">{title}</h3>
            {description && <p className="text-xs text-muted leading-relaxed">{description}</p>}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <Button variant="ghost" onClick={onCancel} disabled={isLoading}>
            {cancelLabel}
          </Button>
          <Button
            variant={destructive ? 'danger' : 'primary'}
            onClick={onConfirm}
            isLoading={isLoading}
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </div>
  );
}
