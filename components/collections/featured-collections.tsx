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
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-primary">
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
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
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
    <div aria-busy="true" className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-5">
      {Array.from({ length: count }, (_, index) => (
        <div key={index} className="grid gap-3">
          <ImagePlaceholder className="aspect-[4/5] animate-pulse rounded-lg border border-border/50" />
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
    <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-3 sm:gap-5">
      {featured.map((collection) => (
        <Link
          key={collection.handle}
          href={`/collections/${collection.handle}`}
          className="group flex flex-col gap-3"
        >
          <div className="relative aspect-[4/5] overflow-hidden rounded-[4px] border border-border/80 bg-muted/75 transition-colors duration-300 group-hover:border-foreground/35">
            {collection.thumbnail ? (
              <Image
                alt={collection.thumbnail.altText || collection.title}
                className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
                fill
                sizes="(min-width: 1024px) 25vw, 50vw"
                loading="lazy"
                src={collection.thumbnail.url}
              />
            ) : (
              <ImagePlaceholder className="size-full" />
            )}
          </div>
          <div className="grid gap-0.5">
            <h3 className="font-serif text-xl font-medium text-foreground transition-colors group-hover:text-foreground sm:text-2xl">
              {collection.title}
            </h3>
            <span className="inline-flex items-center gap-1 text-xs font-medium tracking-[0.06em] uppercase text-muted-foreground transition-colors group-hover:text-foreground">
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
