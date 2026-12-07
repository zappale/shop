"use client";

import { getShopPayButtonUrl } from "@shopify/hydrogen";
import { cn } from "cn";
import { ShoppingCart, Loader2 } from "lucide-react";
import { useEffect, useEffectEvent, useId, useState } from "react";

import { useCartDrawer } from "@/components/cart/context";
import { toast } from "@/components/liquid-glass/glass-toast";
import { Button } from "@/components/ui/button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { BUY_NOW_PATH, getCartProductQuantity } from "@/lib/cart";
import { checkoutOrigin, playCheckoutRipple } from "@/lib/cart/checkout-ripple";
import { useBuyNow, useIsHydrated, useCart } from "@/lib/cart/client";
import { shopConfig } from "@/lib/config";
import { formatPrice } from "@/lib/money";
import type { Money } from "@/lib/money/types";
import { getProductPurchaseOptions } from "@/lib/product";
import { useProductForm } from "@/lib/product/client";
import type { ProductFormVariant, SellingPlanAllocation } from "@/lib/product/types";

import { BuyWithShopLogo } from "./buy-with-shop-logo";

interface BuyButtonsProps {
  availableForSale?: boolean;
  buyWithShop?: boolean;
  fallbackVariant: ProductFormVariant | undefined;
  onAddToCart?: () => void;
  quantityPicker?: boolean;
  stickyMobile?: boolean;
}

