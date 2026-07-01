import { useState, useRef, useEffect, useCallback } from 'react';
import { ChevronDown, Search, X, Check } from 'lucide-react';

interface Option {
  value: number;
  label: string;
  sublabel?: string;
  meta?: string;
}

interface Props {
  options: Option[];
  value: number | null;
  onChange: (value: number | null) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  disabled?: boolean;
  hasError?: boolean;
  renderOption?: (opt: Option) => React.ReactNode;
}

export default function SearchableSelect({
  options,
  value,
  onChange,
  placeholder = 'Sélectionner…',
  searchPlaceholder = 'Rechercher…',
  disabled = false,
  hasError = false,
  renderOption,
}: Props) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const selected = options.find(o => o.value === value) ?? null;

  const filtered = query.trim()
    ? options.filter(o =>
        o.label.toLowerCase().includes(query.toLowerCase()) ||
        o.sublabel?.toLowerCase().includes(query.toLowerCase()) ||
        o.meta?.toLowerCase().includes(query.toLowerCase())
      )
    : options;

  const handleOpen = () => {
    if (disabled) return;
    setOpen(true);
    setQuery('');
    setTimeout(() => inputRef.current?.focus(), 50);
  };

  const handleSelect = useCallback((opt: Option) => {
    onChange(opt.value);
    setOpen(false);
    setQuery('');
  }, [onChange]);

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(null);
  };

  // Close on outside click
  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  // Keyboard navigation
  const [activeIndex, setActiveIndex] = useState(0);
  useEffect(() => { setActiveIndex(0); }, [query]);

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (!open) return;
    if (e.key === 'ArrowDown') { e.preventDefault(); setActiveIndex(i => Math.min(i + 1, filtered.length - 1)); }
    if (e.key === 'ArrowUp') { e.preventDefault(); setActiveIndex(i => Math.max(i - 1, 0)); }
    if (e.key === 'Enter' && filtered[activeIndex]) { handleSelect(filtered[activeIndex]); }
    if (e.key === 'Escape') { setOpen(false); setQuery(''); }
  };

  return (
    <div ref={containerRef} className="relative" onKeyDown={handleKeyDown}>
      {/* Trigger */}
      <button
        type="button"
        onClick={handleOpen}
        disabled={disabled}
        className={`
          w-full flex items-center gap-2 px-3.5 py-2.5 bg-white border rounded-lg text-sm
          outline-none transition-all duration-200 text-left
          ${disabled ? 'opacity-50 cursor-not-allowed bg-slate-50' : 'cursor-pointer hover:border-slate-300'}
          ${open ? 'border-primary-500 ring-2 ring-primary-500/20' : 'border-slate-200'}
          ${hasError ? 'border-red-400 ring-2 ring-red-400/20' : ''}
        `}
      >
        <span className="flex-1 truncate">
          {selected ? (
            <span className="text-slate-800 font-medium">{selected.label}</span>
          ) : (
            <span className="text-slate-400">{placeholder}</span>
          )}
        </span>
        {selected && !disabled && (
          <span onClick={handleClear} className="text-slate-400 hover:text-slate-600 transition-colors p-0.5">
            <X className="w-3.5 h-3.5" />
          </span>
        )}
        <ChevronDown className={`w-4 h-4 text-slate-400 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown */}
      {open && (
        <div className="absolute left-0 right-0 top-full mt-1.5 bg-white border border-slate-200 rounded-xl shadow-lg z-50 overflow-hidden animate-fade-in">
          {/* Search input */}
          <div className="flex items-center gap-2 px-3 py-2.5 border-b border-slate-100">
            <Search className="w-4 h-4 text-slate-400 shrink-0" />
            <input
              ref={inputRef}
              value={query}
              onChange={e => setQuery(e.target.value)}
              placeholder={searchPlaceholder}
              className="flex-1 text-sm outline-none text-slate-700 placeholder:text-slate-400 bg-transparent"
            />
            {query && (
              <button onClick={() => setQuery('')} className="text-slate-400 hover:text-slate-600">
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Options */}
          <div className="max-h-56 overflow-y-auto custom-scrollbar">
            {filtered.length === 0 ? (
              <div className="px-3 py-6 text-center text-sm text-slate-400">Aucun résultat</div>
            ) : (
              filtered.map((opt, idx) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => handleSelect(opt)}
                  className={`
                    w-full flex items-center gap-2 px-3 py-2.5 text-left text-sm transition-colors
                    ${idx === activeIndex ? 'bg-primary-50' : 'hover:bg-slate-50'}
                    ${opt.value === value ? 'text-primary-700' : 'text-slate-700'}
                  `}
                >
                  <span className="flex-1">
                    {renderOption ? renderOption(opt) : (
                      <>
                        <span className="font-medium">{opt.label}</span>
                        {opt.sublabel && <span className="text-xs text-slate-400 ml-2">{opt.sublabel}</span>}
                        {opt.meta && <span className="text-xs text-slate-400 ml-2">· {opt.meta}</span>}
                      </>
                    )}
                  </span>
                  {opt.value === value && <Check className="w-4 h-4 text-primary-600 shrink-0" />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
