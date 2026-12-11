"use client";

import { Check, X, AlertCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ToastMessage {
  id: number;
  message: string;
  tone?: "success" | "error";
}

export function Toast({
  toast,
  onDismiss,
}: {
  toast: ToastMessage | null;
  onDismiss: () => void;
}) {
  if (!toast) return null;

  return (
    <div
      className="animate-toast-in fixed bottom-20 left-1/2 z-[120] flex -translate-x-1/2 items-center gap-2.5 rounded-full border border-white/10 bg-[#0f172a] py-2.5 pr-2.5 pl-4 text-white shadow-[0_16px_50px_-15px_rgba(15,23,42,0.45)] md:bottom-6"
      role="status"
      aria-live="polite"
    >
      <span
        className={cn(
          "flex size-5 items-center justify-center rounded-full",
          toast.tone === "error" ? "bg-[#b91c1c]" : "bg-[#16a34a]",
        )}
      >
        {toast.tone === "error" ? (
          <AlertCircle className="size-3" strokeWidth={2.2} />
        ) : (
          <Check className="size-3" strokeWidth={2.4} />
        )}
      </span>
      <span className="text-[12.5px] font-medium">{toast.message}</span>
      <button
        type="button"
        onClick={onDismiss}
        className="ml-1 flex size-6 items-center justify-center rounded-full text-white/55 transition-colors hover:bg-white/10 hover:text-white"
        aria-label="Dismiss notification"
      >
        <X className="size-3" strokeWidth={2} />
      </button>
    </div>
  );
}