export function BuyButtons({
  availableForSale = true,
  buyWithShop = true,
  fallbackVariant,
  onAddToCart,
  quantityPicker = true,
  stickyMobile = false,
}: BuyButtonsProps) {
  const { formProps, pending, register, selectedVariant: storeVariant } = useProductForm();
  const selectedVariant = storeVariant ?? fallbackVariant;
  const isSelectionUnresolved = !storeVariant;
  const isHydrated = useIsHydrated();
  const { isOverlayOpen, openOverlay } = useCartDrawer();
  const { beginBuyNow, cart, isBuyingNow, isUpdatingCart, markBuyNowSubmitted } = useBuyNow({
    onReview: (fallback) => {
      onAddToCart?.();
      openOverlay(fallback);
    },
    pending,
  });
  const [isStartingShopPay, setIsStartingShopPay] = useState(false);
  const [quantity, setQuantity] = useState(1);
  const actionButtonId = useId();
  const cartErrorAt = useCart((state) => state.errors.lastUpdatedAt);
  const [addition, setAddition] = useState<{
    variant: string;
    plan: string | null;
    expected: number;
    errorAt: number;
    confirmed: boolean;
  } | null>(null);
  const [purchaseOption, setPurchaseOption] = useState("");
  const [inlineBuyButton, setInlineBuyButton] = useState<HTMLButtonElement | null>(null);
  const [showStickyBuy, setShowStickyBuy] = useState(false);
  const { plans, selectedPlan } = getProductPurchaseOptions(selectedVariant, purchaseOption);
  const missingRequiredPlan = Boolean(selectedVariant?.requiresSellingPlan && !selectedPlan);
  const isPurchasePending = pending || isBuyingNow || isStartingShopPay;

  useEffect(() => {
    if (!stickyMobile || !inlineBuyButton) return;
    const details = inlineBuyButton.closest('[data-slot="product-details"]');
    if (!details) return;
    const navHeight = document.getElementById("nav-outer")?.getBoundingClientRect().height ?? 0;
    let detailsInView = false;
    let buttonInView = true;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.target === details) detailsInView = entry.isIntersecting;
          else buttonInView = entry.intersectionRatio === 1;
        }
        setShowStickyBuy(detailsInView && !buttonInView);
      },
      { rootMargin: `-${navHeight}px 0px 0px`, threshold: [0, 1] },
    );
    observer.observe(details);
    observer.observe(inlineBuyButton);
    return () => observer.disconnect();
  }, [inlineBuyButton, stickyMobile]);

  useEffect(() => {
    const handlePageShow = (e: PageTransitionEvent) => {
      if (e.persisted) setIsStartingShopPay(false);
    };
    window.addEventListener("pageshow", handlePageShow);
    return () => window.removeEventListener("pageshow", handlePageShow);
  }, []);
  const finishAddition = useEffectEvent(() => {
    if (!addition) return;
    setAddition(null);
    if (
      addition.confirmed &&
      cartErrorAt === addition.errorAt &&
      getCartProductQuantity(cart, addition.variant, addition.plan) >= addition.expected
    ) {
      onAddToCart?.();
      openOverlay();
    } else toast.error("Couldn't add to cart");
  });
  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- Hydrogen publishes the confirmed cart separately from native form completion.
    if (addition && !pending && !isUpdatingCart) finishAddition();
  }, [addition, pending, isUpdatingCart]);
  if (!selectedVariant) {
    return null;
  }
  const requiresBundleConfiguration = selectedVariant.requiresBundleConfiguration;
  const isOutOfStock = !selectedVariant.availableForSale;
  const canAdd =
    !isSelectionUnresolved && !isOutOfStock && !requiresBundleConfiguration && !missingRequiredPlan;
  const canCheckoutNatively =
    canAdd && !isHydrated && !shopConfig.auth.isEnabled && plans.length === 0;
  const buyNowButton = {
    "aria-busy": isBuyingNow || undefined,
    disabled: !canAdd || isPurchasePending || (!canCheckoutNatively && isUpdatingCart),
    formAction: canCheckoutNatively ? BUY_NOW_PATH : undefined,
    name: "buy-now",
    type: "submit",
  } as const;
  const buyNowLabel =
    canCheckoutNatively || cart.totalQuantity > 0 ? "Add and check out" : "Buy now";
  const buyNowContent = isBuyingNow ? (
    <>
      <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      Opening checkout…
    </>
  ) : (
    buyNowLabel
  );
  const shopPayUrl = buyWithShop
    ? getShopPayButtonUrl({
        disabled: !canAdd || pending || isBuyingNow || isUpdatingCart,
        variants: [{ id: selectedVariant.id, quantity }],
      })
    : null;
  const getButtonText = () => {
    if (pending && !isBuyingNow) return "Adding to cart…";
    if (isSelectionUnresolved) return "Select options";
    if (requiresBundleConfiguration) return "Choose bundle items";
    if (missingRequiredPlan) return "Subscription unavailable";
    if (isOutOfStock) return "Out of Stock";
    return "Add to Cart";
  };
  const purchaseForm = formProps({
    afterSubmit: () => {
      setAddition((previous) => (previous ? { ...previous, confirmed: true } : null));
      markBuyNowSubmitted();
    },
    beforeSubmit: (event) => {
      if (!canAdd || isPurchasePending) {
        event.preventDefault();
        return;
      }
      if (event.nativeEvent.submitter?.getAttribute("name") === "buy-now") {
        if (
          !beginBuyNow(
            selectedVariant.id,
            quantity,
            selectedPlan?.sellingPlan.id,
            event.nativeEvent.submitter,
          )
        ) {
          event.preventDefault();
        }
        return;
      }
      if (stickyMobile) {
        const plan = selectedPlan?.sellingPlan.id ?? null;
        setAddition({
          confirmed: false,
          errorAt: cartErrorAt,
          variant: selectedVariant.id,
          plan,
          expected: getCartProductQuantity(cart, selectedVariant.id, plan) + quantity,
        });
      } else {
        onAddToCart?.();
        openOverlay();
      }
    },
  });
  return (
    <form
      {...purchaseForm}
      className="grid gap-2.5"
      onSubmit={(event) => {
        if (canCheckoutNatively && event.nativeEvent.submitter?.getAttribute("name") === "buy-now")
          return;
        purchaseForm.onSubmit?.(event);
      }}
    >
      <PurchaseOptions
        disabled={isPurchasePending || isSelectionUnresolved}
        onSelect={setPurchaseOption}
        plans={plans}
        price={selectedVariant.price}
        requiresSellingPlan={selectedVariant.requiresSellingPlan}
        selectedPlan={selectedPlan}
      />
      <input type="hidden" name="sellingPlanId" value={selectedPlan?.sellingPlan.id ?? ""} />
      <input type="hidden" {...register("merchandiseId", {})} />
      <input type="hidden" {...register("quantity", { value: quantity })} />
      <div className="flex flex-wrap gap-2.5">
        {quantityPicker ? (
          <QuantityStepper
            decrease={{
              type: "button",
              disabled: quantity === 1 || isPurchasePending,
              onClick: () => setQuantity((q) => Math.max(1, q - 1)),
            }}
            increase={{
              type: "button",
              disabled: quantity === 99 || isPurchasePending,
              onClick: () => setQuantity((q) => Math.min(99, q + 1)),
            }}
          >
            <span
              aria-live="polite"
              className="flex h-12 w-8 items-center justify-center text-sm font-medium tabular-nums"
              role="status"
            >
              {quantity}
            </span>
          </QuantityStepper>
        ) : null}
        <Button
          {...buyNowButton}
          className="h-12 min-w-36 flex-1 px-4"
          ref={stickyMobile ? setInlineBuyButton : undefined}
        >
          {buyNowContent}
        </Button>
      </div>
      <Button
        {...register("addToCart", {})}
        id={actionButtonId}
        type="submit"
        size={stickyMobile ? "icon" : "lg"}
        className={
          stickyMobile
            ? "product-cart-icon absolute right-2 top-2 z-10 lg:right-0 lg:top-0"
            : "w-full"
        }
        disabled={!canAdd || isPurchasePending || Boolean(addition) || isUpdatingCart}
        aria-label={getButtonText()}
        title={getButtonText()}
        aria-busy={Boolean(addition) || undefined}
      >
        {stickyMobile ? (
          addition ? (
            <Loader2 className="animate-spin" />
          ) : (
            <ShoppingCart />
          )
        ) : (
          getButtonText()
        )}
      </Button>
      {buyWithShop && !selectedPlan && !selectedVariant.requiresSellingPlan ? (
        <a
          aria-busy={isStartingShopPay || undefined}
          aria-disabled={shopPayUrl ? undefined : true}
          aria-label="Buy with Shop Pay"
          className={cn(
            "flex h-12 w-full cursor-pointer items-center justify-center rounded-full bg-shop px-4 text-white transition-colors hover:bg-shop/85 aria-busy:pointer-events-none aria-disabled:cursor-not-allowed aria-disabled:opacity-50 data-[selection-unresolved=true]:aria-disabled:opacity-100",
            !availableForSale && "invisible",
          )}
          data-selection-unresolved={isSelectionUnresolved}
          href={shopPayUrl ?? undefined}
          onClick={async (event) => {
            if (!shopPayUrl || isStartingShopPay) {
              event.preventDefault();
              return;
            }
            if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
            event.preventDefault();
            setIsStartingShopPay(true);
            await playCheckoutRipple(checkoutOrigin(event.currentTarget));
            window.location.assign(shopPayUrl);
          }}
          rel="nofollow"
        >
          {isStartingShopPay ? (
            <Loader2 className="size-4 animate-spin" aria-hidden="true" />
          ) : (
            <>
              <span className="sr-only">Buy with</span>
              <BuyWithShopLogo aria-hidden="true" className="h-auto w-24.5" />
            </>
          )}
        </a>
      ) : null}
      {stickyMobile && showStickyBuy && canAdd && !isOverlayOpen ? (
        <div
          aria-label="Quick purchase"
          className={cn(
            "fixed inset-x-0 bottom-0 z-30 flex items-center justify-between gap-2.5 border-t border-border/80 bg-background/95 px-4 pt-2.5 pb-[max(0.625rem,env(safe-area-inset-bottom))] shadow-[0_-6px_24px_rgba(30,21,24,0.08)] backdrop-blur-md lg:hidden",
            shopConfig.agent.isEnabled && "bottom-20",
          )}
          role="region"
        >
          <span className="shrink-0 text-base font-semibold text-foreground tabular-nums">
            {quantity > 1 ? `${quantity} × ` : null}
            {formatPrice(selectedPlan?.price ?? selectedVariant.price)}
          </span>
          <div className="flex items-center gap-2">
            <Button
              type="button"
              onClick={() => document.getElementById(actionButtonId)?.click()}
              aria-label="Add to Cart"
              className="product-cart-icon"
              disabled={!canAdd || isPurchasePending}
              variant="outline"
            >
              <ShoppingCart className="size-4" aria-hidden="true" />
            </Button>
            <Button {...buyNowButton} className="h-11 min-w-28 px-4">
              {buyNowContent}
            </Button>
          </div>
        </div>
      ) : null}
    </form>
  );
}

