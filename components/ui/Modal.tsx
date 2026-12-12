"use client";

import {
  useEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Modal({
  open,
  onClose,
  title,
  description,
  icon,
  children,
  className,
  panelStyle,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  children: ReactNode;
  className?: string;
  panelStyle?: CSSProperties;
  footer?: ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!open) return;

    previousFocus.current =
      document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    const frame = window.requestAnimationFrame(() => panelRef.current?.focus());

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;
      window.cancelAnimationFrame(frame);
      previousFocus.current?.focus?.();
    };
  }, [open, onClose]);

  if (!mounted || !open) return null;

  return createPortal(
    <div className="fixed inset-0 z-[100] flex items-end justify-center p-0 sm:items-center sm:p-6">
      <button
        type="button"
        aria-label="Close dialog"
        className="animate-overlay-in absolute inset-0 cursor-default bg-[#0f172a]/50 backdrop-blur-[2px]"
        onClick={onClose}
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label={title}
        tabIndex={-1}
        style={panelStyle}
        className={cn(
          "animate-modal-in relative z-10 max-h-[92dvh] w-full overflow-y-auto rounded-t-2xl border border-line bg-shell shadow-2xl outline-none sm:max-w-lg sm:rounded-2xl",
          className,
        )}
      >
        <header className="flex items-start justify-between gap-5 border-b border-line px-5 py-5 sm:px-6">
          <div className="flex min-w-0 items-start gap-3.5">
            {icon && (
              <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-line bg-white text-rust">
                {icon}
              </div>
            )}
            <div className="min-w-0">
              <h2 className="text-[17px] font-semibold tracking-[-0.015em] text-ink">{title}</h2>
              {description && (
                <div className="mt-1 text-[13px] leading-relaxed text-muted">{description}</div>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="icon-button -mt-1 -mr-1 shrink-0"
            aria-label="Close"
          >
            <X className="size-4" strokeWidth={1.8} />
          </button>
        </header>

        <div>{children}</div>

        {footer && (
          <footer className="flex items-center justify-end gap-2 border-t border-line bg-[#f8fafc] px-5 py-4 sm:px-6">
            {footer}
          </footer>
        )}
      </div>
    </div>,
    document.body,
  );
}
