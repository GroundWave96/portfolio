"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";

interface ImageLightboxProps {
  images: string[];
  alts: string[];
  index: number | null;
  onChange: (index: number | null) => void;
}

/** Fullscreen screenshot viewer with keyboard (← / → / Esc) and touch-friendly controls. */
export function ImageLightbox({ images, alts, index, onChange }: ImageLightboxProps) {
  const { t } = useLanguage();
  const closeRef = useRef<HTMLButtonElement>(null);
  const open = index !== null;
  const count = images.length;

  useEffect(() => {
    if (!open || index === null) return;
    const returnTo = document.activeElement as HTMLElement | null;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        onChange(null);
      } else if (e.key === "ArrowRight" && count > 1) {
        e.preventDefault();
        onChange((index + 1) % count);
      } else if (e.key === "ArrowLeft" && count > 1) {
        e.preventDefault();
        onChange((index - 1 + count) % count);
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => {
      window.removeEventListener("keydown", onKey, true);
      document.body.style.overflow = prevOverflow;
      returnTo?.focus?.({ preventScroll: true });
    };
  }, [open, index, count, onChange]);

  return (
    <AnimatePresence>
      {open && index !== null && (
        <motion.div
          role="dialog"
          aria-modal="true"
          aria-label={alts[index] ?? t.actions.zoom_image}
          className="fixed inset-0 z-90 flex flex-col items-center justify-center p-4 sm:p-8"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-black/90 backdrop-blur-md" onClick={() => onChange(null)} aria-hidden />

          <div
            className="pointer-events-none absolute inset-x-0 top-0 z-10 flex items-center justify-between px-4 sm:px-6"
            style={{ paddingTop: "calc(env(safe-area-inset-top, 0px) + 1rem)" }}
          >
            <span className="glass pointer-events-auto rounded-full px-3 py-1.5 font-mono text-xs text-zinc-300 tabular-nums">
              {index + 1} / {count}
            </span>
            <button
              ref={closeRef}
              type="button"
              onClick={() => onChange(null)}
              aria-label={t.actions.close}
              className="glass pointer-events-auto flex size-10 items-center justify-center rounded-full text-zinc-200 transition-colors hover:text-white"
            >
              <X className="size-4" />
            </button>
          </div>

          {count > 1 && (
            <>
              <button
                type="button"
                onClick={() => onChange((index - 1 + count) % count)}
                aria-label={t.actions.prev_image}
                className="glass absolute top-1/2 left-3 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-zinc-200 transition-colors hover:text-white sm:left-6 sm:size-11"
              >
                <ChevronLeft className="size-5" />
              </button>
              <button
                type="button"
                onClick={() => onChange((index + 1) % count)}
                aria-label={t.actions.next_image}
                className="glass absolute top-1/2 right-3 z-10 flex size-10 -translate-y-1/2 items-center justify-center rounded-full text-zinc-200 transition-colors hover:text-white sm:right-6 sm:size-11"
              >
                <ChevronRight className="size-5" />
              </button>
            </>
          )}

          <motion.figure
            key={images[index]}
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.22 }}
            className="relative z-0 flex max-h-[82svh] max-w-6xl flex-col items-center gap-3"
          >
            {/* eslint-disable-next-line @next/next/no-img-element -- static export full-res webp */}
            <img
              src={images[index]}
              alt={alts[index] ?? ""}
              width={1440}
              height={810}
              className="max-h-[75svh] w-auto rounded-2xl border border-white/10 object-contain shadow-2xl"
            />
            {alts[index] && (
              <figcaption className="max-w-2xl text-center text-sm text-zinc-300">{alts[index]}</figcaption>
            )}
          </motion.figure>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
