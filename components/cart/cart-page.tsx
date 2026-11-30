"use client";

import { HandbagIcon } from "lucide-react";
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
import { ShippingProgress } from "./shipping-progress";
import { CartCheckout, CartTotal } from "./summary";
import { CartWarnings } from "./warnings";

export function CartPageContent() {
  const { data: cart, pending } = useSuspenseCart((state) => state);

  if (cart.totalQuantity === 0) {
    return (
      <Page>
        <Container>
          <div className="flex flex-col items-center justify-center gap-4 rounded-2xl border border-border/70 bg-card px-5 py-16 text-center">
            {pending.lines.size > 0 ? (
              <p className="text-sm text-muted-foreground" role="status">
                Updating bag…
              </p>
            ) : (
              <>
                <div className="flex size-14 items-center justify-center rounded-full bg-secondary text-primary">
                  <HandbagIcon className="size-6" strokeWidth={1.5} />
                </div>
                <div className="grid gap-1.5">
                  <h1 className="font-serif text-3xl font-normal text-foreground sm:text-4xl">
                    Your jewelry bag is empty
                  </h1>
                  <p className="max-w-md text-sm text-muted-foreground">
                    Discover everyday chains, sculptural rings, and bracelets—complimentary US
                    standard shipping on orders $50+.
                  </p>
                </div>
                <Button className="mt-2 h-12 px-8" render={<Link href="/collections/all" />}>
                  Shop All Jewelry
                </Button>
              </>
            )}
          </div>
        </Container>
      </Page>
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
        <span className="flex min-w-7 h-7 items-center justify-center rounded-full bg-primary px-2 text-sm font-medium text-primary-foreground tabular-nums">
          {cart.totalQuantity}
        </span>
      }
      discount={<DiscountForm cart={cart} />}
      shipping={<ShippingProgress cart={cart} />}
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
          <Skeleton className="h-12 rounded-full" />
        </>
      }
      count={<Skeleton className="size-7 rounded-full" />}
      discount={
        <div className="flex gap-2.5">
          <Skeleton className="h-9 flex-1 rounded-md" />
          <Skeleton className="h-9 w-18 rounded-full" />
        </div>
      }
      shipping={<Skeleton className="h-16 w-full rounded-xl" />}
    >
      <ul className="grid gap-5">
        {[0, 1, 2].map((index) => (
          <li key={index} className="flex gap-3.5">
            <Skeleton className="size-20 shrink-0 rounded-xl" />
            <div className="grid min-h-20 min-w-0 flex-1 gap-2.5 pt-0.5">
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
  shipping?: ReactNode;
  warnings?: ReactNode;
}

function CartPageLayout({
  checkout,
  children,
  count,
  discount,
  shipping,
  warnings,
  ...props
}: CartPageLayoutProps) {
  return (
    <Page className="pt-6 md:pt-10" {...props}>
      <Container>
        <Sections className="gap-6">
          <div className="flex items-center gap-3">
            <h1 className="font-serif text-3xl font-normal text-foreground sm:text-4xl md:text-5xl">
              Your Bag
            </h1>
            {count}
          </div>
          {warnings}
          <div className="grid gap-8 lg:grid-cols-12">
            <div className="grid content-start gap-6 lg:col-span-7 xl:col-span-8">
              {shipping}
              <div className="rounded-2xl border border-border/70 bg-card p-5 sm:p-6">
                {children}
              </div>
            </div>
            <aside
              aria-label="Order summary"
              className="max-lg:contents lg:sticky lg:top-22 lg:col-span-5 lg:grid lg:self-start lg:gap-4 lg:rounded-2xl lg:border lg:border-border/70 lg:bg-card lg:p-6 xl:col-span-4"
            >
              <div className="grid gap-3 max-lg:sticky max-lg:bottom-0 max-lg:z-10 max-lg:-mx-5 max-lg:border-t max-lg:border-border/80 max-lg:bg-background/95 max-lg:px-5 max-lg:pt-3 max-lg:pb-[max(0.75rem,env(safe-area-inset-bottom))] max-lg:shadow-[0_-6px_24px_rgba(30,21,24,0.08)] max-lg:backdrop-blur-md">
                {checkout}
              </div>
              <div className="lg:border-t lg:border-border/60 lg:pt-4">{discount}</div>
            </aside>
          </div>
        </Sections>
      </Container>
    </Page>
  );
}
