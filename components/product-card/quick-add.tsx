"use client";

import { ShoppingCart } from "lucide-react";

import { useCartDrawer } from "@/components/cart/context";
import { Button } from "@/components/ui/button";
import { useCartForm, useCart } from "@/lib/cart/client";
import type { ProductCard } from "@/lib/product/types";

export function QuickAdd({ product }: { product: ProductCard }) {
  const { register, formProps } = useCartForm();
  const { openOverlay } = useCartDrawer();
  const busy = useCart((state) => state.loading || state.pending.lines.size > 0);
  const variant = product.quickShopVariant;
  if (!variant) return null;
  return (
    <form {...formProps({ beforeSubmit: () => openOverlay() })}>
      <input type="hidden" {...register("merchandiseId", { value: variant.id })} />
      <input type="hidden" {...register("quantity", { value: 1 })} />
      <Button
        {...register("add")}
        type="submit"
        disabled={busy || !product.availableForSale || !variant.availableForSale}
        className="product-cart-icon"
        size="icon"
        aria-label={`Add to cart: ${product.title}`}
        title="Add to cart"
      >
        <ShoppingCart />
      </Button>
    </form>
  );
}
