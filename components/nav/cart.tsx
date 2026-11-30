import { HandbagIcon } from "lucide-react";

import { Link } from "@/components/ui/link";
import { getCart } from "@/lib/cart/server";
import { withFallback } from "@/lib/shopify/errors/server";

import { CartIconClient } from "./cart-client";

export async function CartIcon() {
  const cart = await withFallback(getCart(), undefined);
  return <CartIconClient cartLabel="Cart" initialCart={cart ?? null} />;
}

export function CartIconFallback() {
  return (
    <Link
      className="flex items-center justify-center gap-1.5 rounded-full max-md:size-11 md:size-9 text-foreground"
      href="/cart"
      prefetch={false}
    >
      <HandbagIcon className="size-5" strokeWidth={1.75} />
      <span className="sr-only">Cart</span>
    </Link>
  );
}
