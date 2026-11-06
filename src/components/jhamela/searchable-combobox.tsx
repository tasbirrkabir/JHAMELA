"use client";

// JHAMELA - SearchableCombobox
// A reusable, accessible, searchable listbox with keyboard navigation.
// Used for both service selection and hierarchical location selection.
//
// Features:
//   - click/tap opens picker
//   - searchable (debounced)
//   - keyboard: ArrowUp/Down, Enter, Escape
//   - scrollable with custom scrollbar
//   - highlighted active option
//   - selected state
//   - clear state
//   - mobile/touch-friendly (≥44px touch targets)
//   - aria-expanded, aria-controls, listbox/option semantics
//   - no native <select> - proper custom combobox

import * as React from "react";
import { Search, ChevronDown, X, Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ComboboxOption {
  id: string;
  labelBn: string;
  labelEn: string;
  sublabelBn?: string;
  sublabelEn?: string;
  aliases?: string[];
}

interface SearchableComboboxProps {
  options: ComboboxOption[];
  value: string | null;
  onChange: (id: string) => void;
  placeholder: string;
  emptyText: string;
  locale: "bn" | "en";
  /** Optional: render a clear button */
  clearable?: boolean;
  /** Optional: onClear handler */
  onClear?: () => void;
  /** Optional: controlled open state (defaults to internal) */
  autoFocusInput?: boolean;
}

export function SearchableCombobox({
  options,
  value,
  onChange,
  placeholder,
  emptyText,
  locale,
  clearable = false,
  onClear,
  autoFocusInput = false,
}: SearchableComboboxProps) {
  const [open, setOpen] = React.useState(false);
  const [query, setQuery] = React.useState("");
  const [activeIndex, setActiveIndex] = React.useState(0);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const inputRef = React.useRef<HTMLInputElement>(null);
  const listRef = React.useRef<HTMLDivElement>(null);
  const listId = React.useId();

  // Find selected option
  const selected = options.find((o) => o.id === value) ?? null;
  const selectedLabel = selected
    ? (locale === "bn" ? selected.labelBn : selected.labelEn) +
      (selected.sublabelBn ? ` (${locale === "bn" ? selected.sublabelBn : selected.sublabelEn})` : "")
    : "";

  // Filter options by query (Bangla + English + aliases)
  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => {
      return (
        o.labelBn.toLowerCase().includes(q) ||
        o.labelEn.toLowerCase().includes(q) ||
        (o.aliases ?? []).some((a) => a.toLowerCase().includes(q))
      );
    });
  }, [options, query]);

  // Close on outside click
  React.useEffect(() => {
    if (!open) return;
    const handler = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery("");
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [open]);

  // Reset active index when filtered changes
  React.useEffect(() => {
    setActiveIndex(0);
  }, [filtered]);

  // Scroll active option into view
  React.useEffect(() => {
    if (!open || !listRef.current) return;
    const active = listRef.current.children[activeIndex] as HTMLElement | undefined;
    if (active) {
      active.scrollIntoView({ block: "nearest" });
    }
  }, [activeIndex, open]);

  // Keyboard handler
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (!open && (e.key === "ArrowDown" || e.key === "Enter")) {
      setOpen(true);
      e.preventDefault();
      return;
    }
    if (!open) return;

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 1, filtered.length - 1));
        break;
      case "ArrowUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 1, 0));
        break;
      case "Home":
        e.preventDefault();
        setActiveIndex(0);
        break;
      case "End":
        e.preventDefault();
        setActiveIndex(filtered.length - 1);
        break;
      case "PageDown":
        e.preventDefault();
        setActiveIndex((i) => Math.min(i + 5, filtered.length - 1));
        break;
      case "PageUp":
        e.preventDefault();
        setActiveIndex((i) => Math.max(i - 5, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (filtered[activeIndex]) {
          onChange(filtered[activeIndex].id);
          setOpen(false);
          setQuery("");
        }
        break;
      case "Escape":
        e.preventDefault();
        setOpen(false);
        setQuery("");
        break;
    }
  };

  const handleSelect = (id: string) => {
    onChange(id);
    setOpen(false);
    setQuery("");
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Trigger / input */}
      <div
        className={cn(
          "flex items-center gap-2 border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] p-2.5 cursor-pointer min-h-[44px]",
          open && "border-[var(--brand-accent)]"
        )}
        onClick={() => { setOpen(true); if (autoFocusInput) inputRef.current?.focus(); }}
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-haspopup="listbox"
        aria-label={placeholder}
        tabIndex={0}
        onKeyDown={onKeyDown}
      >
        <Search className="h-4 w-4 shrink-0 text-[var(--fg-muted)]" aria-hidden="true" />
        {open ? (
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={selected ? selectedLabel : placeholder}
            className="font-body-bn w-full bg-transparent text-sm outline-none placeholder:text-[var(--fg-muted)]/70"
            autoFocus
            onKeyDown={onKeyDown}
          />
        ) : (
          <span className={cn("font-body-bn flex-1 truncate text-sm", !selected && "text-[var(--fg-muted)]/70")}>
            {selected ? selectedLabel : placeholder}
          </span>
        )}
        {/* Clear button */}
        {clearable && selected && !open && onClear && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onClear(); }}
            className="shrink-0 p-1 hover:bg-[var(--bg-muted-surface)] rounded"
            aria-label="Clear selection"
          >
            <X className="h-3.5 w-3.5 text-[var(--fg-muted)]" />
          </button>
        )}
        {/* Dropdown indicator */}
        <ChevronDown className={cn("h-4 w-4 shrink-0 text-[var(--fg-muted)] transition-transform", open && "rotate-180")} aria-hidden="true" />
      </div>

      {/* Results list - only when open. This IS the scroll container. */}
      {open && (
        <div
          ref={listRef}
          id={listId}
          role="listbox"
          className="jhamela-scroll absolute z-50 mt-1 max-h-60 w-full overflow-y-auto border-2 border-[var(--border-strong)] bg-[var(--bg-surface)] shadow-hard"
          style={{
            overscrollBehavior: "contain",
            touchAction: "pan-y",
            WebkitOverflowScrolling: "touch",
          }}
          onWheel={(e) => e.stopPropagation()}
        >
          {filtered.length === 0 ? (
            <div className="font-body-bn p-3 text-center text-sm text-[var(--fg-muted)]">
              {emptyText}
            </div>
          ) : (
            filtered.map((opt, i) => (
              <div
                key={opt.id}
                role="option"
                aria-selected={opt.id === value}
                className={cn(
                  "flex cursor-pointer items-center justify-between gap-2 border-b border-[var(--border-strong)]/15 px-3 py-2.5 text-sm transition-colors last:border-0",
                  i === activeIndex && "bg-[var(--bg-muted-surface)]",
                  opt.id === value && "bg-[var(--brand-accent)]/10"
                )}
                onClick={() => handleSelect(opt.id)}
                onMouseEnter={() => setActiveIndex(i)}
              >
                <div className="min-w-0 flex-1">
                  <div className="font-body-bn truncate font-semibold">
                    {locale === "bn" ? opt.labelBn : opt.labelEn}
                  </div>
                  {opt.sublabelBn && (
                    <div className="font-body-bn truncate text-xs text-[var(--fg-muted)]">
                      {locale === "bn" ? opt.sublabelBn : opt.sublabelEn}
                    </div>
                  )}
                </div>
                {opt.id === value && (
                  <Check className="h-4 w-4 shrink-0 text-[var(--brand-accent)]" aria-hidden="true" />
                )}
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
