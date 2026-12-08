import type { MetadataRoute } from "next";
import { profile } from "@/data/profile";

export const dynamic = "force-static";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: profile.name,
    short_name: "Gabriel P.",
    description:
      "Portfólio de Gabriel Pimentel — Dados, automação e desenvolvimento web com Python, SQL, Power BI e Next.js.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    orientation: "portrait-primary",
    background_color: "#09090b",
    theme_color: "#09090b",
    lang: "pt-BR",
    icons: [
      {
        src: "/icon-192.png",
        sizes: "192x192",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-maskable-512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
    shortcuts: [
      { name: "Projetos", short_name: "Projetos", url: "/#projetos" },
      { name: "Experiência", short_name: "Experiência", url: "/#experiencia" },
      { name: "Contato", short_name: "Contato", url: "/#contato" },
    ],
  };
}
