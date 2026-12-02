import { cn } from "cn";
import {
  ChevronRightIcon,
  HelpCircleIcon,
  MinusIcon,
  PlusIcon,
  ShieldCheckIcon,
  TruckIcon,
} from "lucide-react";
import { type ReactNode, Suspense } from "react";

import { BundleComponents, BundleParents } from "@/components/product-detail/bundle-components";
import { BuyButtons, PurchaseOptions } from "@/components/product-detail/buy-buttons";
import { BuyWithShopLogo } from "@/components/product-detail/buy-with-shop-logo";
import { ComplementaryProducts } from "@/components/product-detail/complementary-products";
import { GiftCardPurchaseForm } from "@/components/product-detail/gift-card-purchase-form";
import { ProductOpenGraph } from "@/components/product-detail/open-graph";
import {
  ProductForm,
  ProductFormOptions,
  ProductFormPrice,
} from "@/components/product-detail/product-form";
import {
  ProductInfoDescription,
  ProductInfoOptions,
} from "@/components/product-detail/product-info";
import {
  ColorImageCarouselItems,
  ColorImageGrid,
  ProductMedia,
} from "@/components/product-detail/product-media";
import { ProductPrice } from "@/components/product-detail/product-price";
import { ProductSchema } from "@/components/product-detail/schema";
import { BreadcrumbSchema } from "@/components/schema/breadcrumb-schema";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Link } from "@/components/ui/link";
import { Skeleton } from "@/components/ui/skeleton";
import { Textarea } from "@/components/ui/textarea";
import { shopConfig } from "@/lib/config";
import {
  getProductPurchaseOptions,
  getSelectedColorImage,
  getSharedImages,
  hasColorImagePartitioning,
  toProductFormInput,
  toStaticOptionGroups,
} from "@/lib/product";
import type { ProductDetails, ProductVariant, SelectedOptions } from "@/lib/product/types";

