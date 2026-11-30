import type { ReactNode } from "react";

import { DialogTitle } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { Link } from "@/components/ui/link";

interface QuickShopLayoutProps {
  children: ReactNode;
  image: string | null;
  title: string;
}

export function QuickShopLayout({ children, image, title }: QuickShopLayoutProps) {
  return (
    <div className="grid min-h-0 max-h-[calc(100dvh-2.5rem-2px)] grid-cols-[auto_minmax(0,1fr)] grid-rows-[auto_minmax(0,1fr)] bg-card sm:aspect-[2/1] sm:grid-cols-2 sm:grid-rows-[auto_minmax(0,1fr)]">
      <div className="relative ms-4 mt-4 size-16 overflow-hidden rounded-lg border border-border/60 bg-secondary/40 sm:row-span-2 sm:m-0 sm:aspect-square sm:size-full sm:rounded-none sm:border-0 sm:border-r">
        {image ? (
          <Image alt={title} className="object-cover" fill sizes="100vw" src={image} />
        ) : (
          <ImagePlaceholder className="size-full" />
        )}
      </div>
      {children}
    </div>
  );
}

interface QuickShopPurchasePanelProps {
  children: ReactNode;
  price: ReactNode;
  title: string;
}

export function QuickShopPurchasePanel({ children, price, title }: QuickShopPurchasePanelProps) {
  return (
    <div className="contents">
      <div className="min-w-0 max-h-[35dvh] overflow-y-auto px-3 pt-4 pr-14 pb-3 sm:ps-6 sm:pt-6">
        <div className="grid min-w-0 gap-1">
          <DialogTitle className="font-serif text-xl leading-snug font-normal break-words sm:text-2xl">
            {title}
          </DialogTitle>
          {price}
        </div>
      </div>
      <div className="col-span-2 grid min-h-0 min-w-0 content-start gap-4 overflow-y-auto overscroll-contain px-4 pt-3 pb-5 sm:col-span-1 sm:px-6 sm:pt-0 sm:pb-6">
        {children}
      </div>
    </div>
  );
}

interface QuickShopDetailsLinkProps {
  href: string;
  onNavigate: () => void;
}

export function QuickShopDetailsLink({ href, onNavigate }: QuickShopDetailsLinkProps) {
  return (
    <Link
      className="w-fit cursor-pointer text-sm text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
      href={href}
      onNavigate={onNavigate}
    >
      View full details
    </Link>
  );
}
