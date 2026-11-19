import { Link } from "@/components/ui/link";
import { buildProductUrl } from "@/lib/product";
import type { ProductCard as ProductCardType, QuickShopProduct } from "@/lib/product/types";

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
  loading?: "eager" | "lazy";
  outOfStockText?: string;
  product: ProductCardType;
  quickShopText?: string;
}

function getInitialQuickShopProduct(product: ProductCardType): QuickShopProduct | undefined {
  const variant = product.quickShopVariant;
  if (!variant) return undefined;

  return {
    availableForSale: product.availableForSale,
    form: {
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
    },
    hasOptions: false,
    image: product.featuredImage?.url ?? null,
    title: product.title,
  };
}

export function ProductCard({ loading, outOfStockText, product, quickShopText }: ProductCardProps) {
  const href = buildProductUrl(
    product.handle,
    product.quickShopVariant ? [] : (product.defaultVariantSelectedOptions ?? []),
  );
  const quickShopLabel =
    product.availableForSale && !product.isGiftCard ? quickShopText : undefined;
  const initialQuickShopProduct = quickShopLabel ? getInitialQuickShopProduct(product) : undefined;
  // The stretched link leaves the card's purchase controls outside the anchor.
  return (
    <ProductCardRoot>
      <ProductCardImageContainer>
        <ProductCardImage
          src={product.featuredImage?.url}
          alt={product.featuredImage?.altText || product.title}
          height={product.featuredImage?.height}
          loading={loading}
          outOfStock={!product.availableForSale}
          outOfStockText={outOfStockText}
          width={product.featuredImage?.width}
        >
          {quickShopLabel ? (
            <QuickShop
              key={href}
              handle={product.handle}
              href={href}
              image={product.featuredImage?.url ?? null}
              initialProduct={initialQuickShopProduct}
              initialSelectedOptions={product.defaultVariantSelectedOptions}
              label={quickShopLabel}
              title={product.title}
            />
          ) : null}
        </ProductCardImage>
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
          {initialQuickShopProduct && product.quickShopVariant ? (
            <QuickBuy
              key={product.quickShopVariant.id}
              product={initialQuickShopProduct.form}
              title={product.title}
              variantId={product.quickShopVariant.id}
            />
          ) : null}
        </ProductCardContent>
      </ProductCardImageContainer>
    </ProductCardRoot>
  );
}

export { ProductCardSkeleton };
