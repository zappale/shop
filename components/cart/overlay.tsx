"use client";

import { HandbagIcon, Loader2, XIcon } from "lucide-react";
import { type Ref, useRef } from "react";

import { Button } from "@/components/ui/button";
import { Link } from "@/components/ui/link";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
} from "@/components/ui/sheet";
import { useCart } from "@/lib/cart/client";

import { useCartDrawer } from "./context";
import { DiscountForm } from "./discount-form";
import { CartLineItems } from "./line-item";
import { ShippingProgress } from "./shipping-progress";
import { CartCheckout, CartTotal } from "./summary";
import { CartWarnings } from "./warnings";

function CartCountBadge() {
  const count = useCart((state) => state.data.totalQuantity);
  if (count === 0) return null;
  return (
    <span className="flex min-w-5 h-5 items-center justify-center rounded-full bg-primary px-1.5 text-xs font-medium text-primary-foreground tabular-nums">
      {count}
    </span>
  );
}

interface CartOverlayProps {
  description: string;
  title: string;
}

export function CartOverlay({ description, title }: CartOverlayProps) {
  const { checkoutFallback, isOverlayOpen, setOverlayOpen } = useCartDrawer();
  const checkoutButton = useRef<HTMLButtonElement>(null);

  return (
    <Sheet open={isOverlayOpen} onOpenChange={setOverlayOpen}>
      <SheetContent
        className="gap-0 bg-background p-0"
        closeButton={false}
        initialFocus={
          checkoutFallback === "checkout-retry"
            ? () => (checkoutButton.current?.disabled ? null : checkoutButton.current)
            : undefined
        }
        overlay
        side="right"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 border-b border-border px-6">
          <div className="flex items-center gap-2.5">
            <SheetTitle className="font-serif text-2xl font-medium tracking-[-0.02em] leading-none">
              {title}
            </SheetTitle>
            <CartCountBadge />
          </div>
          <SheetClose
            render={<Button size="icon" variant="ghost" />}
            aria-label="Close cart"
            className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-primary hover:text-primary-foreground"
          >
            <XIcon className="size-4" />
          </SheetClose>
        </div>
        <SheetDescription className="sr-only">{description}</SheetDescription>
        <OverlayContent checkoutButton={checkoutButton} />
      </SheetContent>
    </Sheet>
  );
}

function OverlayContent({ checkoutButton }: { checkoutButton: Ref<HTMLButtonElement> }) {
  const cart = useCart((state) => state.data);
  const isLoading = useCart((state) => state.loading);
  const isRevalidating = useCart((state) => state.revalidating);
  const hasPendingLines = useCart((state) => state.pending.lines.size > 0);
  const { checkoutFallback, setOverlayOpen } = useCartDrawer();
  const isRetry = checkoutFallback === "checkout-retry";
  const checkoutNotice = checkoutFallback ? (
    <p
      className="rounded-xl border border-border/70 bg-card px-3.5 py-2.5 text-sm text-muted-foreground"
      role="status"
    >
      {cart.lines.nodes.length > 0
        ? isRetry
          ? "Checkout didn’t open. Your items are in the bag."
          : "Checkout didn’t open. Review your items before checking out."
        : "Checkout didn’t open. Try adding the item again."}
    </p>
  ) : null;
  if ((isLoading || isRevalidating || hasPendingLines) && cart.lines.nodes.length === 0) {
    return (
      <div
        className="flex h-full items-center justify-center gap-2.5 text-sm text-muted-foreground"
        role="status"
      >
        <Loader2 className="size-4 animate-spin text-foreground" aria-hidden="true" />
        {isLoading ? "Loading bag…" : "Updating bag…"}
      </div>
    );
  }
  if (cart.lines.nodes.length === 0) {
    return (
      <div className="flex h-full flex-col gap-5 px-5 py-6">
        {checkoutNotice}
        <CartWarnings />
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center">
          <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-foreground">
            <HandbagIcon className="size-6" strokeWidth={1.5} />
          </div>
          <div className="grid gap-1.5">
            <h3 className="font-serif text-2xl font-normal text-foreground">
              Your jewelry bag is empty
            </h3>
            <p className="max-w-xs text-sm text-muted-foreground">
              Explore everyday chains, rings, and bracelets—complimentary US shipping starts at $50.
            </p>
          </div>
          <Button
            className="mt-2 h-12 px-8"
            render={<Link href="/collections/all" onNavigate={() => setOverlayOpen(false)} />}
          >
            Shop All Jewelry
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="grid flex-1 content-start gap-5 overflow-y-auto px-5 py-5">
        <ShippingProgress cart={cart} />
        {checkoutNotice}
        <CartWarnings />
        <CartLineItems lines={cart.lines.nodes} />
      </div>
      <footer className="grid gap-3 border-t border-border/70 bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
        <CartTotal cart={cart} />
        <CartCheckout label={isRetry ? "Retry checkout" : undefined} ref={checkoutButton} />
        <DiscountForm cart={cart} />
      </footer>
    </div>
  );
}
