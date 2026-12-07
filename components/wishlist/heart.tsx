"use client";

import { Heart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";

import { useWishlist } from "./provider";

export function WishlistHeart({
  id,
  title,
  compact = false,
}: {
  id: string;
  title: string;
  compact?: boolean;
}) {
  const { ids, toggle } = useWishlist();
  const saved = ids.includes(id);
  return (
    <Button
      variant="ghost"
      size={compact ? "icon-sm" : "icon"}
      className={
        compact
          ? "bg-card shadow-sm ring-1 ring-border/70 max-lg:min-h-11 max-lg:min-w-11"
          : undefined
      }
      aria-pressed={saved}
      aria-label={`${saved ? "Remove from wishlist" : "Save to wishlist"}: ${title}`}
      onClick={() => toggle(id)}
    >
      <Heart className={saved ? "fill-primary" : ""} />
    </Button>
  );
}
export function WishlistLink() {
  const { ids } = useWishlist();
  return (
    <Button
      variant="ghost"
      size="icon"
      className="header-action relative"
      render={<Link href="/wishlist" aria-label={`Wishlist, ${ids.length} saved`} />}
    >
      <Heart className={ids.length ? "fill-primary" : ""} />
      {ids.length > 0 && (
        <span
          aria-hidden="true"
          className="absolute -top-1 -right-1 grid min-w-4 min-h-4 place-items-center rounded-full bg-primary px-1 text-xxs text-primary-foreground"
        >
          {ids.length}
        </span>
      )}
    </Button>
  );
}
