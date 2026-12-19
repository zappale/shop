import {
  ArrowRightIcon,
  MoonIcon,
  ShieldCheckIcon,
  SparklesIcon,
  SunIcon,
  TruckIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { FeaturedCollections } from "@/components/collections/featured-collections";
import { ProductsGrid } from "@/components/product/products-grid";
import { ActionLink } from "@/components/ui/action-link";
import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { shopConfig } from "@/lib/config";
import { formatPrice } from "@/lib/money";
import { getProduct } from "@/lib/product/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";
import { STUDIO_SCENES } from "@/lib/studio/scenes";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Everyday Demi-Fine Jewelry & Virtual Try-On Studio";
  const description =
    "Discover sculptural rings, layering chains, delicate bracelets, and interactive virtual try-on studios at Zappale. Complimentary US standard shipping on orders $50+.";
  return {
    alternates: buildAlternates({ pathname: "/" }),
    description,
    openGraph: buildOpenGraph({
      description,
      title,
      type: "website",
      url: "/",
    }),
    title: `${title} | ${shopConfig.site.name}`,
  };
}

export default function HomePage() {
  const studios = [STUDIO_SCENES.hand, STUDIO_SCENES["neck-ear"]];

  return (
    <Page className="pt-0">
      <Sections className="gap-14 sm:gap-20 lg:gap-24">
        {/* Editorial Hero */}
        <Container>
          <section
            aria-labelledby="home-title"
            className="grid items-center gap-6 pt-6 sm:gap-8 md:grid-cols-[1fr_1.12fr] md:gap-10 md:py-10 lg:gap-16"
          >
            <div className="grid justify-items-start gap-4 md:py-8 lg:pl-4">
              <p className="text-[11px] font-medium tracking-[0.2em] uppercase text-muted-foreground">
                Zappale Atelier · Everyday Demi-Fine Jewelry
              </p>
              <h1
                id="home-title"
                className="font-serif text-[clamp(2.85rem,6vw,5.8rem)] font-medium leading-[0.98] tracking-[-0.038em] text-foreground"
              >
                Effortless shine,
                <br />
                <em className="font-normal">styled on you.</em>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Sculptural rings, layering chains, and delicate bracelets designed to move from warm
                morning sunlight to candlelit evening plans. Preview your pairing live before you
                buy.
              </p>
              <div className="flex w-full flex-wrap items-center gap-3 pt-2">
                <ActionLink href="/studio">
                  Enter Try-On Studio <ArrowRightIcon aria-hidden="true" />
                </ActionLink>
                <ActionLink href="/collections/all" secondary>
                  Shop All Jewelry
                </ActionLink>
              </div>
            </div>

            <Suspense fallback={<HeroShowcaseFallback />}>
              <LiveHeroShowcase />
            </Suspense>
          </section>

          <ul className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border py-4 md:mt-0 md:py-6">
            {[
              {
                Icon: SparklesIcon,
                detail: "Preview hand, neck & ear stacks in daylight or candlelight",
                label: "Virtual Try-On Studio",
              },
              {
                Icon: TruckIcon,
                detail: "$5.99 standard shipping under $50",
                label: "Free US shipping $50+",
              },
              {
                Icon: ShieldCheckIcon,
                detail: "PayPal Express & major cards via Shopify",
                label: "Secure Checkout",
              },
            ].map(({ Icon, label, detail }) => (
              <li
                key={label}
                className="flex flex-col items-center gap-2 px-1.5 text-center sm:flex-row sm:justify-center sm:px-3 sm:text-left"
              >
                <Icon className="size-4 shrink-0 sm:size-5" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium text-foreground sm:text-sm">{label}</p>
                  <p className="mt-0.5 hidden text-xs text-muted-foreground lg:block">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>

        {/* Interactive Virtual Try-On Studios Entry */}
        <Container>
          <section aria-labelledby="studio-section-heading" className="grid gap-7">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="grid gap-1.5">
                <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-muted-foreground">
                  Interactive Real-Person Styling
                </p>
                <h2
                  id="studio-section-heading"
                  className="font-serif text-3xl font-medium tracking-[-0.03em] text-foreground sm:text-4xl lg:text-[2.75rem]"
                >
                  The Styling Studio
                </h2>
                <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                  Toggle individual pieces on and off, switch finishes, and compare daylight vs.
                  evening candlelight to build your exact combination.
                </p>
              </div>
              <Link
                href="/studio"
                className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
              >
                <span>Explore Both Studios</span>
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </Link>
            </div>

            <div className="grid gap-6 lg:grid-cols-2 lg:gap-8">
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
                    <span className="absolute left-3.5 top-3.5 inline-flex items-center gap-1.5 rounded-full bg-background/92 px-3 py-1 text-[11px] font-medium tracking-[0.1em] uppercase text-foreground backdrop-blur-sm">
                      {studio.subtitle}
                    </span>
                    <span className="absolute bottom-3.5 right-3.5 inline-flex items-center gap-1.5 rounded-full bg-background/92 px-2.5 py-1 text-[11px] text-foreground backdrop-blur-sm">
                      <SunIcon className="size-3" aria-hidden="true" />
                      <MoonIcon className="size-3" aria-hidden="true" />
                      <span>Day / Evening</span>
                    </span>
                  </div>
                  <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                    <div className="flex items-baseline justify-between gap-3">
                      <h3 className="font-serif text-2xl font-medium tracking-[-0.025em] text-foreground sm:text-[1.75rem]">
                        {studio.title}
                      </h3>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {studio.pieces.length} fitted pieces
                      </span>
                    </div>
                    <p className="text-sm leading-relaxed text-muted-foreground">
                      {studio.description}
                    </p>
                    <div className="mt-auto flex items-center justify-between border-t border-border pt-4 text-sm font-medium text-foreground">
                      <span className="text-xs text-muted-foreground">
                        Tap to layer · Shop full stack
                      </span>
                      <span className="inline-flex items-center gap-1.5 transition-transform duration-200 group-hover:translate-x-0.5">
                        Try On Now
                        <ArrowRightIcon className="size-4" aria-hidden="true" />
                      </span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        </Container>

        {/* Live Shopify Categories */}
        <Container>
          <FeaturedCollections limit={3} />
        </Container>

        {/* Live Shopify Products */}
        <Container>
          <ProductsGrid
            collectionUrl="/collections/all"
            eyebrow="Curated Selection"
            limit={8}
            title="Signature Pieces"
          />
        </Container>

        {/* Editorial Story */}
        <Container>
          <section
            aria-labelledby="care-story-heading"
            className="grid gap-8 border-t border-border bg-background pt-10 sm:pt-14 lg:grid-cols-12 lg:items-center"
          >
            <div className="grid gap-3 lg:col-span-5">
              <p className="text-[11px] font-medium tracking-[0.18em] uppercase text-muted-foreground">
                The Zappale Standard
              </p>
              <h2
                id="care-story-heading"
                className="font-serif text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl"
              >
                Thoughtful proportions, effortless care.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every piece is curated for harmonious layering across wrists, hands, ears, and
                collarbones. Keep your jewelry dry and store it in a soft pouch between wears to
                preserve its warm finish.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <ActionLink href="/support" secondary>
                  Order help &amp; returns
                </ActionLink>
              </div>
            </div>
            <div className="grid gap-6 sm:grid-cols-3 lg:col-span-7">
              <article className="grid content-start gap-2 border-l border-border pl-5">
                <span className="font-serif text-2xl font-medium text-foreground">01</span>
                <h3 className="text-sm font-medium text-foreground">Curated to Layer</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Clean silhouettes designed to stack naturally across necklaces, ears, wrists, and
                  hands.
                </p>
              </article>
              <article className="grid content-start gap-2 border-l border-border pl-5">
                <span className="font-serif text-2xl font-medium text-foreground">02</span>
                <h3 className="text-sm font-medium text-foreground">Clear US Shipping</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Complimentary US standard shipping at $50+, or flat $5.99 on orders below $50.
                </p>
              </article>
              <article className="grid content-start gap-2 border-l border-border pl-5">
                <span className="font-serif text-2xl font-medium text-foreground">03</span>
                <h3 className="text-sm font-medium text-foreground">Tracked Orders</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  View order status and request help anytime through your Shopify customer account.
                </p>
              </article>
            </div>
          </section>
        </Container>
      </Sections>
    </Page>
  );
}

async function LiveHeroShowcase() {
  const featured = await getProduct({ handle: "gold-tone-figaro-chain-necklace" }).catch(
    () => undefined,
  );
  const heroImage = featured?.images[1] ?? featured?.featuredImage ?? null;

  return (
    <Link
      href={featured ? `/products/${featured.handle}` : "/studio/neck-ear"}
      className="group relative isolate block overflow-hidden rounded-[4px] border border-border bg-muted focus-visible:outline-2"
    >
      <div className="relative aspect-[1.55] sm:aspect-[1.3] md:aspect-[1.15]">
        {heroImage ? (
          <Image
            fill
            loading="eager"
            fetchPriority="high"
            sizes="(min-width: 1536px) 740px, (min-width: 768px) 52vw, 100vw"
            src={heroImage.url}
            alt={heroImage.altText || featured?.title || "Zappale signature necklace"}
            className="object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.03]"
          />
        ) : (
          <Image
            fill
            unoptimized
            loading="eager"
            fetchPriority="high"
            src="/studio/preview-neck-ear.avif"
            alt="Zappale Neck and Ear Styling Studio"
            className="object-cover"
          />
        )}
      </div>
      <span className="flex items-center justify-between gap-3 border-t border-border/70 bg-background/95 px-4 py-3 text-sm text-foreground backdrop-blur-sm sm:absolute sm:inset-x-4 sm:bottom-4 sm:rounded-[3px] sm:border">
        <span className="flex items-baseline gap-2.5 truncate">
          <span className="truncate font-serif text-lg font-medium">
            {featured?.title ?? "Neck & Ear Styling Studio"}
          </span>
          {featured ? (
            <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
              {formatPrice(featured.priceRange.minVariantPrice)}
            </span>
          ) : null}
        </span>
        <ArrowRightIcon
          className="size-4 shrink-0 transition-transform duration-200 group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}

function HeroShowcaseFallback() {
  return (
    <div className="overflow-hidden rounded-[4px] border border-border bg-muted">
      <div className="aspect-[1.55] sm:aspect-[1.3] md:aspect-[1.15]" />
    </div>
  );
}
