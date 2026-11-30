import { ArrowRightIcon, ShieldCheckIcon, SparklesIcon, TruckIcon } from "lucide-react";
import type { Metadata } from "next";

import { FeaturedCollections } from "@/components/collections/featured-collections";
import { ProductsGrid } from "@/components/product/products-grid";
import { BrandMark } from "@/components/ui/brand-mark";
import { Container } from "@/components/ui/container";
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
    <Page className="pt-5 sm:pt-8">
      <Sections className="gap-12 sm:gap-16">
        <Container>
          <div className="grid gap-5">
            <div className="relative overflow-hidden rounded-2xl bg-primary px-6 py-11 text-primary-foreground shadow-sm sm:rounded-3xl sm:px-12 sm:py-16 lg:px-16 lg:py-20">
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,225,173,0.18),transparent_55%),radial-gradient(circle_at_bottom_left,rgba(255,225,173,0.12),transparent_48%)]"
              />
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-3 rounded-xl border border-brand-champagne/15 sm:inset-5 sm:rounded-2xl"
              />
              <BrandMark
                aria-hidden="true"
                className="pointer-events-none absolute -right-10 -bottom-10 hidden size-72 opacity-12 select-none lg:block"
              />
              <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center gap-4 text-center lg:mx-0 lg:items-start lg:text-left">
                <p className="text-xs font-medium tracking-[0.22em] uppercase text-brand-champagne">
                  Everyday Demi-Fine Jewelry
                </p>
                <h1 className="font-serif text-4xl leading-[1.08] font-normal text-primary-foreground sm:text-5xl lg:text-6xl">
                  Effortless shine,{" "}
                  <span className="italic text-brand-champagne">worn your way.</span>
                </h1>
                <p className="max-w-lg text-sm leading-relaxed text-primary-foreground/80 sm:text-base">
                  Sculptural rings, layering chains, and delicate bracelets designed to move
                  seamlessly from everyday rituals to evening plans.
                </p>
                <div className="flex w-full flex-col gap-3 pt-2 sm:w-auto sm:flex-row sm:items-center">
                  <Link
                    href="/collections/all"
                    className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-brand-champagne px-7 text-sm font-medium text-primary transition-all hover:bg-brand-champagne/90"
                  >
                    <span>Shop All Jewelry</span>
                    <ArrowRightIcon className="size-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/collections"
                    className="inline-flex h-12 items-center justify-center rounded-full border border-brand-champagne/35 px-7 text-sm font-medium text-primary-foreground transition-colors hover:bg-brand-champagne/10"
                  >
                    Explore Collections
                  </Link>
                </div>
              </div>
            </div>

            <div className="grid gap-3 rounded-2xl border border-border/70 bg-card px-5 py-4 sm:grid-cols-3 sm:divide-x sm:divide-border/70 sm:px-2 sm:py-4">
              <div className="flex items-center gap-3 sm:justify-center sm:px-4">
                <TruckIcon className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">Free US shipping $50+</p>
                  <p className="text-xs text-muted-foreground">$5.99 standard shipping under $50</p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:justify-center sm:px-4">
                <ShieldCheckIcon className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">Secure Shopify Checkout</p>
                  <p className="text-xs text-muted-foreground">PayPal Express & major cards</p>
                </div>
              </div>
              <div className="flex items-center gap-3 sm:justify-center sm:px-4">
                <SparklesIcon className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">Curated to layer</p>
                  <p className="text-xs text-muted-foreground">Mix chains, cuffs & minimal bands</p>
                </div>
              </div>
            </div>
          </div>
        </Container>

        <Container>
          <FeaturedCollections limit={4} />
        </Container>

        <Container>
          <ProductsGrid
            collectionUrl="/collections/all"
            eagerCount={2}
            eyebrow="Curated Selection"
            limit={8}
            title="Signature Pieces"
          />
        </Container>

        <Container>
          <section
            aria-labelledby="care-story-heading"
            className="grid gap-8 rounded-2xl border border-border/70 bg-secondary/55 p-6 sm:rounded-3xl sm:p-10 lg:grid-cols-12 lg:items-center"
          >
            <div className="grid gap-3 lg:col-span-5">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-brand-gold">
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
                <Link
                  href="/support"
                  className="inline-flex h-11 items-center justify-center rounded-full border border-border bg-card px-6 text-sm font-medium text-foreground transition-colors hover:border-primary/40 hover:bg-accent"
                >
                  Order help & returns
                </Link>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-3 lg:col-span-7">
              <article className="grid content-start gap-2 rounded-xl border border-border/60 bg-card p-5">
                <span className="font-serif text-2xl text-primary">01</span>
                <h3 className="text-sm font-semibold text-foreground">Easy Layering</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Clean silhouettes designed to stack naturally across necklaces, wrists, and hands.
                </p>
              </article>
              <article className="grid content-start gap-2 rounded-xl border border-border/60 bg-card p-5">
                <span className="font-serif text-2xl text-primary">02</span>
                <h3 className="text-sm font-semibold text-foreground">Clear US Shipping</h3>
                <p className="text-xs leading-relaxed text-muted-foreground">
                  Complimentary US standard shipping at $50+, or flat $5.99 on orders below $50.
                </p>
              </article>
              <article className="grid content-start gap-2 rounded-xl border border-border/60 bg-card p-5">
                <span className="font-serif text-2xl text-primary">03</span>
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
