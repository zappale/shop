import type { Metadata } from "next";

import { StudioPageShell } from "@/components/studio/studio-page-shell";
import { shopConfig } from "@/lib/config";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";
import { STUDIO_SCENES } from "@/lib/studio/scenes";

export async function generateMetadata(): Promise<Metadata> {
  const scene = STUDIO_SCENES.hand;
  const title = `${scene.title} | Virtual Try-On`;
  return {
    alternates: buildAlternates({ pathname: "/studio/hand" }),
    description: scene.description,
    openGraph: buildOpenGraph({
      description: scene.description,
      title: `${title} | ${shopConfig.site.name}`,
      type: "website",
      url: "/studio/hand",
    }),
    title,
  };
}

export default function HandStudioPage() {
  return <StudioPageShell studioId="hand" />;
}
