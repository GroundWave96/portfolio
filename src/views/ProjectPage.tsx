"use client";

import { useState, type CSSProperties } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check, Maximize2, Share2 } from "lucide-react";
import { Header } from "@/components/Header";
import { SplashScreen } from "@/components/SplashScreen";
import { CommandPalette } from "@/components/CommandPalette";
import { QrModal } from "@/components/QrModal";
import { Footer } from "@/components/Footer";
import { LangSuggest } from "@/components/LangSuggest";
import { Reveal } from "@/components/Reveal";
import { BrowserFrame } from "@/components/projects/BrowserFrame";
import { ImageLightbox } from "@/components/projects/ImageLightbox";
import { SITE_URL, profile } from "@/data/profile";
import { projectBySlug, projects } from "@/data/projects";
import { useLanguage } from "@/i18n/LanguageProvider";
import { homePath, projectPath } from "@/lib/i18nPaths";
import { screenshotSrcSet } from "@/lib/images";
import { useShare } from "@/lib/contactActions";

/** Standalone page for one project: every screenshot, the challenge and what was built. */
export function ProjectPage({ slug }: { slug: string }) {
  const { t, lang } = useLanguage();
  const share = useShare();
  const [lightbox, setLightbox] = useState<number | null>(null);
  const project = projectBySlug(slug)!;
  const copy = t.projects.items[project.id];
  const index = projects.indexOf(project);
  const next = projects[(index + 1) % projects.length];
  const nextCopy = t.projects.items[next.id];
  const pageUrl = `${SITE_URL}${projectPath(lang, project.slug)}`;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        name: copy.title,
        description: copy.summary,
        url: project.links.live ?? pageUrl,
        applicationCategory: "WebApplication",
        operatingSystem: "Any",
        image: `${SITE_URL}${project.images[0]}`,
        datePublished: String(project.year),
        author: { "@type": "Person", name: profile.fullName, url: SITE_URL },
        keywords: project.stack.join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: t.nav.home, item: `${SITE_URL}${homePath(lang)}` },
          { "@type": "ListItem", position: 2, name: t.nav.projects, item: `${SITE_URL}${homePath(lang)}#projetos` },
          { "@type": "ListItem", position: 3, name: copy.title, item: pageUrl },
        ],
      },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
      />
      <SplashScreen />
      <Header onHome={false} />
      <CommandPalette />
      <QrModal />

      <main
        id="top"
        className="px-4 pt-32 pb-24 sm:px-6 sm:pt-36"
        style={{ "--accent": project.accent } as CSSProperties}
      >
        <article className="mx-auto flex max-w-5xl flex-col gap-14">
          <header className="flex flex-col gap-6">
            <Reveal>
              <Link
                href={`${homePath(lang)}#projetos`}
                className="inline-flex items-center gap-2 text-sm text-zinc-500 transition-colors hover:text-zinc-200"
              >
                <ArrowLeft className="size-4" aria-hidden />
                {t.projects.page.back}
              </Link>
            </Reveal>
            <Reveal delay={0.05} className="flex flex-col gap-4">
              <span className="eyebrow">
                {copy.context} · {project.year}
              </span>
              <h1 className="text-4xl font-semibold tracking-tight text-balance text-zinc-50 sm:text-6xl">{copy.title}</h1>
              <p className="max-w-2xl text-lg text-pretty text-zinc-400">{copy.summary}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2.5">
                {project.links.live && (
                  <a
                    href={project.links.live}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-11 w-fit items-center gap-2 rounded-full bg-zinc-100 px-6 text-sm font-semibold text-zinc-950 transition-[transform,background-color] hover:bg-white active:scale-[0.97]"
                  >
                    {t.actions.open_site}
                    <ArrowUpRight className="size-4" aria-hidden />
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => share({ title: copy.title, text: copy.summary, url: pageUrl })}
                  className="glass inline-flex h-11 items-center gap-2 rounded-full px-5 text-sm font-medium text-zinc-200 transition-[transform,background-color] hover:bg-zinc-800/60 active:scale-[0.97]"
                >
                  <Share2 className="size-4" aria-hidden />
                  {t.actions.share}
                </button>
              </div>
            </Reveal>
          </header>

          <Reveal delay={0.1}>
            <div
              className="rounded-3xl p-2 sm:p-3"
              style={{ background: "radial-gradient(80% 60% at 50% 0%, color-mix(in srgb, var(--accent) 18%, transparent), transparent 70%)" }}
            >
              <BrowserFrame
                images={project.images}
                alts={copy.alts}
                url={project.links.live}
                interval={6000}
                large
                keyboard={lightbox === null}
                onZoom={setLightbox}
                priority
                sizes="(min-width: 1024px) 1000px, 100vw"
              />
            </div>
          </Reveal>

          <div className="grid gap-12 md:grid-cols-[1fr_1.3fr]">
            <Reveal className="flex flex-col gap-3">
              <h2 className="eyebrow">{t.projects.labels.challenge}</h2>
              <p className="leading-relaxed text-pretty text-zinc-300">{copy.challenge}</p>
              <h2 className="eyebrow mt-8">{t.projects.labels.stack}</h2>
              <ul className="flex flex-wrap gap-1.5">
                {project.stack.map((s) => (
                  <li key={s} className="tag">
                    {s}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.08} className="flex flex-col gap-4">
              <h2 className="eyebrow">{t.projects.labels.highlights}</h2>
              <ul className="flex flex-col gap-4">
                {copy.highlights.map((h) => (
                  <li key={h} className="flex gap-3 leading-relaxed text-zinc-300">
                    <Check className="mt-1 size-4 shrink-0" style={{ color: project.accent }} aria-hidden />
                    <span className="text-pretty">{h}</span>
                  </li>
                ))}
              </ul>
            </Reveal>
          </div>

          <section aria-labelledby="screens" className="flex flex-col gap-5">
            <h2 id="screens" className="eyebrow">
              {t.projects.page.screens}
            </h2>
            <div className="grid gap-5 md:grid-cols-2">
              {project.images.map((src, i) => (
                <Reveal
                  key={src}
                  delay={(i % 2) * 0.06}
                  // An odd count leaves the last screen alone in its row: let it span both columns.
                  className={project.images.length % 2 === 1 && i === project.images.length - 1 ? "md:col-span-2" : undefined}
                >
                  <figure className="flex flex-col gap-2.5">
                    <button
                      type="button"
                      onClick={() => setLightbox(i)}
                      aria-label={`${t.actions.zoom_image}: ${copy.alts[i] ?? ""}`}
                      className="group/shot relative block w-full overflow-hidden rounded-xl border border-white/10 bg-zinc-900 text-left transition-colors hover:border-white/20"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element -- static export, images are pre-sized webp */}
                      <img
                        src={src}
                        srcSet={screenshotSrcSet(src)}
                        sizes={project.images.length % 2 === 1 && i === project.images.length - 1 ? "(min-width: 1024px) 1000px, 100vw" : "(min-width: 768px) 500px, 100vw"}
                        alt={copy.alts[i] ?? ""}
                        width={1440}
                        height={810}
                        loading="lazy"
                        decoding="async"
                        className="aspect-video w-full object-cover object-top transition-transform duration-500 group-hover/shot:scale-[1.015]"
                      />
                      <span
                        aria-hidden
                        className="glass absolute right-2.5 bottom-2.5 flex size-8 items-center justify-center rounded-full text-zinc-200 opacity-0 transition-opacity group-hover/shot:opacity-100"
                      >
                        <Maximize2 className="size-3.5" />
                      </span>
                    </button>
                    <figcaption className="text-sm text-zinc-500">{copy.alts[i]}</figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </section>

          <Reveal>
            <Link
              href={projectPath(lang, next.slug)}
              className="group grid items-center gap-5 rounded-3xl border border-white/[0.07] bg-zinc-900/30 p-4 transition-colors hover:border-white/[0.14] sm:grid-cols-[1fr_280px] sm:p-6"
            >
              <div className="flex flex-col gap-2">
                <span className="eyebrow">{t.projects.page.next}</span>
                <span className="flex items-center gap-2 text-2xl font-semibold tracking-tight text-zinc-50">
                  {nextCopy.title}
                  <ArrowRight className="size-5 transition-transform group-hover:translate-x-1" aria-hidden />
                </span>
                <span className="text-sm text-pretty text-zinc-400">{nextCopy.summary}</span>
              </div>
              {/* eslint-disable-next-line @next/next/no-img-element -- static export */}
              <img
                src={next.images[0].replace(/\.webp$/, "-720.webp")}
                alt=""
                width={720}
                height={405}
                loading="lazy"
                className="aspect-video w-full rounded-xl border border-white/10 object-cover object-top"
              />
            </Link>
          </Reveal>
        </article>
      </main>

      <ImageLightbox images={project.images} alts={copy.alts} index={lightbox} onChange={setLightbox} />
      <Footer />
      <LangSuggest />
    </>
  );
}
