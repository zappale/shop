import { ArrowRightIcon, MoonIcon, SparklesIcon, SunIcon } from "lucide-react";
import type { Metadata } from "next";

import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { shopConfig } from "@/lib/config";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";
import { STUDIO_SCENES } from "@/lib/studio/scenes";

export async function generateMetadata(): Promise<Metadata> {
  const title = "The Styling Studio · Virtual Try-On";
  const description =
    "Preview Zappale bracelet and ring stacks on the hand, or layer necklaces and earrings on the neck and ear in daylight and candlelight.";
  return {
    alternates: buildAlternates({ pathname: "/studio" }),
    description,
    openGraph: buildOpenGraph({
      description,
      title: `${title} | ${shopConfig.site.name}`,
      type: "website",
      url: "/studio",
    }),
    title,
  };
}

export default function StudioHubPage() {
  const studios = [STUDIO_SCENES.hand, STUDIO_SCENES["neck-ear"]];

  return (
    <Page className="pt-8 md:pt-14">
      <Container>
        <Sections className="gap-12 sm:gap-16">
          <header className="grid max-w-2xl gap-3">
            <p className="text-xs font-medium tracking-[0.18em] uppercase text-muted-foreground">
              Zappale Atelier · Interactive Styling
            </p>
            <h1 className="font-serif text-[clamp(2.5rem,5vw,4.5rem)] font-medium leading-[1.02] tracking-[-0.035em] text-foreground">
              The Styling Studio
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Preview how pieces layer together before you buy. Toggle individual rings, bracelets,
              earrings, and necklaces, compare finishes in warm daylight or evening candlelight, and
              add your complete look directly to your bag.
            </p>
          </header>

          <div className="grid gap-8 lg:grid-cols-2 lg:gap-10">
            {studios.map((studio) => (
              <Link
                key={studio.id}
                href={`/studio/${studio.id}`}
                className="group flex flex-col overflow-hidden rounded-[4px] border border-border bg-card transition-colors duration-300 hover:border-foreground/45"
              >
                <div className="relative aspect-[16/9] overflow-hidden bg-muted">
                  <Image
                    src={studio.preview}
                    alt={studio.title}
                    fill
                    unoptimized
                    sizes="(min-width: 1024px) 48vw, 100vw"
                    className="object-cover transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.035]"
                  />
                  <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-background/92 px-3 py-1 text-[11px] font-medium tracking-[0.1em] uppercase text-foreground backdrop-blur-sm">
                    <SparklesIcon className="size-3" aria-hidden="true" />
                    {studio.subtitle}
                  </span>
                </div>

                <div className="flex flex-1 flex-col gap-4 p-6 sm:p-8">
                  <div className="grid gap-2">
                    <h2 className="font-serif text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-[2.1rem]">
                      {studio.title}
                    </h2>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {studio.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {studio.pieces.map((piece) => (
                      <span
                        key={piece.id}
                        className="rounded-[2px] border border-border bg-background px-2.5 py-1 text-xs text-muted-foreground"
                      >
                        {piece.shortName}
                      </span>
                    ))}
                  </div>

                  <div className="mt-auto flex items-center justify-between border-t border-border pt-5 text-sm font-medium text-foreground">
                    <span className="inline-flex items-center gap-2 text-xs text-muted-foreground">
                      <SunIcon className="size-3.5" aria-hidden="true" />
                      <MoonIcon className="size-3.5" aria-hidden="true" />
                      Daylight &amp; Candlelight · {studio.pieces.length} fitted pieces
                    </span>
                    <span className="inline-flex items-center gap-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
                      Enter Studio
                      <ArrowRightIcon className="size-4" aria-hidden="true" />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </Sections>
      </Container>
    </Page>
  );
}
