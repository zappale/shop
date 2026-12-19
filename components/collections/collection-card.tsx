import { cn } from "cn";
import { ArrowRightIcon } from "lucide-react";

import { Image } from "@/components/ui/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Link } from "@/components/ui/link";
import type { CollectionWithThumbnail } from "@/lib/collections/types";

export interface CollectionCardProps {
  className?: string;
  collection: CollectionWithThumbnail;
  viewCollectionLabel: string;
}

export function CollectionCard({
  className,
  collection,
  viewCollectionLabel,
}: CollectionCardProps) {
  const { handle, thumbnail, title } = collection;

  return (
    <Link
      aria-label={`${viewCollectionLabel}: ${title}`}
      className={cn("group flex h-full flex-col gap-3 overflow-hidden", className)}
      href={`/collections/${handle}`}
    >
      <div
        data-slot="collection-card-image"
        className="relative aspect-[4/5] overflow-hidden rounded-[4px] border border-border/80 bg-muted/75 transition-colors duration-300 group-hover:border-foreground/35"
      >
        {thumbnail ? (
          <Image
            alt={thumbnail.altText || title}
            className="object-cover transition-transform duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-[1.04]"
            sizes="(min-width: 1024px) 25vw, 50vw"
            fill
            src={thumbnail.url}
          />
        ) : (
          <ImagePlaceholder className="size-full" />
        )}
      </div>
      <div className="grid gap-0.5">
        <h2
          data-slot="collection-card-title"
          className="line-clamp-1 font-serif text-xl font-medium text-foreground transition-colors group-hover:text-foreground sm:text-2xl"
        >
          {title}
        </h2>
        <span className="inline-flex items-center gap-1 text-xs font-medium tracking-[0.06em] uppercase text-muted-foreground transition-colors group-hover:text-foreground">
          <span>Explore</span>
          <ArrowRightIcon
            className="size-3 transition-transform duration-200 group-hover:translate-x-0.5"
            aria-hidden="true"
          />
        </span>
      </div>
    </Link>
  );
}
