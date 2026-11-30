import { ArrowRightIcon } from "lucide-react";
import { Suspense } from "react";

import { Image } from "@/components/ui/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Link } from "@/components/ui/link";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedCollections } from "@/lib/collections";
import { getCollectionsListing } from "@/lib/collections/server";

interface FeaturedCollectionsProps {
  limit?: number;
}

export function FeaturedCollections({ limit = 4 }: FeaturedCollectionsProps) {
  return (
    <section aria-labelledby="featured-collections-heading" className="grid gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="grid gap-1">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-brand-gold">
            Browse by style
          </p>
          <h2
            id="featured-collections-heading"
            className="font-serif text-3xl font-normal text-foreground sm:text-4xl"
          >
            Shop by Category
          </h2>
        </div>
        <Link
          href="/collections"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-primary"
        >
          <span>All Collections</span>
          <ArrowRightIcon className="size-4" aria-hidden="true" />
        </Link>
      </div>
      <Suspense fallback={<FeaturedCollectionsSkeleton count={limit} />}>
        <FeaturedCollectionsContent limit={limit} />
      </Suspense>
    </section>
  );
}

export function FeaturedCollectionsSkeleton({ count = 4 }: { count?: number }) {
  return (
    <div aria-busy="true" className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="grid gap-3">
          <ImagePlaceholder className="aspect-square animate-pulse rounded-xl border border-border/50" />
          <div className="grid gap-1.5">
            <Skeleton className="h-6 w-2/3" />
            <Skeleton className="h-3.5 w-16" />
          </div>
        </div>
      ))}
    </div>
  );
}

async function FeaturedCollectionsContent({ limit }: { limit: number }) {
  const collections = await getCollectionsListing({ limit: 20 }).catch(() => []);
  const featured = getFeaturedCollections(collections).slice(0, limit);
  if (featured.length === 0) return null;

  return (
    <div className="grid grid-cols-2 gap-3.5 sm:gap-5 lg:grid-cols-4">
      {featured.map((collection) => (
        <Link
          key={collection.handle}
          href={`/collections/${collection.handle}`}
          className="group flex flex-col gap-3"
        >
          <div className="relative aspect-square overflow-hidden rounded-xl border border-border/60 bg-card transition-colors group-hover:border-primary/30">
            {collection.thumbnail ? (
              <Image
                alt={collection.thumbnail.altText || collection.title}
                className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]"
                fill
                loading="lazy"
                sizes="100vw"
                src={collection.thumbnail.url}
              />
            ) : (
              <ImagePlaceholder className="size-full" />
            )}
          </div>
          <div className="grid gap-0.5">
            <h3 className="font-serif text-xl font-medium text-foreground transition-colors group-hover:text-primary sm:text-2xl">
              {collection.title}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-medium tracking-[0.06em] uppercase text-muted-foreground transition-colors group-hover:text-primary">
              <span>Explore</span>
              <ArrowRightIcon
                className="size-3 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </span>
          </div>
        </Link>
      ))}
    </div>
  );
}