export function ProductDetailSection({
  product,
  selectedOptionsPromise,
  variantPromise,
}: {
  product: ProductDetails;
  selectedOptionsPromise: Promise<SelectedOptions>;
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  return (
    <>
      <ProductSchema
        product={{
          availableForSale: product.availableForSale,
          currencyCode: product.currencyCode,
          description: product.description,
          descriptionHtml: product.descriptionHtml,
          handle: product.handle,
          images: product.images,
          offerCount: product.variantsCount,
          priceRange: product.priceRange,
          sku: product.defaultVariantSku,
          title: product.title,
          vendor: product.vendor,
        }}
      />
      <ProductOpenGraph
        availableForSale={product.availableForSale}
        price={product.priceRange.minVariantPrice}
      />
      <BreadcrumbSchema
        items={[
          { name: shopConfig.site.name, path: "/" },
          { name: "All Jewelry", path: "/collections/all" },
          { name: product.title, path: `/products/${product.handle}` },
        ]}
      />
      <div className="grid gap-0 lg:gap-6">
        <nav
          aria-label="Breadcrumb"
          className="hidden flex-wrap items-center gap-1.5 text-xs text-muted-foreground lg:flex"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            Home
          </Link>
          <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
          <Link href="/collections/all" className="transition-colors hover:text-primary">
            All Jewelry
          </Link>
          <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
          <span aria-current="page" className="font-medium text-foreground">
            {product.title}
          </span>
        </nav>

        <div
          className="grid gap-6 lg:grid-cols-10 lg:items-start lg:gap-10"
          data-slot="product-details"
        >
          <ProductMediaArea product={product} selectedOptionsPromise={selectedOptionsPromise} />
          <ProductInfoArea product={product} variantPromise={variantPromise} />
        </div>
      </div>
    </>
  );
}

function ProductMediaArea({
  product,
  selectedOptionsPromise,
}: {
  product: ProductDetails;
  selectedOptionsPromise: Promise<SelectedOptions>;
}) {
  if (!hasColorImagePartitioning(product.options)) {
    return (
      <ProductMedia
        otherImages={product.images}
        videos={product.videos}
        title={product.title}
        className="lg:col-span-6"
      />
    );
  }

  return (
    <ProductMedia
      otherImages={getSharedImages(product.images, product.options)}
      videos={product.videos}
      title={product.title}
      className="lg:col-span-6"
      desktopSlot={
        // Color image is the LCP slot; a pulsing skeleton flashes harder than an empty image canvas.
        <Suspense fallback={<div className="aspect-square w-full rounded-2xl bg-card" />}>
          <ResolvedColorImageGrid
            product={product}
            selectedOptionsPromise={selectedOptionsPromise}
          />
        </Suspense>
      }
      mobileSlot={
        <Suspense
          fallback={
            <div className="relative aspect-square w-full shrink-0 snap-start snap-always overflow-hidden bg-card" />
          }
        >
          <ResolvedColorImageCarousel
            product={product}
            selectedOptionsPromise={selectedOptionsPromise}
          />
        </Suspense>
      }
    />
  );
}

async function ResolvedColorImageGrid({
  product,
  selectedOptionsPromise,
}: {
  product: ProductDetails;
  selectedOptionsPromise: Promise<SelectedOptions>;
}) {
  const image = getSelectedColorImage(product, await selectedOptionsPromise);
  if (!image) return null;
  return <ColorImageGrid images={[image]} title={product.title} />;
}

async function ResolvedColorImageCarousel({
  product,
  selectedOptionsPromise,
}: {
  product: ProductDetails;
  selectedOptionsPromise: Promise<SelectedOptions>;
}) {
  const image = getSelectedColorImage(product, await selectedOptionsPromise);
  if (!image) return null;
  return <ColorImageCarouselItems images={[image]} title={product.title} />;
}

function ProductInfoArea({
  product,
  variantPromise,
}: {
  product: ProductDetails;
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  const { descriptionHtml, handle, options } = product;
  const uniformStock = product.allVariantsInStock;
  const singleVariant = product.variantsCount === 1;
  const showBuyLabel = uniformStock && !singleVariant;
  const allInStock = product.defaultVariant?.availableForSale ?? product.availableForSale;
  const hasOptions = options.some((option) => option.values.length > 1);
  return (
    <div className="grid gap-7 lg:sticky lg:top-22 lg:col-span-4">
      <div
        className="grid gap-6 data-[uniform-price=true]:gap-6"
        data-uniform-price={product.hasUniformPricing}
      >
        <div data-slot="product-info-header" className="grid gap-2.5">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-1.5 text-xs text-muted-foreground lg:hidden"
          >
            <Link href="/" className="shrink-0 transition-colors hover:text-primary">
              Home
            </Link>
            <ChevronRightIcon className="size-3.5 shrink-0 opacity-60" aria-hidden="true" />
            <Link href="/collections/all" className="shrink-0 transition-colors hover:text-primary">
              All Jewelry
            </Link>
          </nav>

          <h1 className="font-serif text-3xl leading-[1.12] font-normal text-foreground sm:text-4xl">
            {product.title}
          </h1>

          <div className="flex flex-wrap items-center gap-3">
            {product.hasUniformPricing ? (
              <ProductPrice
                amount={product.priceRange.minVariantPrice.amount}
                currencyCode={product.priceRange.minVariantPrice.currencyCode}
                compareAtAmount={product.compareAtPriceRange?.minVariantPrice.amount}
              />
            ) : null}
            <span
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium",
                product.availableForSale
                  ? "bg-positive/10 text-positive"
                  : "bg-secondary text-muted-foreground",
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-1.5 rounded-full",
                  product.availableForSale ? "bg-positive" : "bg-muted-foreground",
                )}
              />
              {product.availableForSale ? "In stock" : "Sold out"}
            </span>
          </div>
        </div>

        {singleVariant ? (
          <ProductInfoContent
            priceSlot={
              !product.hasUniformPricing ? (
                <Suspense fallback={<div className="h-7" aria-hidden />}>
                  <ResolvedProductPrice variantPromise={variantPromise} />
                </Suspense>
              ) : undefined
            }
            product={product}
            selectedVariant={product.defaultVariant}
          />
        ) : (
          <Suspense
            fallback={
              <ProductInfoFallback
                allInStock={allInStock}
                hasOptions={hasOptions}
                product={product}
                showLabel={showBuyLabel}
              />
            }
          >
            <ResolvedProductInfo product={product} variantPromise={variantPromise} />
          </Suspense>
        )}

        <div className="grid gap-3 rounded-2xl border border-border/70 bg-card/80 p-4 text-xs text-muted-foreground">
          <div className="flex items-start gap-2.5">
            <TruckIcon className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.75} />
            <span>
              <strong className="font-medium text-foreground">Complimentary US shipping</strong> on
              orders $50+ ($5.99 standard under $50).
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <ShieldCheckIcon className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.75} />
            <span>
              <strong className="font-medium text-foreground">Secure checkout</strong> powered by
              Shopify, with PayPal Express and major cards.
            </span>
          </div>
          <div className="flex items-start gap-2.5">
            <HelpCircleIcon className="mt-0.5 size-4 shrink-0 text-primary" strokeWidth={1.75} />
            <span>
              Questions or returns? Visit{" "}
              <Link
                href="/support"
                className="font-medium text-primary underline underline-offset-4 hover:opacity-80"
              >
                Order help &amp; returns
              </Link>
              .
            </span>
          </div>
        </div>
      </div>

      {!product.isGiftCard && shopConfig.pdp.bundles.isEnabled ? (
        <BundleRelationships variant={product.defaultVariant} />
      ) : null}

      {!product.isGiftCard && shopConfig.pdp.complementaryProducts.isEnabled ? (
        <ComplementaryProducts handle={handle} limit={4} title="Pairs Well With" />
      ) : null}

      <ProductInfoDescription
        className="border-t border-border/70 pt-6"
        descriptionHtml={descriptionHtml}
      />
    </div>
  );
}

