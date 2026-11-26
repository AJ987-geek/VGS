import React, { useState } from 'react';
import { Search, Mic, X } from 'lucide-react';
import { cn } from '../../lib/utils';

export default function SearchBar({
  value: controlledValue,
  defaultValue = '',
  onChange: controlledOnChange,
  onClear,
  onMicClick,
  placeholder = "Search 'milk', 'atta', 'bread'...",
  className = '',
  autoFocus = false,
  readOnly = false,
  ...props
}) {
  const [internalValue, setInternalValue] = useState(defaultValue);
  const [isFocused, setIsFocused] = useState(false);
  const [isListening, setIsListening] = useState(false);

  const isControlled = controlledValue !== undefined;
  const currentValue = isControlled ? controlledValue : internalValue;

  const handleChange = (e) => {
    if (!isControlled) {
      setInternalValue(e.target.value);
    }
    if (controlledOnChange) {
      controlledOnChange(e);
    }
  };

  const handleClear = (e) => {
    e?.stopPropagation?.();
    if (!isControlled) {
      setInternalValue('');
    }
    if (onClear) {
      onClear();
    } else if (controlledOnChange) {
      controlledOnChange({ target: { value: '' } });
    }
  };

  const handleMic = (e) => {
    e.stopPropagation();
    setIsListening((prev) => !prev);
    if (onMicClick) onMicClick();
  };

  return (
    <div
      className={cn(
        'relative flex items-center w-full h-12 bg-card rounded-2xl border px-3.5 transition-all shadow-soft',
        isFocused
          ? 'border-ink ring-2 ring-lime/50 shadow-md'
          : 'border-ink/10 hover:border-ink/30',
        className
      )}
    >
      {/* Search Icon */}
      <Search
        size={20}
        strokeWidth={2.5}
        className={cn(
          'shrink-0 mr-2.5 transition-colors',
          isFocused ? 'text-ink' : 'text-muted'
        )}
      />

      {/* Input - Always has an onChange handler to prevent React read-only warnings */}
      <input
        type="text"
        value={currentValue}
        onChange={handleChange}
        readOnly={readOnly}
        autoFocus={autoFocus}
        placeholder={isListening ? "Listening for grocery items..." : placeholder}
        onFocus={() => setIsFocused(true)}
        onBlur={() => setIsFocused(false)}
        className="w-full h-full bg-transparent text-ink placeholder:text-muted/70 text-sm font-medium focus:outline-none"
        {...props}
      />

      {/* Clear Button */}
      {currentValue && (
        <button
          type="button"
          onClick={handleClear}
          aria-label="Clear search"
          className="p-1 rounded-full text-muted hover:text-ink hover:bg-black/5 transition mr-1 tap-ripple"
        >
          <X size={16} strokeWidth={2.5} />
        </button>
      )}

      {/* Mic Icon */}
      <button
        type="button"
        onClick={handleMic}
        aria-label="Voice search"
        title="Voice search"
        className={cn(
          'p-2 rounded-xl transition-all active:scale-95 shrink-0 flex items-center justify-center min-w-[36px] min-h-[36px] tap-ripple',
          isListening
            ? 'bg-danger text-white animate-pulse'
            : 'text-muted hover:text-ink hover:bg-lime/30'
        )}
      >
        <Mic size={18} strokeWidth={2.5} />
      </button>
    </div>
  );
}
