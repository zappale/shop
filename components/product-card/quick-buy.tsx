"use client";

import { Loader2 } from "lucide-react";
import { createContext, type ReactNode, useContext, useEffect, useState } from "react";

import { useCartDrawer } from "@/components/cart/context";
import { Button } from "@/components/ui/button";
import { BUY_NOW_PATH } from "@/lib/cart";
import { useBuyNow, useIsHydrated } from "@/lib/cart/client";
import { shopConfig } from "@/lib/config";
import { ProductProvider, useProductForm } from "@/lib/product/client";
import type { ProductFormInput } from "@/lib/product/types";

interface QuickBuyContextValue {
  activeVariantId: string | null;
  beginQuickBuy: (variantId: string, control: HTMLElement | null) => boolean;
  endSubmission: () => void;
  hasItems: boolean;
  isBuyingNow: boolean;
  isSubmitting: boolean;
  isUpdatingCart: boolean;
  markBuyNowSubmitted: () => void;
}

const QuickBuyContext = createContext<QuickBuyContextValue | null>(null);

export function QuickBuyProvider({ children }: { children: ReactNode }) {
  const { openOverlay } = useCartDrawer();
  const [activeVariantId, setActiveVariantId] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { beginBuyNow, cart, isBuyingNow, isUpdatingCart, markBuyNowSubmitted } = useBuyNow({
    onReview: openOverlay,
    pending: isSubmitting,
  });

  function beginQuickBuy(variantId: string, control: HTMLElement | null) {
    if (!beginBuyNow(variantId, 1, null, control)) return false;
    setActiveVariantId(variantId);
    setIsSubmitting(true);
    return true;
  }

  return (
    <QuickBuyContext.Provider
      value={{
        activeVariantId,
        beginQuickBuy,
        endSubmission: () => setIsSubmitting(false),
        hasItems: cart.totalQuantity > 0,
        isBuyingNow,
        isSubmitting,
        isUpdatingCart,
        markBuyNowSubmitted,
      }}
    >
      {children}
    </QuickBuyContext.Provider>
  );
}

interface QuickBuyProps {
  product: ProductFormInput;
  title: string;
  variantId: string;
}

export function QuickBuy({ product, title, variantId }: QuickBuyProps) {
  return (
    <ProductProvider product={product}>
      <QuickBuyForm title={title} variantId={variantId} />
    </ProductProvider>
  );
}

function QuickBuyForm({ title, variantId }: Omit<QuickBuyProps, "product">) {
  const quickBuy = useContext(QuickBuyContext);
  const isHydrated = useIsHydrated();
  const { formProps, pending, register, selectedVariant } = useProductForm();
  const isActive = quickBuy?.activeVariantId === variantId;
  const isSubmitting = isActive && quickBuy?.isSubmitting;
  const endSubmission = quickBuy?.endSubmission;
  useEffect(() => {
    if (isSubmitting && !pending) endSubmission?.();
  }, [endSubmission, isSubmitting, pending]);

  if (!quickBuy) return null;

  const canBuy = selectedVariant?.id === variantId && selectedVariant.availableForSale;
  const canCheckoutNatively = canBuy && !isHydrated && !shopConfig.auth.isEnabled;
  const isOpeningCheckout = isActive && quickBuy.isBuyingNow;
  const label = isOpeningCheckout
    ? "Opening checkout…"
    : canCheckoutNatively || quickBuy.hasItems
      ? "Add and check out"
      : "Buy now";
  const { onSubmit, ...form } = formProps({
    afterSubmit: quickBuy.markBuyNowSubmitted,
    beforeSubmit: (event) => {
      if (!canBuy || !quickBuy.beginQuickBuy(variantId, event.nativeEvent.submitter))
        event.preventDefault();
    },
  });

  return (
    <form
      {...form}
      className="relative z-10 mt-auto grid gap-2.5 pt-2.5"
      onSubmit={canCheckoutNatively ? undefined : onSubmit}
    >
      <input type="hidden" {...register("merchandiseId", {})} />
      <input type="hidden" {...register("quantity", { value: 1 })} />
      <Button
        {...register("addToCart", {})}
        aria-busy={isOpeningCheckout || undefined}
        aria-label={`${label}: ${title}`}
        className="h-11 w-full gap-1.5 px-3 text-center text-xs leading-tight whitespace-normal sm:text-sm"
        disabled={
          !canBuy || quickBuy.isBuyingNow || (!canCheckoutNatively && quickBuy.isUpdatingCart)
        }
        formAction={canCheckoutNatively ? BUY_NOW_PATH : undefined}
        type="submit"
        variant="outline"
      >
        {isOpeningCheckout ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
        <span>{label}</span>
      </Button>
    </form>
  );
}