interface PurchaseOptionsProps {
  disabled?: boolean;
  onSelect?: (id: string) => void;
  plans: SellingPlanAllocation[];
  price: Money;
  requiresSellingPlan: boolean;
  selectedPlan: SellingPlanAllocation | undefined;
}

export function PurchaseOptions({
  disabled = false,
  onSelect,
  plans,
  price,
  requiresSellingPlan,
  selectedPlan,
}: PurchaseOptionsProps) {
  const purchaseOptionId = useId();
  if (plans.length === 0) return null;

  return (
    <fieldset className="grid gap-2.5" disabled={disabled}>
      <legend className="pb-2.5 text-sm font-medium">Purchase options</legend>
      {[
        ...(!requiresSellingPlan ? [{ id: "", name: "One-time purchase", price }] : []),
        ...plans.map((allocation) => ({
          id: allocation.sellingPlan.id,
          name: allocation.sellingPlan.name,
          price: allocation.price,
        })),
      ].map((option) => (
        <label
          key={option.id}
          className="flex cursor-pointer items-center gap-2.5 rounded-lg border border-border p-4 has-checked:border-foreground has-disabled:cursor-not-allowed has-disabled:opacity-50"
        >
          <input
            type="radio"
            name={purchaseOptionId}
            value={option.id}
            checked={(selectedPlan?.sellingPlan.id ?? "") === option.id}
            onChange={onSelect ? () => onSelect(option.id) : undefined}
            readOnly={!onSelect}
            className="size-4 cursor-pointer accent-foreground disabled:cursor-not-allowed"
          />
          <span className="flex flex-1 flex-wrap items-center justify-between gap-2.5 text-sm">
            <span>{option.name}</span>
            <span className="tabular-nums">{formatPrice(option.price)}</span>
          </span>
        </label>
      ))}
      {selectedPlan ? (
        <p className="text-sm text-muted-foreground">
          Recurring purchase.{" "}
          {selectedPlan.sellingPlan.description || "Subscription details are shown at checkout."}
        </p>
      ) : null}
    </fieldset>
  );
}
