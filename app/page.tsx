import { ArrowRightIcon, ShieldCheckIcon, SparklesIcon, TruckIcon } from "lucide-react";
import type { Metadata } from "next";

import { FeaturedCollections } from "@/components/collections/featured-collections";
import { ProductsGrid } from "@/components/product/products-grid";
import { ActionLink } from "@/components/ui/action-link";
import { Container } from "@/components/ui/container";
import { Image } from "@/components/ui/image";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { shopConfig } from "@/lib/config";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Everyday Demi-Fine Jewelry";
  const description =
    "Discover sculptural rings, layering chains, delicate bracelets, and everyday jewelry from Zappale. Complimentary US standard shipping on orders $50+.";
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
  return (
    <Page className="pt-0">
      <Sections className="gap-12 sm:gap-16 lg:gap-20">
        <Container>
          <section
            aria-labelledby="home-title"
            className="grid items-center gap-5 pt-6 sm:gap-8 md:grid-cols-[1fr_1.08fr] md:gap-10 md:py-8 lg:gap-16"
          >
            <div className="grid justify-items-start gap-4 md:py-8 lg:pl-6">
              <p className="text-xs font-semibold tracking-[0.18em] uppercase text-primary">
                Everyday Demi-Fine Jewelry
              </p>
              <h1
                id="home-title"
                className="font-serif text-[clamp(2.8rem,6.2vw,6.25rem)] font-normal leading-[0.98] tracking-[-0.045em]"
              >
                Effortless shine,
                <br />
                <em>worn your way.</em>
              </h1>
              <p className="max-w-md text-sm leading-relaxed text-muted-foreground sm:text-base">
                Sculptural rings, layering chains, and delicate bracelets designed to move
                seamlessly from everyday rituals to evening plans.
              </p>
              <div className="flex w-full flex-wrap items-center gap-2 pt-1">
                <ActionLink liquid href="/collections/all" className="max-sm:px-3! max-sm:text-sm!">
                  Shop All Jewelry <ArrowRightIcon aria-hidden="true" />
                </ActionLink>
                <ActionLink href="/collections" secondary className="max-sm:px-3! max-sm:text-sm!">
                  Explore Collections
                </ActionLink>
              </div>
            </div>
            <Link
              href="/products/gold-tone-figaro-chain-necklace"
              className="group relative isolate block overflow-hidden rounded-xl bg-card focus-visible:outline-2"
            >
              <div className="relative aspect-[1.6] sm:aspect-[1.3] md:aspect-[1.12]">
                <Image
                  fill
                  loading="eager"
                  fetchPriority="high"
                  sizes="(min-width: 1536px) 730px, (min-width: 768px) 50vw, 100vw"
                  src="https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-gold-tone-figaro-chain-necklace-2.jpg?v=1797578934"
                  alt="Polished gold-tone Figaro chain on blue fabric"
                  className="object-cover object-[50%_53%]"
                />
              </div>
              <span className="flex items-center justify-between gap-2 bg-card px-2 py-2.5 text-sm text-foreground sm:absolute sm:inset-x-4 sm:bottom-4 sm:rounded-lg sm:bg-white/95 sm:px-4">
                Gold-Tone Figaro Chain Necklace{" "}
                <ArrowRightIcon className="size-4" aria-hidden="true" />
              </span>
            </Link>
          </section>
          <ul className="mt-6 grid grid-cols-3 divide-x divide-border border-y border-border py-4 md:mt-0 md:py-6">
            {[
              {
                Icon: TruckIcon,
                label: "Free US shipping $50+",
                detail: "$5.99 standard shipping under $50",
              },
              {
                Icon: ShieldCheckIcon,
                label: "Secure Checkout",
                detail: "PayPal Express & major cards",
              },
              {
                Icon: SparklesIcon,
                label: "Curated to layer",
                detail: "Mix chains, cuffs & minimal bands",
              },
            ].map(({ Icon, label, detail }) => (
              <li
                key={label}
                className="flex flex-col items-center gap-2 px-1.5 text-center sm:flex-row sm:justify-center sm:px-3 sm:text-left"
              >
                <Icon className="size-4 shrink-0 sm:size-5" strokeWidth={1.5} aria-hidden="true" />
                <div>
                  <p className="text-xs font-medium sm:text-sm">{label}</p>
                  <p className="mt-1 hidden text-xs text-muted-foreground lg:block">{detail}</p>
                </div>
              </li>
            ))}
          </ul>
        </Container>

        <Container>
          <FeaturedCollections limit={4} />
        </Container>

        <Container>
          <ProductsGrid
            collectionUrl="/collections/all"
            eyebrow="Curated Selection"
            limit={8}
            title="Signature Pieces"
          />
        </Container>

        <Container>
          <section
            aria-labelledby="care-story-heading"
            className="grid gap-8 border-t border-border bg-card pt-9 sm:pt-12 lg:grid-cols-12 lg:items-center"
          >
            <div className="grid gap-3 lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-primary">
                The Zappale Standard
              </p>
              <h2
                id="care-story-heading"
                className="font-serif text-3xl font-normal text-foreground sm:text-4xl"
              >
                Thoughtful details, effortless care.
              </h2>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every piece is selected for balanced proportions and easy pairing. Keep your jewelry
                dry and store it in a clean pouch between wears to preserve its warm finish.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <ActionLink href="/support" secondary>
                  Order help & returns
                </ActionLink>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <article className="grid content-start gap-2 border-l border-border bg-card pl-5">
                <span className="font-serif text-2xl text-foreground">01</span>
                <h3 className="text-sm font-semibold text-foreground">Easy Layering</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Clean silhouettes designed to stack naturally across necklaces, wrists, and hands.
                </p>
              </article>
              <article className="grid content-start gap-2 border-l border-border bg-card pl-5">
                <span className="font-serif text-2xl text-foreground">02</span>
                <h3 className="text-sm font-semibold text-foreground">Clear US Shipping</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Complimentary US standard shipping at $50+, or flat $5.99 on orders below $50.
                </p>
              </article>
              <article className="grid content-start gap-2 border-l border-border bg-card pl-5">
                <span className="font-serif text-2xl text-foreground">03</span>
                <h3 className="text-sm font-semibold text-foreground">Tracked Orders</h3>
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
