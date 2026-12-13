import { useEffect, useRef } from "react";

const FOCUSABLE_SELECTOR = [
  "a[href]",
  "button:not([disabled])",
  "input:not([disabled])",
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
].join(", ");

function focusableElements(container: HTMLElement): HTMLElement[] {
  return Array.from(container.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (element) => element.getClientRects().length > 0 && !element.hasAttribute("disabled"),
  );
}

/**
 * Modal-dialog behaviour for the hand-rolled dialogs (mode chooser,
 * upgrade, client confirmation, delete-history): moves focus into the
 * dialog on open, traps Tab/Shift+Tab inside it, closes on Escape via
 * `onClose`, and returns focus to the element that had it before the
 * dialog opened. Pair with `role="dialog"`/`role="alertdialog"` and
 * `aria-modal="true"` on the element the returned ref is attached to.
 *
 * Initial focus goes to a `[data-autofocus]` element when present,
 * otherwise the first focusable element, otherwise the dialog itself
 * (give it `tabIndex={-1}`).
 */
export function useModalDialog<T extends HTMLElement>(
  open: boolean,
  onClose: () => void,
  options?: { lockScroll?: boolean },
) {
  const dialogRef = useRef<T | null>(null);
  const onCloseRef = useRef(onClose);
  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);
  const lockScroll = options?.lockScroll ?? false;

  useEffect(() => {
    if (!open) return;
    const container = dialogRef.current;
    if (!container) return;

    const previouslyFocused =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;

    const initial =
      container.querySelector<HTMLElement>("[data-autofocus]") ??
      focusableElements(container)[0] ??
      container;
    initial.focus();

    const previousOverflow = document.body.style.overflow;
    if (lockScroll) document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !container) return;
      const focusable = focusableElements(container);
      if (focusable.length === 0) {
        event.preventDefault();
        container.focus();
        return;
      }
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;
      if (event.shiftKey) {
        if (active === first || active === container || !container.contains(active)) {
          event.preventDefault();
          last.focus();
        }
      } else if (active === last || !container.contains(active)) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener("keydown", onKeyDown, true);
    return () => {
      document.removeEventListener("keydown", onKeyDown, true);
      if (lockScroll) document.body.style.overflow = previousOverflow;
      if (previouslyFocused && document.contains(previouslyFocused)) {
        previouslyFocused.focus();
      }
    };
  }, [open, lockScroll]);

  return dialogRef;
}
