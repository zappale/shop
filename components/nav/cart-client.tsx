"use client";

import { HandbagIcon } from "lucide-react";

import { useCartDrawer } from "@/components/cart/context";
import { Link } from "@/components/ui/link";
import { useCart } from "@/lib/cart/client";

interface CartIconClientProps {
  cartLabel: string;
  initialCart: { totalQuantity: number } | null;
}

export function CartIconClient({ cartLabel, initialCart }: CartIconClientProps) {
  const quantity = useCart((state) =>
    state.loading
      ? (initialCart?.totalQuantity ?? state.data.totalQuantity)
      : state.data.totalQuantity,
  );
  const { openOverlay } = useCartDrawer();

  return (
    <Link
      className="flex cursor-pointer items-center justify-center gap-1.5 max-md:size-11 text-foreground hover:text-foreground/80 transition-colors"
      href="/cart"
      onNavigate={(event) => {
        event.preventDefault();
        openOverlay();
      }}
      prefetch={false}
    >
      <span className="relative">
        <HandbagIcon className="size-5" />
        {quantity > 0 && (
          <span className="absolute -top-2 -right-1 flex size-4 items-center justify-center rounded-full bg-foreground text-xxs leading-none text-background">
            {quantity}
          </span>
        )}
      </span>
      <span className="sr-only">{cartLabel}</span>
    </Link>
  );
}
