import { cn } from "cn";
import type { ComponentProps, ReactNode } from "react";

import { DiscountBadge } from "@/components/product/discount-badge";
import { Price } from "@/components/product/price";
import { Badge } from "@/components/ui/badge";
import { Image } from "@/components/ui/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import { getDiscountPercent } from "@/lib/product";

function ProductCard({ className, children, ...props }: ComponentProps<"article">) {
  return (
    <article
      data-slot="product-card"
      className={cn("group relative flex h-full flex-col overflow-hidden", className)}
      {...props}
    >
      {children}
    </article>
  );
}

function ProductCardImageContainer({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="product-card-image-container"
      className={cn("flex flex-1 flex-col", className)}
      {...props}
    >
      {children}
    </div>
  );
}

interface ProductCardImageProps {
  alt: string;
  children?: ReactNode;
  className?: string;
  fetchPriority?: "high";
  height?: number;
  loading?: "eager" | "lazy";
  outOfStock?: boolean;
  outOfStockText?: string;
  src?: string | null;
  width?: number;
}

function ProductCardImage({
  alt,
  children,
  className,
  fetchPriority,
  height,
  loading = "lazy",
  outOfStock = false,
  outOfStockText,
  src,
  width,
}: ProductCardImageProps) {
  return (
    <div
      data-slot="product-card-image"
      className={cn(
        "relative aspect-[4/5] overflow-hidden rounded-[4px] border border-border/80 bg-muted/75 transition-colors duration-300 group-hover:border-foreground/35",
        className,
      )}
    >
      {src ? (
        <Image
          src={src}
          alt={alt}
          {...(width && height ? { height, width } : { fill: true })}
          className="absolute inset-0 size-full object-cover motion-safe:transition-transform motion-safe:duration-500 motion-safe:ease-[cubic-bezier(0.22,1,0.36,1)] motion-safe:group-hover:scale-[1.04]"
          fetchPriority={fetchPriority}
          sizes="(min-width: 1024px) 24vw, (min-width: 640px) 33vw, 50vw"
          loading={loading}
        />
      ) : (
        <ImagePlaceholder className="size-full" />
      )}
      {outOfStock && (
        <div className="absolute left-2.5 top-2.5">
          <Badge className="rounded-[2px] bg-background/95 px-2 py-0.5 text-[11px] tracking-[0.08em] uppercase text-foreground">
            Sold out
          </Badge>
          <span className="sr-only">{outOfStockText}</span>
        </div>
      )}
      {children}
    </div>
  );
}

function ProductCardContent({ className, children, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="product-card-content"
      className={cn("flex flex-1 flex-col gap-1.5 pt-3 pb-0.5", className)}
      {...props}
    >
      {children}
    </div>
  );
}

function ProductCardTitle({ className, children, ...props }: ComponentProps<"h3">) {
  return (
    <h3
      data-slot="product-card-title"
      className={cn(
        "line-clamp-2 min-h-[2.45em] font-serif text-lg font-medium leading-[1.22] tracking-[-0.015em] sm:text-[1.25rem] text-foreground transition-colors group-hover:underline group-hover:underline-offset-4 group-hover:decoration-border",
        className,
      )}
      {...props}
    >
      {children}
    </h3>
  );
}

interface ProductCardPriceProps {
  amount: string;
  className?: string;
  compareAtAmount?: string;
  compareAtCurrencyCode?: string;
  currencyCode: string;
  maxAmount?: string;
}

function ProductCardPrice({
  amount,
  className,
  compareAtAmount,
  compareAtCurrencyCode,
  currencyCode,
  maxAmount,
}: ProductCardPriceProps) {
  const isRange = maxAmount != null && maxAmount !== amount;
  // A range's per-variant discounts differ, so a single compare-at would be misleading.
  const discountPercent = isRange ? null : getDiscountPercent(amount, compareAtAmount);
  return (
    <div data-slot="product-card-price" className={cn(className)}>
      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
        <span className="inline-flex items-baseline gap-x-1 text-sm text-foreground">
          <Price
            amount={amount}
            currencyCode={currencyCode}
            className="text-sm font-semibold text-foreground"
          />
          {isRange && (
            <>
              <span className="text-muted-foreground">–</span>
              <Price
                amount={maxAmount}
                currencyCode={currencyCode}
                className="text-sm font-semibold text-foreground"
              />
            </>
          )}
        </span>
        {discountPercent !== null && compareAtAmount && compareAtCurrencyCode ? (
          <>
            <Price
              amount={compareAtAmount}
              currencyCode={compareAtCurrencyCode}
              className="text-xs font-normal text-muted-foreground line-through"
            />
            <DiscountBadge percent={discountPercent} />
          </>
        ) : null}
      </div>
    </div>
  );
}

function ProductCardSkeleton({ className, quickBuy }: { className?: string; quickBuy?: boolean }) {
  return (
    <div
      data-slot="product-card-skeleton"
      className={cn("flex flex-col overflow-hidden", className)}
    >
      <ImagePlaceholder className="aspect-[4/5] animate-pulse rounded-lg border border-border/50" />
      <div className="grid gap-1.5 pt-3 pb-0.5">
        <div className="grid min-h-[2.5rem] content-start gap-1.5">
          <div className="h-4 w-full animate-pulse rounded bg-accent" />
          <div className="h-4 w-2/3 animate-pulse rounded bg-accent" />
        </div>
        <div className="h-4 w-16 animate-pulse rounded bg-accent" />
      </div>
      {quickBuy ? (
        <div className="mt-2.5 h-11 w-full animate-pulse rounded-full bg-accent" />
      ) : null}
    </div>
  );
}

export {
  ProductCard,
  ProductCardContent,
  ProductCardImage,
  ProductCardImageContainer,
  ProductCardPrice,
  ProductCardSkeleton,
  ProductCardTitle,
};
