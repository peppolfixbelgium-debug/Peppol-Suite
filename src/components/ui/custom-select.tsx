import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "@/lib/utils";

export type CustomSelectOption = {
  value: string;
  label: string;
  disabled?: boolean;
};

type Props = {
  id?: string;
  value: string;
  onChange: (value: string) => void;
  options: CustomSelectOption[];
  /** Accessible name when there is no visible <label htmlFor> pointing at id. */
  ariaLabel?: string;
  placeholder?: string;
  className?: string;
  /** Extra classes for the trigger button (sizing/background overrides). */
  triggerClassName?: string;
  onFocus?: () => void;
  disabled?: boolean;
};

/**
 * Accessible custom dropdown (listbox pattern) replacing the native select element,
 * whose Android rendering looks dated and ignores the app theme.
 * Keyboard: ArrowUp/Down, Home/End, PageUp/PageDown, Enter/Space to
 * choose, Escape to close, Tab to close and move on, type-ahead by
 * first letters.
 */
export function CustomSelect({
  id,
  value,
  onChange,
  options,
  ariaLabel,
  placeholder,
  className,
  triggerClassName,
  onFocus,
  disabled = false,
}: Props) {
  const [open, setOpen] = useState(false);
  const [highlight, setHighlight] = useState(-1);
  const rootRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const typeahead = useRef<{ text: string; at: number }>({ text: "", at: 0 });
  const autoId = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const listboxId = `${id ?? autoId}-listbox`;

  const selectedIndex = options.findIndex((option) => option.value === value);
  const selected = selectedIndex >= 0 ? options[selectedIndex] : undefined;

  const close = () => {
    setOpen(false);
    setHighlight(-1);
  };

  const openMenu = (startAt?: number) => {
    if (disabled) return;
    setOpen(true);
    setHighlight(
      startAt ?? (selectedIndex >= 0 ? selectedIndex : options.findIndex((o) => !o.disabled)),
    );
  };

  const choose = (index: number) => {
    const option = options[index];
    if (!option || option.disabled) return;
    onChange(option.value);
    close();
  };

  const move = (from: number, delta: number) => {
    if (!options.length) return;
    let next = from;
    for (let step = 0; step < options.length; step += 1) {
      next = (next + delta + options.length) % options.length;
      if (!options[next].disabled) break;
    }
    setHighlight(next);
  };

  // Close on outside pointer down.
  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) close();
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [open]);

  // Keep the highlighted option in view inside the scrollable menu.
  useEffect(() => {
    if (!open || highlight < 0) return;
    listRef.current
      ?.querySelector<HTMLElement>(`[data-index="${highlight}"]`)
      ?.scrollIntoView({ block: "nearest" });
  }, [open, highlight]);

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (disabled) return;
    switch (event.key) {
      case "ArrowDown":
        event.preventDefault();
        if (!open) openMenu();
        else move(highlight, 1);
        break;
      case "ArrowUp":
        event.preventDefault();
        if (!open) openMenu();
        else move(highlight, -1);
        break;
      case "Home":
        if (open) {
          event.preventDefault();
          setHighlight(options.findIndex((o) => !o.disabled));
        }
        break;
      case "End":
        if (open) {
          event.preventDefault();
          for (let i = options.length - 1; i >= 0; i -= 1) {
            if (!options[i].disabled) {
              setHighlight(i);
              break;
            }
          }
        }
        break;
      case "PageDown":
        if (open) {
          event.preventDefault();
          move(highlight, 5);
        }
        break;
      case "PageUp":
        if (open) {
          event.preventDefault();
          move(highlight, -5);
        }
        break;
      case "Enter":
      case " ":
        event.preventDefault();
        if (!open) openMenu();
        else if (highlight >= 0) choose(highlight);
        break;
      case "Escape":
        if (open) {
          event.preventDefault();
          event.stopPropagation();
          close();
        }
        break;
      case "Tab":
        if (open) close();
        break;
      default: {
        if (event.key.length !== 1 || event.metaKey || event.ctrlKey || event.altKey) break;
        const now = Date.now();
        const text =
          now - typeahead.current.at < 700
            ? typeahead.current.text + event.key.toLowerCase()
            : event.key.toLowerCase();
        typeahead.current = { text, at: now };
        const match = options.findIndex(
          (option) => !option.disabled && option.label.toLowerCase().startsWith(text),
        );
        if (match >= 0) {
          if (!open) setOpen(true);
          setHighlight(match);
        }
      }
    }
  };

  return (
    <div ref={rootRef} onClick={(event) => event.preventDefault()} className={cn("relative min-w-0", className)}>
      <button
        type="button"
        id={id}
        disabled={disabled}
        aria-label={ariaLabel}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={listboxId}
        aria-activedescendant={open && highlight >= 0 ? `${listboxId}-${highlight}` : undefined}
        onFocus={onFocus}
        onClick={() => (open ? close() : openMenu())}
        onKeyDown={onKeyDown}
        className={cn(
          "flex min-h-11 w-full items-center justify-between gap-2 rounded-lg border border-border bg-surface px-3 py-2 text-left text-sm text-fg transition-colors",
          "hover:border-accent/50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent",
          open && "border-accent/60 ring-2 ring-accent/20",
          disabled && "cursor-not-allowed opacity-60",
          triggerClassName,
        )}
      >
        <span className={cn("min-w-0 truncate", !selected && "text-muted")}>
          {selected?.label ?? placeholder ?? ""}
        </span>
        <ChevronDown
          aria-hidden="true"
          className={cn("size-4 shrink-0 text-muted transition-transform", open && "rotate-180")}
        />
      </button>
      {open ? (
        <ul
          ref={listRef}
          id={listboxId}
          role="listbox"
          aria-label={ariaLabel}
          className="absolute inset-x-0 top-[calc(100%+6px)] z-50 max-h-64 min-w-44 overflow-y-auto rounded-xl border border-border bg-elevated p-1 shadow-soft"
        >
          {options.map((option, index) => {
            const isSelected = option.value === value;
            return (
              <li
                key={`${option.value}-${index}`}
                id={`${listboxId}-${index}`}
                data-index={index}
                role="option"
                aria-selected={isSelected}
                aria-disabled={option.disabled || undefined}
                onMouseEnter={() => !option.disabled && setHighlight(index)}
                onClick={() => choose(index)}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm",
                  index === highlight && "bg-accent-soft text-fg",
                  isSelected && "font-semibold text-accent",
                  option.disabled && "cursor-not-allowed text-muted opacity-60",
                )}
              >
                <span className="min-w-0 truncate">{option.label}</span>
                {isSelected ? <Check aria-hidden="true" className="size-4 shrink-0" /> : null}
              </li>
            );
          })}
        </ul>
      ) : null}
    </div>
  );
}
