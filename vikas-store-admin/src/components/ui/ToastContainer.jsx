import React from 'react';
import { CheckCircle2, AlertCircle, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export default function ToastContainer() {
  const { toasts, removeToast } = useToast();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-24 md:bottom-6 inset-x-4 md:left-auto md:right-6 md:max-w-sm z-50 flex flex-col gap-2 pointer-events-none">
      {toasts.map((toast) => {
        const isError = toast.type === 'error';
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-toast-in rounded-2xl px-4 py-3 shadow-float border-2 flex items-center gap-2.5 text-xs font-heading font-bold ${
              isError
                ? 'bg-danger text-card border-danger'
                : 'bg-ink text-lime border-lime/40'
            }`}
          >
            {isError ? (
              <AlertCircle size={18} className="shrink-0" />
            ) : (
              <CheckCircle2 size={18} className="shrink-0" />
            )}
            <span className="flex-1 leading-snug">{toast.message}</span>
            <button
              type="button"
              onClick={() => removeToast(toast.id)}
              className="p-1 rounded-lg opacity-80 hover:opacity-100"
              aria-label="Dismiss"
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
