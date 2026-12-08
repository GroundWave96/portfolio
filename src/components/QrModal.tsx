"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Share2, UserPlus, X } from "lucide-react";
import { SITE_URL, profile } from "@/data/profile";
import { useLanguage } from "@/i18n/LanguageProvider";
import { OPEN_QR_EVENT } from "@/lib/sections";
import { downloadVCard, useShare } from "@/lib/contactActions";
import { encodeQr } from "@/lib/qr";
import { Logo } from "./Logo";

/** Modal with a scannable QR code for the portfolio + quick vCard and share actions. */
export function QrModal() {
  const { t } = useLanguage();
  const share = useShare();
  const [open, setOpen] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const returnTo = useRef<HTMLElement | null>(null);

  const show = useCallback(() => {
    returnTo.current = document.activeElement as HTMLElement | null;
    setOpen(true);
  }, []);

  const close = useCallback(() => {
    setOpen(false);
    returnTo.current?.focus?.({ preventScroll: true });
  }, []);

  useEffect(() => {
    window.addEventListener(OPEN_QR_EVENT, show);
    return () => window.removeEventListener(OPEN_QR_EVENT, show);
  }, [show]);

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, close]);

  const { size, path } = useMemo(() => {
    const matrix = encodeQr(SITE_URL);
    const n = matrix.length;
    const quiet = 3;
    const cmds: string[] = [];
    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        if (matrix[r][c]) cmds.push(`M${c + quiet},${r + quiet}h1v1h-1z`);
      }
    }
    return { size: n + quiet * 2, path: cmds.join("") };
  }, []);

  const host = SITE_URL.replace(/^https?:\/\//, "");

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-80 flex items-center justify-center p-4"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.18 }}
        >
          <div className="absolute inset-0 bg-black/75 backdrop-blur-sm" onClick={close} aria-hidden />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-labelledby="qr-modal-title"
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.97 }}
            transition={{ type: "spring", stiffness: 360, damping: 32 }}
            className="relative flex w-full max-w-sm flex-col items-center gap-5 rounded-3xl border border-white/10 bg-zinc-950/95 p-6 text-center shadow-2xl backdrop-blur-xl"
          >
            <button
              ref={closeRef}
              type="button"
              onClick={close}
              aria-label={t.actions.close}
              className="glass absolute top-4 right-4 flex size-9 items-center justify-center rounded-full text-zinc-300 transition-colors hover:text-white"
            >
              <X className="size-4" />
            </button>

            <Logo className="mt-1 h-5 w-auto text-zinc-200" />

            <div className="flex flex-col gap-1">
              <h2 id="qr-modal-title" className="text-xl font-semibold tracking-tight text-zinc-50">
                {t.contact.qr_title}
              </h2>
              <p className="text-sm text-pretty text-zinc-400">{t.contact.qr_subtitle}</p>
            </div>

            <div className="w-full max-w-[232px] rounded-2xl bg-white p-3 shadow-[0_20px_50px_-15px_rgba(0,0,0,0.8)]">
              <svg
                viewBox={`0 0 ${size} ${size}`}
                className="h-auto w-full"
                role="img"
                aria-label={`QR Code ${host}`}
                shapeRendering="crispEdges"
              >
                <rect width={size} height={size} fill="#ffffff" />
                <path d={path} fill="#09090b" />
              </svg>
            </div>

            <p className="font-mono text-xs text-zinc-500">{host}</p>

            <div className="flex w-full flex-col gap-2 sm:flex-row">
              <button
                type="button"
                onClick={downloadVCard}
                className="flex h-10 flex-1 items-center justify-center gap-2 rounded-full bg-zinc-100 px-4 text-sm font-semibold text-zinc-950 transition-[transform,background-color] hover:bg-white active:scale-[0.97]"
              >
                <UserPlus className="size-4" aria-hidden />
                {t.contact.vcard}
              </button>
              <button
                type="button"
                onClick={() => share({ title: profile.name, url: SITE_URL })}
                className="glass flex h-10 flex-1 items-center justify-center gap-2 rounded-full px-4 text-sm font-medium text-zinc-200 transition-[transform,background-color] hover:bg-zinc-800/60 active:scale-[0.97]"
              >
                <Share2 className="size-4" aria-hidden />
                {t.actions.share}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
