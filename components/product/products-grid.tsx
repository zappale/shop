import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";
import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/product-card/product-card";
import { QuickBuyProvider } from "@/components/product-card/quick-buy";
import { Link } from "@/components/ui/link";
import { getSearchIndexProducts } from "@/lib/product/server";

interface ProductsGridSkeletonProps {
  className?: string;
  count: number;
}

export function ProductsGridSkeleton({ className, count }: ProductsGridSkeletonProps) {
  return (
    <div
      aria-busy="true"
      className={cn("grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-5 lg:grid-cols-4", className)}
    >
      {Array.from({ length: count }, (_, index) => (
        <ProductCardSkeleton key={index} quickBuy />
      ))}
    </div>
  );
}

interface ProductsGridProps {
  collectionUrl?: string;
  eagerCount?: number;
  eyebrow?: string;
  limit: number;
  title: string;
}

export function ProductsGrid({
  collectionUrl,
  eagerCount = 0,
  eyebrow,
  limit,
  title,
}: ProductsGridProps) {
  return (
    <section className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          {eyebrow ? (
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-brand-gold">
              {eyebrow}
            </p>
          ) : null}
          <h2 className="font-serif text-3xl font-normal text-foreground sm:text-4xl">{title}</h2>
        </div>
        {collectionUrl && (
          <Link
            href={collectionUrl}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
          >
            <span>View All</span>
            <ArrowRightIcon className="size-4" aria-hidden="true" />
          </Link>
        )}
      </div>
      <Suspense fallback={<ProductsGridSkeleton count={limit} />}>
        <ProductsGridContent eagerCount={eagerCount} limit={limit} outOfStockText="Sold Out" />
      </Suspense>
    </section>
  );
}

async function ProductsGridContent({
  eagerCount,
  limit,
  outOfStockText,
}: {
  eagerCount: number;
  limit: number;
  outOfStockText: string;
}) {
  // Use the search index (not the products connection) so these match the first items on /collections/all.
  const { products } = await getSearchIndexProducts({
    limit,
  });
  if (products.length === 0) return null;
  // The second image in the home grid is the measured mobile LCP candidate.
  const priorityIndex = eagerCount > 1 && products[1]?.featuredImage ? 1 : 0;
  return (
    <QuickBuyProvider>
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-5 lg:grid-cols-4">
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            fetchPriority={eagerCount > 0 && index === priorityIndex ? "high" : undefined}
            loading={index < eagerCount ? "eager" : "lazy"}
            product={product}
            outOfStockText={outOfStockText}
            quickShopText="Choose options"
          />
        ))}
      </div>
    </QuickBuyProvider>
  );
}
