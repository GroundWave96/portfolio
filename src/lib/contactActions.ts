"use client";

import { useCallback } from "react";
import { SITE_URL, profile } from "@/data/profile";
import { useLanguage } from "@/i18n/LanguageProvider";
import { useToast } from "@/components/providers/ToastProvider";

/** Builds a vCard 3.0 string so phones can save the contact with one tap. */
export function buildVCard() {
  return [
    "BEGIN:VCARD",
    "VERSION:3.0",
    `N:Pimentel;Gabriel;Henrique Ferreira;;`,
    `FN:${profile.name}`,
    `ORG:${profile.current.company}`,
    "TITLE:Analista de Projetos · Dados, Automação e Web",
    `TEL;TYPE=CELL,VOICE:+${profile.phone}`,
    `EMAIL;TYPE=INTERNET:${profile.email}`,
    `URL:${SITE_URL}`,
    `ADR;TYPE=HOME:;;Santo André;SP;;Brasil`,
    `X-SOCIALPROFILE;TYPE=linkedin:${profile.links.linkedin}`,
    `X-SOCIALPROFILE;TYPE=github:${profile.links.github}`,
    "END:VCARD",
  ].join("\r\n");
}

/** Downloads Gabriel's vCard (.vcf) file. */
export function downloadVCard() {
  const blob = new Blob([buildVCard()], { type: "text/vcard;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "Gabriel-Pimentel.vcf";
  document.body.appendChild(a);
  a.click();
  a.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/** Uses the native Web Share sheet when available, otherwise copies the URL and shows a toast. */
export function useShare() {
  const { t } = useLanguage();
  const toast = useToast();

  return useCallback(
    async (opts?: { title?: string; text?: string; url?: string }) => {
      const url = opts?.url ?? window.location.href;
      const title = opts?.title ?? document.title;
      const text = opts?.text;

      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        try {
          await navigator.share({ title, text, url });
          return;
        } catch (err) {
          // User cancelled the native share sheet — do not show an error or copy toast.
          if (err instanceof DOMException && err.name === "AbortError") return;
        }
      }

      try {
        await navigator.clipboard.writeText(url);
        toast(t.actions.link_copied);
      } catch {
        toast(url);
      }
    },
    [t, toast],
  );
}
