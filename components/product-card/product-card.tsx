import { ShoppingCart } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import { WishlistHeart } from "@/components/wishlist/heart";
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
import { QuickAdd } from "./quick-add";
import { QuickBuy } from "./quick-buy";
import { QuickShop } from "./quick-shop";

export interface ProductCardProps {
  fetchPriority?: "high";
  loading?: "eager" | "lazy";
  outOfStockText?: string;
  product: ProductCardType;
  wishlistPurchase?: boolean;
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
  wishlistPurchase,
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
    <ProductCardRoot data-catalog-actions={wishlistPurchase ? undefined : true}>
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
        >
          <div className="absolute right-2 top-2 z-10">
            {!product.availableForSale ? (
              <Button
                size="icon"
                disabled
                aria-label={`Sold out: ${product.title}`}
                className="product-cart-icon"
              >
                <ShoppingCart />
              </Button>
            ) : product.isGiftCard ? (
              <Button
                size="icon"
                className="product-cart-icon"
                render={<Link href={href} aria-label={`Configure gift card: ${product.title}`} />}
              >
                <ShoppingCart />
              </Button>
            ) : product.quickShopVariant ? (
              <QuickAdd product={product} />
            ) : (
              <QuickShop
                key={href}
                handle={product.handle}
                href={href}
                image={product.featuredImage?.url ?? null}
                initialSelectedOptions={product.defaultVariantSelectedOptions}
                label={quickShopLabel ?? "Choose options"}
                title={product.title}
              />
            )}
          </div>
          <div className="absolute bottom-2 right-2 z-10">
            <WishlistHeart compact id={product.id} title={product.title} />
          </div>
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
          {!wishlistPurchase && quickBuyForm && product.quickShopVariant && (
            <QuickBuy
              key={product.quickShopVariant.id}
              product={quickBuyForm}
              title={product.title}
              variantId={product.quickShopVariant.id}
            />
          )}
        </ProductCardContent>
      </ProductCardImageContainer>
    </ProductCardRoot>
  );
}

export { ProductCardSkeleton };