async function ResolvedProductPrice({
  variantPromise,
}: {
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  const variant = await variantPromise;
  return (
    <ProductFormPrice
      fallbackVariant={
        variant ? { compareAtPrice: variant.compareAtPrice, price: variant.price } : undefined
      }
    />
  );
}

async function ResolvedProductInfo({
  product,
  variantPromise,
}: {
  product: ProductDetails;
  variantPromise: Promise<ProductVariant | undefined>;
}) {
  return <ProductInfoContent product={product} selectedVariant={await variantPromise} />;
}

// The store is seeded from the URL-resolved variant so server HTML and client state agree on first paint.
function ProductInfoContent({
  priceSlot,
  product,
  selectedVariant,
}: {
  priceSlot?: ReactNode;
  product: ProductDetails;
  selectedVariant: ProductVariant | undefined;
}) {
  const formProduct = toProductFormInput(product, selectedVariant);
  const fallbackVariant = formProduct.selectedOrFirstAvailableVariant ?? undefined;
  const hasOptions = product.options.some((option) => option.values.length > 1);

  return (
    <ProductForm product={formProduct}>
      <div className="grid gap-6">
        {!product.hasUniformPricing ? (
          <div data-slot="product-info-price">
            {priceSlot ?? <ProductFormPrice fallbackVariant={fallbackVariant} />}
          </div>
        ) : null}
        {hasOptions ? <ProductFormOptions handle={product.handle} /> : null}
        {product.isGiftCard ? (
          <GiftCardPurchaseForm />
        ) : (
          <BuyButtons
            fallbackVariant={fallbackVariant}
            availableForSale={product.availableForSale}
            buyWithShop={shopConfig.pdp.buyWithShop.isEnabled}
            quantityPicker={shopConfig.pdp.quantityPicker.isEnabled}
            stickyMobile
          />
        )}
      </div>
    </ProductForm>
  );
}

function ProductInfoFallback({
  allInStock,
  hasOptions,
  product,
  showLabel,
}: {
  allInStock: boolean;
  hasOptions: boolean;
  product: ProductDetails;
  showLabel: boolean;
}) {
  return (
    <div className="grid gap-6">
      {!product.hasUniformPricing ? <div className="h-7" aria-hidden /> : null}
      {hasOptions ? (
        <ProductInfoOptions options={toStaticOptionGroups(product)} hideImages />
      ) : null}
      {product.isGiftCard ? (
        <GiftCardPurchaseFormFallback />
      ) : (
        <BuyButtonsFallback
          allInStock={allInStock}
          showLabel={showLabel}
          variant={product.defaultVariant}
        />
      )}
    </div>
  );
}

// Bundle relationships are product-level, so keep them in the static shell.
function BundleRelationships({ variant }: { variant: ProductVariant | undefined }) {
  if (!variant) return null;
  if (variant.components.length === 0 && variant.bundleParents.length === 0) return null;
  return (
    <div className="grid gap-5">
      <BundleComponents components={variant.components} title="Bundle Includes" />
      <BundleParents variants={variant.bundleParents} title="Available in Bundles" />
    </div>
  );
}

function GiftCardPurchaseFormFallback() {
  // Match the resolved form's geometry to avoid layout shift.
  return (
    <div className="grid gap-5">
      <div className="grid gap-2.5">
        <div className="grid gap-2.5">
          <Label>Recipient email</Label>
          <Input type="email" disabled placeholder="friend@example.com" />
        </div>
        <div className="grid gap-2.5">
          <Label>Recipient name</Label>
          <Input type="text" disabled placeholder="Friend's name (optional)" />
        </div>
        <div className="grid gap-2.5">
          <Label>Message</Label>
          <Textarea rows={3} disabled placeholder="Write a personal note (optional)" />
        </div>
        <div className="grid gap-3 rounded-lg border p-3">
          <div className="flex items-center justify-between gap-2.5">
            <Label>Schedule for later</Label>
            <span className="inline-flex h-[1.15rem] w-8 items-center rounded-full bg-input opacity-50" />
          </div>
        </div>
      </div>
      <div className="flex h-12 w-full cursor-not-allowed items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground opacity-50">
        Add to Cart
      </div>
    </div>
  );
}

function QuantityPickerFallback() {
  return (
    <div
      aria-hidden="true"
      className="grid h-12 w-32 shrink-0 grid-cols-[3rem_2rem_3rem] rounded-full bg-card ring-1 ring-border ring-inset"
    >
      <span className="flex size-12 items-center justify-center opacity-50">
        <MinusIcon className="size-4 shrink-0" />
      </span>
      <span className="flex h-12 w-8 items-center justify-center text-sm font-medium tabular-nums">
        1
      </span>
      <span className="flex size-12 items-center justify-center">
        <PlusIcon className="size-4 shrink-0" />
      </span>
    </div>
  );
}

function BuyButtonsFallback({
  allInStock,
  showLabel,
  variant,
}: {
  allInStock: boolean;
  showLabel: boolean;
  variant: ProductVariant | undefined;
}) {
  const { plans, selectedPlan } = getProductPurchaseOptions(variant);
  return (
    <div className="grid gap-2.5">
      {variant ? (
        <PurchaseOptions
          disabled
          plans={plans}
          price={variant.price}
          requiresSellingPlan={variant.requiresSellingPlan}
          selectedPlan={selectedPlan}
        />
      ) : null}
      <div className="flex flex-wrap gap-2.5">
        {shopConfig.pdp.quantityPicker.isEnabled ? <QuantityPickerFallback /> : null}
        <div className="flex h-12 min-w-36 flex-1 items-center justify-center rounded-full bg-primary text-sm font-medium text-primary-foreground opacity-50">
          Buy now
        </div>
      </div>
      <div className="flex h-12 items-center justify-center rounded-full border border-border bg-card text-sm font-medium">
        {showLabel ? (allInStock ? "Add to Cart" : "Sold Out") : null}
      </div>
      {shopConfig.pdp.buyWithShop.isEnabled && !selectedPlan && !variant?.requiresSellingPlan ? (
        <div
          className={cn(
            "flex h-12 items-center justify-center rounded-full bg-shop px-4 text-white",
            !allInStock && "invisible",
          )}
        >
          <BuyWithShopLogo aria-hidden="true" className="h-auto w-24.5" />
        </div>
      ) : null}
    </div>
  );
}

export function ProductDetailSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-6">
      <Skeleton className="hidden h-4 w-56 lg:block" />
      <div className="grid gap-6 lg:grid-cols-10 lg:items-start lg:gap-10">
        <div className="lg:col-span-6">
          {/* Media blocks stay static; a pulsing skeleton in the LCP slot flashes harder than an empty image canvas. */}
          <div className="-mx-5 aspect-square w-[calc(100%+2.5rem)] bg-card lg:hidden" />
          <div className="hidden aspect-square w-full rounded-2xl border border-border/50 bg-card lg:block" />
        </div>
        <div className="grid gap-7 lg:sticky lg:top-22 lg:col-span-4">
          <div className="grid gap-6">
            <div className="grid gap-2.5">
              <Skeleton className="h-9 w-3/4" />
              <div className="flex items-center gap-3">
                <Skeleton className="h-7 w-24" />
                <Skeleton className="h-5 w-18 rounded-full" />
              </div>
            </div>
            <div className="grid gap-6">
              <div className="grid gap-5">
                <Skeleton className="h-5 w-32" />
                <div className="grid gap-2.5">
                  <Skeleton className="h-5 w-16" />
                  <div className="flex flex-wrap gap-2">
                    {["w-15", "w-16", "w-16", "w-15", "w-15"].map((width, index) => (
                      <Skeleton key={index} className={cn("h-10 rounded-full", width)} />
                    ))}
                  </div>
                </div>
              </div>
              <div className="grid gap-2.5">
                <div className="flex flex-wrap gap-2.5">
                  {shopConfig.pdp.quantityPicker.isEnabled ? <QuantityPickerFallback /> : null}
                  <Skeleton className="h-12 min-w-36 flex-1 rounded-full" />
                </div>
                <Skeleton className="h-12 w-full rounded-full" />
                {shopConfig.pdp.buyWithShop.isEnabled ? (
                  <Skeleton className="h-12 w-full rounded-full" />
                ) : null}
              </div>
            </div>
            <Skeleton className="h-28 w-full rounded-2xl" />
          </div>
          <div className="grid gap-3 border-t border-border/70 pt-6">
            <Skeleton className="h-5 w-36" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </div>
    </div>
  );
}
