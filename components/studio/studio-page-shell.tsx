import { ArrowRightIcon } from "lucide-react";
import { Suspense } from "react";

import { ProductCard } from "@/components/product-card/product-card";
import { QuickBuyProvider } from "@/components/product-card/quick-buy";
import { ProductsGridSkeleton } from "@/components/product/products-grid";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Skeleton } from "@/components/ui/skeleton";
import { getCollectionResults } from "@/lib/collections/server";
import { STUDIO_SCENES } from "@/lib/studio/scenes";
import { getStudioProductsMap } from "@/lib/studio/server";
import type { StudioId } from "@/lib/studio/types";

import { TryOnStudio } from "./try-on-studio";

export function StudioPageShell({ studioId }: { studioId: StudioId }) {
  const scene = STUDIO_SCENES[studioId];
  const otherId: StudioId = studioId === "hand" ? "neck-ear" : "hand";
  const otherScene = STUDIO_SCENES[otherId];

  return (
    <div className="flex flex-col">
      <Suspense fallback={<StudioLoadingSkeleton title={scene.title} />}>
        <ResolvedTryOnStudio studioId={studioId} />
      </Suspense>

      <Container className="py-14 sm:py-20">
        <div className="grid gap-14 sm:gap-16">
          <Suspense fallback={<ProductsGridSkeleton count={4} />}>
            <MatchingCollectionSection
              collectionHandle={scene.collectionHandle}
              collectionTitle={scene.collectionTitle}
              eyebrow={`More ${scene.subtitle}`}
            />
          </Suspense>

          <section className="grid items-center gap-6 border-t border-border pt-10 md:grid-cols-[1fr_auto]">
            <div className="grid gap-2">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
                Continue Styling
              </p>
              <h2 className="font-serif text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl">
                {otherScene.title}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-muted-foreground">
                {otherScene.description}
              </p>
            </div>
            <Link
              href={`/studio/${otherId}`}
              className="inline-flex h-12 items-center justify-center gap-2.5 rounded-[3px] bg-primary px-6 text-sm font-medium text-primary-foreground transition-opacity hover:opacity-82"
            >
              <span>Open {otherScene.shortTitle}</span>
              <ArrowRightIcon className="size-4" aria-hidden="true" />
            </Link>
          </section>
        </div>
      </Container>
    </div>
  );
}

async function ResolvedTryOnStudio({ studioId }: { studioId: StudioId }) {
  const productsById = await getStudioProductsMap(studioId);
  return <TryOnStudio productsById={productsById} studioId={studioId} />;
}

async function MatchingCollectionSection({
  collectionHandle,
  collectionTitle,
  eyebrow,
}: {
  collectionHandle: string;
  collectionTitle: string;
  eyebrow: string;
}) {
  const { products } = await getCollectionResults({ handle: collectionHandle });
  const items = products.slice(0, 8);
  if (items.length === 0) return null;

  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-muted-foreground">
            {eyebrow}
          </p>
          <h2 className="font-serif text-3xl font-medium tracking-[-0.025em] text-foreground sm:text-4xl">
            More to Pair With Your Stack
          </h2>
        </div>
        <Link
          href={`/collections/${collectionHandle}`}
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
        >
          <span>Shop {collectionTitle}</span>
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <QuickBuyProvider>
        <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-5 lg:grid-cols-4">
          {items.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              outOfStockText="Sold Out"
              quickShopText="Choose options"
            />
          ))}
        </div>
      </QuickBuyProvider>
    </section>
  );
}

function StudioLoadingSkeleton({ title }: { title: string }) {
  return (
    <div
      aria-busy="true"
      aria-label={`Loading ${title}`}
      className="flex min-h-[calc(100dvh-106px)] flex-col bg-background"
    >
      <div className="flex h-14 items-center justify-between border-b border-border px-6">
        <Skeleton className="h-9 w-64 rounded-full" />
        <Skeleton className="hidden h-5 w-48 sm:block" />
      </div>
      <div className="flex-1 bg-muted/80" />
      <div className="grid grid-cols-3 gap-4 border-t border-border p-6 lg:grid-cols-6">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="grid gap-2">
            <Skeleton className="h-24 w-full rounded-[4px]" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3.5 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
