"use client";

import { useEffect, useState } from "react";

import { ProductCard, ProductCardSkeleton } from "@/components/product-card/product-card";
import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import type { ProductCard as Product } from "@/lib/product/types";
import { loadWishlistProducts } from "@/lib/product/wishlist-action";

import { WishlistHeart } from "./heart";
import { useWishlist } from "./provider";

export function WishlistList() {
  const { ids } = useWishlist();
  const [attempt, retry] = useState(0);
  const [result, setResult] = useState<{
    ids: string[];
    attempt: number;
    products: Product[];
    failed?: boolean;
  }>();
  useEffect(() => {
    if (!ids.length) return;
    let active = true;
    async function refresh() {
      const products: Product[] = [];
      for (let i = 0; i < ids.length; i += 100) {
        if (!active) return;
        products.push(...(await loadWishlistProducts(ids.slice(i, i + 100))));
      }
      if (active) setResult({ ids, attempt, products });
    }
    refresh().catch(() => {
      if (active) setResult({ ids, attempt, products: [], failed: true });
    });
    return () => {
      active = false;
    };
  }, [ids, attempt]);
  return (
    <section className="grid gap-6">
      <h1 className="border-b border-border pb-5 font-serif text-5xl tracking-tight sm:text-6xl">
        Wishlist{" "}
        <span className="align-middle font-sans text-base text-muted-foreground">
          ({ids.length})
        </span>
      </h1>
      {!ids.length ? (
        <div className="grid justify-items-center gap-4 py-12 text-center sm:py-20">
          <h2 className="font-serif text-3xl">Your wishlist is empty</h2>
          <p className="text-muted-foreground">Save pieces you love by tapping the heart.</p>
          <Button size="lg" render={<Link href="/collections/all" />}>
            Shop All Jewelry
          </Button>
        </div>
      ) : result?.ids !== ids || result.attempt !== attempt ? (
        <div role="status">
          <span className="sr-only">Loading saved pieces…</span>
          <div aria-hidden="true" className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {ids.slice(0, 8).map((id) => (
              <ProductCardSkeleton key={id} />
            ))}
          </div>
        </div>
      ) : result.failed ? (
        <div role="alert">
          Couldn't load your wishlist. <Button onClick={() => retry(attempt + 1)}>Try again</Button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
          {ids.map((id) => {
            const product = result.products.find((p) => p.id === id);
            return product ? (
              <ProductCard
                key={id}
                product={product}
                wishlistPurchase
                quickShopText="Choose options"
                outOfStockText="Sold out"
              />
            ) : (
              <article key={id} className="flex items-center gap-3">
                <span>Sold out · Unavailable piece</span>
                <WishlistHeart id={id} title="Unavailable piece" />
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
