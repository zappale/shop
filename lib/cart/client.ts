"use client";

import { getCartId } from "@shopify/hydrogen";
import { createCartComponents } from "@shopify/hydrogen/react";
import {
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

import { useAgentCartPending } from "@/lib/agent/cart/client";
import { prepareCheckoutAction } from "@/lib/cart/action";
import { shopConfig } from "@/lib/config";

import { checkoutOrigin, playCheckoutRipple } from "./checkout-ripple";
import { getCartProductQuantity } from "./index";
import type { cartHandlers } from "./request";
import type { Cart, CheckoutFallback } from "./types";

const CHECKOUT_REUSE_WINDOW_MS = 5_000;
const subscribeNoop = () => () => {};

export const { CartProvider, useCart, useCartActions, useCartForm, useSuspenseCart } =
  createCartComponents<typeof cartHandlers>();

export function useIsHydrated() {
  return useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
}

interface CheckoutRequest {
  cartId: Cart["id"];
  discounts: Map<string, boolean>;
  errorAt: number;
  quantities: Map<string, number>;
}

export function useCheckout() {
  const agentPending = useAgentCartPending();
  const cartState = useCart((state) => state);
  const { data: cart, loading, pending, revalidating } = cartState;
  const isUpdatingCart = Boolean(
    agentPending ||
    loading ||
    revalidating ||
    pending.attributes ||
    pending.cost ||
    pending.discountCodes.size ||
    pending.lines.size ||
    pending.note,
  );
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [checkoutRequest, setCheckoutRequest] = useState<CheckoutRequest | null>(null);
  const [isCheckingOut, setIsCheckingOut] = useState(false);
  const checkoutErrorId = useId();
  const rippleOrigin = useRef<ReturnType<typeof checkoutOrigin> | null>(null);
  const attempt = useRef<object | null>(null);
  const latestCartState = useRef(cartState);
  const recentCart = useRef<{ confirmedAt: number; data: Cart } | null>(null);
  const cartErrorAt = cartState.errors.lastUpdatedAt;
  const isCheckoutDisabled = isUpdatingCart || isCheckingOut || !cart.lines.nodes.length;
  const canQueueCheckout = Boolean(
    cart.id &&
    cart.lines.nodes.length &&
    cart.lines.nodes.every((line) => !line.id.startsWith("optimistic:")) &&
    (pending.lines.size || pending.discountCodes.size) &&
    !agentPending &&
    !loading &&
    !pending.attributes &&
    !pending.note &&
    !isCheckingOut,
  );

  useLayoutEffect(() => {
    const previous = latestCartState.current;
    const { data: currentCart } = cartState;
    latestCartState.current = cartState;

    // A settled Shopify mutation can supply the checkout URL for an immediate handoff.
    if (isUpdatingCart || cartState.errors.lastUpdatedAt !== previous.errors.lastUpdatedAt) {
      recentCart.current = null;
    } else if (
      (previous.pending.cost || previous.revalidating) &&
      currentCart.checkoutUrl &&
      currentCart.updatedAt &&
      currentCart.updatedAt !== previous.data.updatedAt
    ) {
      recentCart.current = { confirmedAt: performance.now(), data: currentCart };
    }

    if (attempt.current && isUpdatingCart) {
      attempt.current = null;
      setIsCheckingOut(false);
      setCheckoutError(
        "Your cart changed. Wait for it to finish updating, then try checkout again.",
      );
    }
  }, [cartState, isUpdatingCart]);

  useEffect(() => {
    const resetCheckout = () => {
      attempt.current = null;
      recentCart.current = null;
      setIsCheckingOut(false);
      setCheckoutError(null);
      setCheckoutRequest(null);
    };
    window.addEventListener("pageshow", resetCheckout);
    return () => {
      attempt.current = null;
      window.removeEventListener("pageshow", resetCheckout);
    };
  }, []);

  async function handleCheckout(freshCheckoutUrl?: string) {
    if (isCheckoutDisabled || attempt.current) return;
    const currentAttempt = {};
    attempt.current = currentAttempt;
    setCheckoutError(null);
    setIsCheckingOut(true);

    try {
      const confirmed = recentCart.current;
      const recentCheckoutUrl =
        !shopConfig.auth.isEnabled &&
        !freshCheckoutUrl &&
        confirmed?.data === cart &&
        performance.now() - confirmed.confirmedAt <= CHECKOUT_REUSE_WINDOW_MS &&
        getCartId({ cookie: document.cookie }) === cart.id
          ? cart.checkoutUrl
          : null;
      const checkoutUrl =
        (!shopConfig.auth.isEnabled && (freshCheckoutUrl ?? recentCheckoutUrl)) ||
        (await prepareCheckoutAction()).checkoutUrl;
      if (
        checkoutUrl &&
        attempt.current === currentAttempt &&
        latestCartState.current.data === cart
      ) {
        await playCheckoutRipple(rippleOrigin.current);
      }
      if (attempt.current !== currentAttempt) return;
      if (latestCartState.current.data !== cart) {
        setCheckoutError("Your cart changed. Please try checkout again.");
      } else if (!checkoutUrl) {
        setCheckoutError("Checkout is unavailable. Refresh your cart and try again.");
      } else {
        window.location.href = checkoutUrl;
        return;
      }
    } catch {
      if (attempt.current !== currentAttempt) return;
      setCheckoutError("We couldn't start checkout. Please try again.");
    }

    attempt.current = null;
    setIsCheckingOut(false);
  }

  function captureCheckoutOrigin(control?: Element | null) {
    rippleOrigin.current = checkoutOrigin(control);
  }

  function requestCheckout(control?: Element | null) {
    if (checkoutRequest) return;
    captureCheckoutOrigin(control);
    if (!canQueueCheckout) {
      void handleCheckout();
      return;
    }
    setCheckoutError(null);
    const pendingCodes = new Set(Array.from(pending.discountCodes, (code) => code.toUpperCase()));
    setCheckoutRequest({
      cartId: cart.id,
      discounts: new Map(
        cart.discountCodes.map(({ code }) => {
          const normalized = code.toUpperCase();
          return [normalized, pendingCodes.has(normalized)];
        }),
      ),
      errorAt: cartErrorAt,
      quantities: new Map(cart.lines.nodes.map((line) => [line.id, line.quantity])),
    });
  }

  const finishCheckoutRequest = useEffectEvent((request: CheckoutRequest) => {
    setCheckoutRequest(null);
    const discounts = new Map(
      cart.discountCodes.map(({ applicable, code }) => [code.toUpperCase(), applicable]),
    );
    if (
      request.discounts.size !== discounts.size ||
      Array.from(request.discounts).some(([code, mustApply]) =>
        mustApply ? !discounts.get(code) : !discounts.has(code),
      )
    ) {
      setCheckoutError("Your discounts changed. Review them before checking out.");
      return;
    }
    if (
      request.cartId !== cart.id ||
      request.errorAt !== cartErrorAt ||
      request.quantities.size !== cart.lines.nodes.length ||
      cart.lines.nodes.some((line) => request.quantities.get(line.id) !== line.quantity)
    ) {
      setCheckoutError(
        "We couldn't confirm your cart update. Review your cart before checking out.",
      );
      return;
    }
    void handleCheckout();
  });

  useEffect(() => {
    if (checkoutRequest && !isUpdatingCart && !isCheckingOut) {
      // oxlint-disable-next-line react/set-state-in-effect -- The cart store publishes confirmation independently of checkout intent.
      finishCheckoutRequest(checkoutRequest);
    }
  }, [checkoutRequest, isCheckingOut, isUpdatingCart]);

  return {
    canQueueCheckout,
    captureCheckoutOrigin,
    cart,
    cartErrorAt,
    checkoutError,
    checkoutErrorId,
    handleCheckout,
    isCheckingOut,
    isCheckoutDisabled,
    isCheckoutQueued: checkoutRequest !== null,
    isUpdatingCart,
    requestCheckout,
  };
}

interface CheckoutAddition {
  cartId: Cart["id"];
  errorAt: number;
  quantity: number;
  sellingPlanId: string | null;
  submitted: boolean;
  variantId: string;
}

interface BuyNowOptions {
  onReview: (fallback: CheckoutFallback) => void;
  pending?: boolean;
}

export function useBuyNow({ onReview, pending = false }: BuyNowOptions) {
  const {
    cart,
    cartErrorAt,
    checkoutError,
    captureCheckoutOrigin,
    handleCheckout,
    isCheckingOut,
    isUpdatingCart,
  } = useCheckout();
  const [addition, setAddition] = useState<CheckoutAddition | null>(null);
  const isBuyingNow = addition !== null || isCheckingOut;

  function beginBuyNow(
    variantId: string,
    quantity: number,
    sellingPlanId: string | null = null,
    control?: Element | null,
  ) {
    if (isBuyingNow || isUpdatingCart || pending) return false;
    captureCheckoutOrigin(control);
    setAddition({
      cartId: cart.id,
      errorAt: cartErrorAt,
      quantity: getCartProductQuantity(cart, variantId, sellingPlanId) + quantity,
      sellingPlanId,
      submitted: false,
      variantId,
    });
    return true;
  }

  function markBuyNowSubmitted() {
    setAddition((previous) => (previous ? { ...previous, submitted: true } : null));
  }

  const finishCheckout = useEffectEvent((purchase: CheckoutAddition) => {
    setAddition(null);

    // Hydrogen's submit callback has no result; verify the line after optimistic state settles.
    if (
      purchase.submitted &&
      cartErrorAt === purchase.errorAt &&
      (!purchase.cartId || purchase.cartId === cart.id) &&
      getCartProductQuantity(cart, purchase.variantId, purchase.sellingPlanId) === purchase.quantity
    ) {
      void handleCheckout(cart.checkoutUrl ?? undefined);
    } else {
      onReview("checkout-review");
    }
  });

  useEffect(() => {
    // oxlint-disable-next-line react/set-state-in-effect -- The SDK publishes settled cart state separately from form completion.
    if (addition && !pending && !isUpdatingCart) finishCheckout(addition);
  }, [addition, isUpdatingCart, pending]);

  const reviewFailedCheckout = useEffectEvent(() => onReview("checkout-retry"));
  useEffect(() => {
    if (checkoutError) reviewFailedCheckout();
  }, [checkoutError]);

  return { beginBuyNow, cart, isBuyingNow, isUpdatingCart, markBuyNowSubmitted };
}
