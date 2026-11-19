import type { Metadata } from "next";
import { Suspense } from "react";

import { CartViewedTracker } from "@/components/analytics/trackers";
import { CartPageContent, CartPageSkeleton } from "@/components/cart/cart-page";
import { Container } from "@/components/ui/container";

export async function generateMetadata(): Promise<Metadata> {
  return {
    title: "Cart",
    robots: {
      index: false,
      follow: false,
    },
  };
}

async function CheckoutNotice({ searchParams }: Pick<PageProps<"/cart">, "searchParams">) {
  const { checkout } = await searchParams;
  const message =
    checkout === "unavailable"
      ? "Checkout is unavailable. Review your cart and try again."
      : checkout === "review"
        ? "We couldn't confirm your item. Check your cart before trying again."
        : null;
  if (!message) return null;

  return (
    <Container>
      <p className="pt-5 text-sm text-destructive" role="alert">
        {message}
      </p>
    </Container>
  );
}

export default function CartPage({ searchParams }: PageProps<"/cart">) {
  return (
    <>
      <CartViewedTracker />
      <Suspense>
        <CheckoutNotice searchParams={searchParams} />
      </Suspense>
      <Suspense fallback={<CartPageSkeleton />}>
        <CartPageContent />
      </Suspense>
    </>
  );
}
