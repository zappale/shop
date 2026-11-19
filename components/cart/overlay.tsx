"use client";

import { Loader2, XIcon } from "lucide-react";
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
import { CartCheckout, CartTotal } from "./summary";
import { CartWarnings } from "./warnings";

function CartCountBadge() {
  const count = useCart((state) => state.data.totalQuantity);
  if (count === 0) return null;
  return (
    <span className="flex size-5 items-center justify-center rounded-full bg-foreground text-xs text-background">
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
        className="gap-0 p-0"
        closeButton={false}
        initialFocus={
          checkoutFallback === "checkout-retry"
            ? () => (checkoutButton.current?.disabled ? null : checkoutButton.current)
            : undefined
        }
        overlay={false}
        side="right"
      >
        <div className="flex h-16 shrink-0 items-center justify-between gap-2 px-2.5">
          <div className="flex items-center gap-1.5">
            <SheetTitle className="font-normal text-xl leading-4">{title}</SheetTitle>
            <CartCountBadge />
          </div>
          <SheetClose
            aria-label="Close cart"
            className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground transition-colors hover:bg-accent hover:text-foreground lg:size-9"
          >
            <XIcon className="size-5" />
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
  const hasPendingLines = useCart((state) => state.pending.lines.size > 0);
  const { checkoutFallback, setOverlayOpen } = useCartDrawer();
  const isRetry = checkoutFallback === "checkout-retry";
  const checkoutNotice = checkoutFallback ? (
    <p className="text-sm text-muted-foreground" role="status">
      {cart.lines.nodes.length > 0
        ? isRetry
          ? "Checkout didn’t open. Your items are in the cart."
          : "Checkout didn’t open. Review your items before checking out."
        : "Checkout didn’t open. Try adding the item again."}
    </p>
  ) : null;
  if ((isLoading || hasPendingLines) && cart.lines.nodes.length === 0) {
    return (
      <div className="flex h-full items-center justify-center gap-2.5" role="status">
        <Loader2 className="size-4 animate-spin" aria-hidden="true" />
        {isLoading ? "Loading cart…" : "Updating cart…"}
      </div>
    );
  }
  if (cart.lines.nodes.length === 0) {
    return (
      <div className="flex h-full flex-col gap-5 px-2.5">
        {checkoutNotice}
        <CartWarnings />
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <h3 className="mb-6 text-2xl">Your cart is empty</h3>
          <Button
            className="h-12 px-8"
            render={<Link href="/collections/all" onNavigate={() => setOverlayOpen(false)} />}
          >
            Continue Shopping
          </Button>
        </div>
      </div>
    );
  }
  return (
    <div className="flex h-full flex-col">
      <div className="grid flex-1 content-start gap-5 overflow-y-auto px-2.5 py-5">
        {checkoutNotice}
        <CartWarnings />
        <CartLineItems lines={cart.lines.nodes} />
      </div>
      <footer className="grid gap-2.5 px-2.5 pt-5 pb-2.5">
        <CartTotal cart={cart} />
        <CartCheckout label={isRetry ? "Retry checkout" : undefined} ref={checkoutButton} />
        <DiscountForm cart={cart} />
      </footer>
    </div>
  );
}
