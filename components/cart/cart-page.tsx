"use client";

import type { ComponentProps, ReactNode } from "react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { Skeleton } from "@/components/ui/skeleton";
import { useSuspenseCart } from "@/lib/cart/client";

import { DiscountForm } from "./discount-form";
import { CartLineItems } from "./line-item";
import { CartCheckout, CartTotal } from "./summary";
import { CartWarnings } from "./warnings";

export function CartPageContent() {
  const { data: cart, pending } = useSuspenseCart((state) => state);

  if (cart.totalQuantity === 0) {
    return (
      <div className="flex flex-col items-center justify-center gap-5 py-10 px-5">
        {pending.lines.size > 0 ? (
          <p className="text-sm text-muted-foreground" role="status">
            Updating cart…
          </p>
        ) : (
          <>
            <h2 className="text-2xl sm:text-3xl">Your cart is empty</h2>
            <Button className="h-12 px-8" render={<Link href="/collections/all" />}>
              Continue Shopping
            </Button>
          </>
        )}
      </div>
    );
  }

  return (
    <CartPageLayout
      checkout={
        <>
          <CartTotal cart={cart} />
          <CartCheckout nativeCheckout />
        </>
      }
      count={
        <span className="flex size-7 items-center justify-center rounded-full bg-foreground text-sm text-background">
          {cart.totalQuantity}
        </span>
      }
      discount={<DiscountForm cart={cart} />}
      warnings={<CartWarnings />}
    >
      <CartLineItems lines={cart.lines.nodes} />
    </CartPageLayout>
  );
}

export function CartPageSkeleton() {
  return (
    <CartPageLayout
      aria-busy="true"
      checkout={
        <>
          <div className="grid gap-1">
            <div className="flex h-7 items-center justify-between">
              <Skeleton className="h-5 w-28" />
              <Skeleton className="h-6 w-20" />
            </div>
            <Skeleton className="h-4 w-48" />
          </div>
          <Skeleton className="h-12 rounded-lg" />
        </>
      }
      count={<Skeleton className="size-7 rounded-full" />}
      discount={
        <div className="flex gap-2.5">
          <Skeleton className="h-9 flex-1" />
          <Skeleton className="h-9 w-18 rounded-lg" />
        </div>
      }
    >
      <ul className="grid gap-5">
        {[0, 1, 2].map((index) => (
          <li key={index} className="flex gap-2.5">
            <Skeleton className="size-18 shrink-0 rounded-none" />
            <div className="grid min-h-18 min-w-0 flex-1 gap-2.5 pt-0.5">
              <div className="flex justify-between gap-2.5">
                <div className="grid flex-1 gap-1">
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
                <Skeleton className="h-5 w-16 shrink-0" />
              </div>
              <div className="flex flex-wrap gap-1.5 self-end">
                <Skeleton className="h-11 w-30 rounded-full lg:h-8 lg:w-22" />
                <Skeleton className="size-11 rounded-full lg:size-8" />
              </div>
            </div>
          </li>
        ))}
      </ul>
    </CartPageLayout>
  );
}

interface CartPageLayoutProps extends ComponentProps<"div"> {
  checkout: ReactNode;
  count: ReactNode;
  discount: ReactNode;
  warnings?: ReactNode;
}

function CartPageLayout({
  checkout,
  children,
  count,
  discount,
  warnings,
  ...props
}: CartPageLayoutProps) {
  return (
    <Page {...props}>
      <Container>
        <Sections>
          <div className="flex items-center gap-2.5">
            <h1 className="text-3xl sm:text-4xl md:text-5xl">Cart</h1>
            {count}
          </div>
          {warnings}
          <div className="grid gap-5 lg:grid-cols-12">
            <div className="lg:col-span-8 xl:col-span-9">{children}</div>
            <aside
              aria-label="Order summary"
              className="max-lg:contents lg:sticky lg:top-20 lg:col-span-4 lg:grid lg:self-start lg:gap-2.5 xl:col-span-3"
            >
              <div className="grid gap-2.5 max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:-mx-5 max-lg:border-t max-lg:border-border max-lg:bg-background max-lg:px-5 max-lg:pt-2.5 max-lg:pb-[max(0.625rem,env(safe-area-inset-bottom))]">
                {checkout}
              </div>
              {discount}
            </aside>
          </div>
        </Sections>
      </Container>
    </Page>
  );
}
