"use client";

import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import { X } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageProvider";
import { projects, type ProjectId } from "@/data/projects";
import { SectionHeading } from "@/components/SectionHeading";
import { Reveal } from "@/components/Reveal";
import { ProjectCard } from "@/components/projects/ProjectCard";
import { ProjectModal } from "@/components/projects/ProjectModal";
import { FILTER_PROJECTS_EVENT, OPEN_PROJECT_EVENT } from "@/lib/sections";

type FilterKind = "all" | "own" | "client";
const FILTERS: FilterKind[] = ["all", "own", "client"];

function matchesStack(stack: string[], skill: string) {
  const needle = skill.toLowerCase();
  return stack.some((s) => s.toLowerCase().includes(needle) || needle.includes(s.toLowerCase()));
}

export function Projects() {
  const { t } = useLanguage();
  const [openId, setOpenId] = useState<ProjectId | null>(null);
  const [kind, setKind] = useState<FilterKind>("all");
  const [stackFilter, setStackFilter] = useState<string | null>(null);
  const close = useCallback(() => setOpenId(null), []);

  // The command palette can open a project directly; About skill pills can filter by tech.
  useEffect(() => {
    const onOpen = (e: Event) => setOpenId((e as CustomEvent<ProjectId>).detail);
    const onFilter = (e: Event) => {
      const skill = (e as CustomEvent<string>).detail;
      setKind("all");
      setStackFilter(skill);
    };
    window.addEventListener(OPEN_PROJECT_EVENT, onOpen);
    window.addEventListener(FILTER_PROJECTS_EVENT, onFilter);
    return () => {
      window.removeEventListener(OPEN_PROJECT_EVENT, onOpen);
      window.removeEventListener(FILTER_PROJECTS_EVENT, onFilter);
    };
  }, []);

  const visible = stackFilter ? projects.filter((p) => matchesStack(p.stack, stackFilter)) : projects;
  const own = visible.filter((p) => p.kind === "own");
  const client = visible.filter((p) => p.kind === "client");
  const showOwn = (kind === "all" || kind === "own") && own.length > 0;
  const showClient = (kind === "all" || kind === "client") && client.length > 0;

  // A featured client project gets a full-width card; the rest share a two-column grid.
  const clientFeatured = client.filter((p) => p.featured);
  const clientGrid = client.filter((p) => !p.featured);
  const openProject = projects.find((p) => p.id === openId) ?? null;

  const filterLabels: Record<FilterKind, string> = {
    all: t.projects.filter_all,
    own: t.projects.own,
    client: t.projects.client,
  };
  const filterCounts: Record<FilterKind, number> = {
    all: visible.length,
    own: own.length,
    client: client.length,
  };

  return (
    <section id="projetos" className="px-4 py-24 sm:px-6 sm:py-32">
      <div className="mx-auto max-w-5xl">
        <SectionHeading eyebrow={t.projects.eyebrow} title={t.projects.title}>
          {t.projects.subtitle}
        </SectionHeading>

        <Reveal className="mb-10 flex flex-wrap items-center gap-3">
          <div
            role="group"
            aria-label={t.projects.filter_label}
            className="inline-flex flex-wrap rounded-full border border-white/[0.07] bg-zinc-900/40 p-1"
          >
            {FILTERS.map((id) => {
              const active = kind === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setKind(id)}
                  className={`relative rounded-full px-3.5 py-1.5 text-xs font-medium transition-colors sm:px-4 sm:text-sm ${
                    active ? "text-zinc-950" : "text-zinc-400 hover:text-zinc-100"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="projects-filter"
                      className="absolute inset-0 rounded-full bg-zinc-100"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                    />
                  )}
                  <span className="relative">
                    {filterLabels[id]}{" "}
                    <span className={`font-mono text-[11px] ${active ? "text-zinc-500" : "text-zinc-600"}`}>
                      {filterCounts[id]}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>

          {stackFilter && (
            <button
              type="button"
              onClick={() => setStackFilter(null)}
              className="glass inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 font-mono text-xs text-zinc-200 transition-colors hover:text-white"
            >
              <span>{stackFilter}</span>
              <X className="size-3.5 text-zinc-400" aria-hidden />
            </button>
          )}
        </Reveal>

        {showOwn && (
          <>
            {kind === "all" && <h3 className="eyebrow mb-4">{t.projects.own}</h3>}
            <div className="flex flex-col gap-5">
              {own.map((p, i) => (
                <Reveal key={p.id} delay={0.05}>
                  <ProjectCard project={p} variant={p.featured ? "featured" : "compact"} reverse={i % 2 === 1} onOpen={() => setOpenId(p.id)} />
                </Reveal>
              ))}
            </div>
          </>
        )}

        {showClient && (
          <>
            {kind === "all" && (
              <h3 className={`eyebrow mb-4 ${showOwn ? "mt-14" : ""}`}>{t.projects.client}</h3>
            )}
            <div className="flex flex-col gap-5">
              {clientFeatured.map((p) => (
                <Reveal key={p.id} delay={0.05}>
                  <ProjectCard project={p} variant="featured" onOpen={() => setOpenId(p.id)} />
                </Reveal>
              ))}
            </div>
            {clientGrid.length > 0 && (
              <div className={`grid gap-5 md:grid-cols-2 ${clientFeatured.length ? "mt-5" : ""}`}>
                {clientGrid.map((p, i) => (
                  <Reveal key={p.id} delay={i * 0.08} className="h-full">
                    <ProjectCard project={p} onOpen={() => setOpenId(p.id)} />
                  </Reveal>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <ProjectModal project={openProject} onClose={close} />
    </section>
  );
}
