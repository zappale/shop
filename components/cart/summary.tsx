"use client";

import type { CartData } from "@shopify/hydrogen";
import { Loader2 } from "lucide-react";
import type { Ref } from "react";

import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { useCart, useCheckout, useIsHydrated } from "@/lib/cart/client";

interface CartTotalProps {
  cart: CartData;
}

export function CartTotal({ cart }: CartTotalProps) {
  const isHydrated = useIsHydrated();
  const isCostPending = useCart((state) =>
    Boolean((isHydrated && state.loading) || state.pending.cost || state.revalidating),
  );
  const { amount, currencyCode } = cart.cost.totalAmount;
  return (
    <div
      aria-busy={isCostPending || undefined}
      aria-label="Estimated total"
      className="grid gap-1"
      role="group"
    >
      <div className="flex items-baseline justify-between text-base text-foreground">
        <span>Estimated total</span>
        {isCostPending || !currencyCode ? (
          <span className="font-medium text-muted-foreground text-xl">Updating…</span>
        ) : (
          <Price amount={amount} className="font-medium text-xl" currencyCode={currencyCode} />
        )}
      </div>
      <p className="text-muted-foreground text-xs">Taxes and shipping calculated at checkout.</p>
    </div>
  );
}

interface CartCheckoutProps {
  label?: string;
  nativeCheckout?: boolean;
  ref?: Ref<HTMLButtonElement>;
}

export function CartCheckout({
  label = "Checkout",
  nativeCheckout = false,
  ref,
}: CartCheckoutProps) {
  const isHydrated = useIsHydrated();
  const {
    checkoutError,
    checkoutErrorId,
    handleCheckout,
    isCheckingOut,
    isCheckoutDisabled,
    isUpdatingCart,
  } = useCheckout();
  const canSubmitNatively = nativeCheckout && !isHydrated;
  const isUpdating = isUpdatingCart && !canSubmitNatively;
  const button = (
    <Button
      aria-busy={isCheckingOut || isUpdating || undefined}
      aria-describedby={checkoutError ? checkoutErrorId : undefined}
      className="h-12 w-full justify-center"
      disabled={!canSubmitNatively && isCheckoutDisabled}
      onClick={nativeCheckout ? undefined : () => void handleCheckout()}
      ref={ref}
      type={nativeCheckout ? "submit" : "button"}
    >
      {isCheckingOut || isUpdating ? (
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
      ) : null}
      {isCheckingOut ? "Opening checkout…" : isUpdating ? "Updating cart…" : label}
    </Button>
  );
  return (
    <div className="grid gap-2.5">
      {nativeCheckout ? (
        <form
          action="/cart/checkout"
          method="get"
          onSubmit={(event) => {
            if (canSubmitNatively) return;
            event.preventDefault();
            void handleCheckout();
          }}
        >
          {button}
        </form>
      ) : (
        button
      )}
      {checkoutError ? (
        <p className="text-xs text-destructive" id={checkoutErrorId} role="alert">
          {checkoutError}
        </p>
      ) : null}
    </div>
  );
}
