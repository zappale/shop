"use client";

import type { CartData } from "@shopify/hydrogen";
import { Loader2 } from "lucide-react";
import { useEffect, useRef, type Ref } from "react";

import { GlassSlideToConfirm } from "@/components/liquid-glass/glass-slide-to-confirm";
import { Price } from "@/components/product/price";
import { Button } from "@/components/ui/button";
import { useCart, useCheckout, useIsHydrated } from "@/lib/cart/client";

interface CartTotalProps {
  cart: CartData;
}

export function CartTotal({ cart }: CartTotalProps) {
  const isHydrated = useIsHydrated();
  const track = useRef<HTMLDivElement>(null);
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
  const track = useRef<HTMLDivElement>(null);
  const {
    canQueueCheckout,
    checkoutError,
    checkoutErrorId,
    isCheckingOut,
    isCheckoutDisabled,
    isCheckoutQueued,
    isUpdatingCart,
    requestCheckout,
  } = useCheckout();
  const slide = useRef<{ resolve: () => void; reject: (error: Error) => void } | null>(null);
  useEffect(() => {
    if (checkoutError) {
      slide.current?.reject(new Error(checkoutError));
      slide.current = null;
    }
  }, [checkoutError]);
  useEffect(() => {
    function finish() {
      slide.current?.resolve();
      slide.current = null;
    }
    window.addEventListener("pagehide", finish);
    return () => {
      window.removeEventListener("pagehide", finish);
      finish();
    };
  }, []);
  const canSubmitNatively = nativeCheckout && !isHydrated;
  const isUpdating = isUpdatingCart && !canSubmitNatively && !canQueueCheckout;
  const isBusy = isCheckingOut || isCheckoutQueued || isUpdating;
  const disabled =
    !canSubmitNatively && (isCheckoutQueued || (!canQueueCheckout && isCheckoutDisabled));
  const button = (
    <Button
      size={isHydrated ? "sm" : "lg"}
      variant={isHydrated ? "link" : "default"}
      aria-busy={isBusy || undefined}
      aria-describedby={checkoutError ? checkoutErrorId : undefined}
      className="w-full justify-center"
      disabled={disabled}
      onClick={nativeCheckout ? undefined : (event) => requestCheckout(event.currentTarget)}
      ref={ref}
      type={nativeCheckout ? "submit" : "button"}
    >
      {isBusy ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : null}
      {isCheckingOut
        ? "Opening checkout…"
        : isCheckoutQueued
          ? "Waiting for cart…"
          : isUpdating
            ? "Updating cart…"
            : isHydrated && label === "Checkout"
              ? "Checkout without sliding"
              : label}
    </Button>
  );
  return (
    <div className="grid gap-2.5">
      {isHydrated && (
        <div ref={track} className="min-w-0">
          <GlassSlideToConfirm
            size="lg"
            hint
            shimmer={false}
            disabled={disabled}
            pendingLabel="Opening checkout…"
            successLabel="Checkout"
            errorLabel="Slide to retry"
            resetAfter={700}
            fillClassName="bg-primary text-primary-foreground"
            onConfirm={() =>
              new Promise<void>((resolve, reject) => {
                slide.current = { resolve, reject };
                requestCheckout(track.current?.querySelector('[data-glass-slide="disc"]'));
              })
            }
          >
            Slide to checkout
          </GlassSlideToConfirm>
        </div>
      )}
      {nativeCheckout ? (
        <form
          action="/cart/checkout"
          method="get"
          onSubmit={(event) => {
            if (canSubmitNatively) return;
            event.preventDefault();
            requestCheckout(event.nativeEvent.submitter);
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
