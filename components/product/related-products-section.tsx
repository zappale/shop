import { Suspense } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/product-card/product-card";
import { getProductRecommendations } from "@/lib/product/server";

function RelatedProductsSectionSkeleton({ limit }: { limit: number }) {
  return (
    <section aria-busy="true" className="grid gap-6">
      <div className="grid gap-1">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-brand-gold">
          Complete the Look
        </p>
        <h2 className="font-serif text-3xl font-normal text-foreground sm:text-4xl">
          You May Also Like
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-5 lg:grid-cols-4">
        {Array.from({ length: limit }, (_, index) => (
          <ProductCardSkeleton key={index} />
        ))}
      </div>
    </section>
  );
}

async function Render({ handle, limit }: { handle: string; limit: number }) {
  const related = await getProductRecommendations({ handle, intent: "RELATED" });
  if (related.length === 0) return null;
  return (
    <section className="grid gap-6">
      <div className="grid gap-1">
        <p className="text-xs font-medium tracking-[0.16em] uppercase text-brand-gold">
          Complete the Look
        </p>
        <h2 className="font-serif text-3xl font-normal text-foreground sm:text-4xl">
          You May Also Like
        </h2>
      </div>
      <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:gap-5 lg:grid-cols-4">
        {related.slice(0, limit).map((product) => (
          <ProductCard key={product.id} product={product} outOfStockText="Sold Out" />
        ))}
      </div>
    </section>
  );
}

export function RelatedProductsSection({ handle, limit }: { handle: string; limit: number }) {
  return (
    <Suspense fallback={<RelatedProductsSectionSkeleton limit={limit} />}>
      <Render handle={handle} limit={limit} />
    </Suspense>
  );
}
