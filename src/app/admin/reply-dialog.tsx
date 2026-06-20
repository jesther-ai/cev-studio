"use client";

import { useCallback, useEffect, useRef, useState } from "react";

import { Send, X } from "lucide-react";

import type { Submission } from "@/lib/types";
import { cn } from "@/lib/utils";

type Props = {
  /** The submission being replied to. */
  submission: Submission;
  /** Close the dialog. */
  onClose: () => void;
};

/**
 * Reply-via-email popup. Design only — the box and the text. The Send button
 * is intentionally inert for now; wiring it to an actual mail transport (or a
 * mailto: handoff) comes later.
 */
export function ReplyDialog({ submission, onClose }: Props) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const closeTimerRef = useRef<number | null>(null);
  const closingRef = useRef(false);
  const [visible, setVisible] = useState(false);

  const requestClose = useCallback(() => {
    if (closingRef.current) return;
    closingRef.current = true;
    setVisible(false);
    const closeDelay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 360;
    closeTimerRef.current = window.setTimeout(onClose, closeDelay);
  }, [onClose]);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    const openFrame = window.requestAnimationFrame(() => {
      setVisible(true);
      textareaRef.current?.focus();
    });

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") requestClose();
    }
    document.addEventListener("keydown", onKey);

    // Stop the page behind the dialog from scrolling while it's open.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      window.cancelAnimationFrame(openFrame);
      if (closeTimerRef.current) window.clearTimeout(closeTimerRef.current);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
      previouslyFocused?.focus();
    };
  }, [requestClose]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reply-dialog-title"
    >
      {/* Backdrop — clicking it dismisses the dialog. */}
      <button
        type="button"
        aria-label="Close"
        onClick={requestClose}
        className={cn(
          "bg-bg/70 absolute inset-0 transition-[opacity,backdrop-filter] duration-300 ease-out",
          visible ? "opacity-100 backdrop-blur-sm" : "opacity-0 backdrop-blur-none",
        )}
      />

      <div
        className={cn(
          "border-border bg-surface relative w-full max-w-lg rounded-2xl border p-6 shadow-2xl will-change-transform",
          "transition-[opacity,transform] duration-[360ms] [transition-timing-function:cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none",
          visible ? "translate-y-0 scale-100 opacity-100" : "translate-y-4 scale-[0.96] opacity-0",
        )}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <h2 id="reply-dialog-title" className="text-fg text-lg font-semibold">
              Reply via email
            </h2>
            <p className="text-muted mt-1 text-sm">
              To <span className="text-lime">{submission.email}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            className="text-muted hover:text-fg focus-visible:outline-lime -mr-1 rounded-full p-1 transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <X className="size-4" aria-hidden="true" />
          </button>
        </div>

        <textarea
          ref={textareaRef}
          rows={6}
          placeholder={`Write your reply to ${submission.name}…`}
          className={cn(
            "text-fg placeholder:text-olive border-border bg-surface/60 mt-4 w-full resize-none rounded-xl border px-4 py-3 text-sm",
            "focus:border-lime/60 focus:ring-lime/60 transition-[border-color,box-shadow] duration-300 focus:ring-2 focus:outline-none",
          )}
        />

        <div className="mt-5 flex justify-end gap-3">
          <button
            type="button"
            onClick={requestClose}
            className="border-border text-muted hover:text-fg hover:border-olive focus-visible:outline-lime inline-flex items-center rounded-full border px-4 py-2 text-sm transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            Cancel
          </button>
          <button
            type="button"
            className="bg-lime text-bg hover:bg-lime-bright focus-visible:outline-lime inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <Send className="size-3.5" aria-hidden="true" />
            Send
          </button>
        </div>
      </div>
    </div>
  );
}
