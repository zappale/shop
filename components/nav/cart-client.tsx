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
      aria-label={cartLabel}
      className="flex cursor-pointer items-center justify-center gap-1.5 rounded-full header-action text-foreground transition-colors hover:bg-accent hover:text-foreground"
      href="/cart"
      onNavigate={(event) => {
        event.preventDefault();
        openOverlay();
      }}
      prefetch={false}
    >
      <span className="relative">
        <HandbagIcon className="size-5" strokeWidth={1.75} />
        {quantity > 0 && (
          <span className="absolute -top-2 -right-2 flex min-w-4.5 h-4.5 items-center justify-center rounded-full bg-primary px-1 text-xxs font-medium leading-none text-primary-foreground">
            {quantity}
          </span>
        )}
      </span>
      <span className="sr-only">{cartLabel}</span>
    </Link>
  );
}
