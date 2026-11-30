import { Link } from "@/components/ui/link";
import { buildProductUrl } from "@/lib/product";
import type { ProductCard as ProductCardType, ProductFormInput } from "@/lib/product/types";

import {
  ProductCardContent,
  ProductCardImage,
  ProductCardImageContainer,
  ProductCardPrice,
  ProductCard as ProductCardRoot,
  ProductCardSkeleton,
  ProductCardTitle,
} from "./components";
import { QuickBuy } from "./quick-buy";
import { QuickShop } from "./quick-shop";

export interface ProductCardProps {
  fetchPriority?: "high";
  loading?: "eager" | "lazy";
  outOfStockText?: string;
  product: ProductCardType;
  quickShopText?: string;
}

function getQuickBuyForm(product: ProductCardType): ProductFormInput | undefined {
  const variant = product.quickShopVariant;
  if (!variant) return undefined;
  return {
    adjacentVariants: [],
    handle: product.handle,
    id: product.id,
    options: variant.selectedOptions.map(({ name, value }) => ({
      name,
      optionValues: [{ firstSelectableVariant: null, name: value }],
    })),
    selectedOrFirstAvailableVariant: variant,
    title: product.title,
    vendor: product.vendor,
  };
}

export function ProductCard({
  fetchPriority,
  loading,
  outOfStockText,
  product,
  quickShopText,
}: ProductCardProps) {
  const href = buildProductUrl(
    product.handle,
    product.quickShopVariant ? [] : (product.defaultVariantSelectedOptions ?? []),
  );
  const quickShopLabel =
    product.availableForSale && !product.isGiftCard ? quickShopText : undefined;
  const quickBuyForm = quickShopLabel ? getQuickBuyForm(product) : undefined;
  // The stretched link leaves the card's purchase controls outside the anchor.
  return (
    <ProductCardRoot>
      <ProductCardImageContainer>
        <ProductCardImage
          src={product.featuredImage?.url}
          alt={product.featuredImage?.altText || product.title}
          height={product.featuredImage?.height}
          fetchPriority={fetchPriority}
          loading={loading}
          outOfStock={!product.availableForSale}
          outOfStockText={outOfStockText}
          width={product.featuredImage?.width}
        />
        <ProductCardContent>
          <ProductCardTitle>
            <Link href={href} className="after:absolute after:inset-0">
              {product.title}
            </Link>
          </ProductCardTitle>
          <ProductCardPrice
            amount={product.price.amount}
            currencyCode={product.price.currencyCode}
            maxAmount={product.maxPrice.amount}
            compareAtAmount={product.compareAtPrice?.amount}
            compareAtCurrencyCode={product.compareAtPrice?.currencyCode}
          />
          {quickBuyForm && product.quickShopVariant ? (
            <QuickBuy
              key={product.quickShopVariant.id}
              product={quickBuyForm}
              title={product.title}
              variantId={product.quickShopVariant.id}
            />
          ) : quickShopLabel ? (
            <div className="mt-auto pt-2.5">
              <QuickShop
                key={href}
                handle={product.handle}
                href={href}
                image={product.featuredImage?.url ?? null}
                initialSelectedOptions={product.defaultVariantSelectedOptions}
                label={quickShopLabel}
                title={product.title}
              />
            </div>
          ) : null}
        </ProductCardContent>
      </ProductCardImageContainer>
    </ProductCardRoot>
  );
}

export { ProductCardSkeleton };
