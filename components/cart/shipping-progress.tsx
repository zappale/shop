"use client";

import type { CartData } from "@shopify/hydrogen";
import { CheckCircle2Icon, TruckIcon } from "lucide-react";

import { formatPrice } from "@/lib/money";

const FREE_SHIPPING_THRESHOLD_USD = 50;

interface ShippingProgressProps {
  cart: CartData;
}

export function ShippingProgress({ cart }: ShippingProgressProps) {
  const money = cart.cost.subtotalAmount ?? cart.cost.totalAmount;
  if (!money || money.currencyCode !== "USD") return null;

  const current = Number.parseFloat(money.amount);
  if (Number.isNaN(current)) return null;

  const remaining = Math.max(0, FREE_SHIPPING_THRESHOLD_USD - current);
  const progress = Math.min(100, Math.round((current / FREE_SHIPPING_THRESHOLD_USD) * 100));
  const unlocked = remaining === 0;

  return (
    <div
      className="grid gap-2 rounded-xl border border-border/70 bg-secondary/50 px-3.5 py-3"
      role="status"
    >
      <div className="flex items-center gap-2 text-xs text-foreground">
        {unlocked ? (
          <CheckCircle2Icon className="size-4 shrink-0 text-positive" strokeWidth={1.75} />
        ) : (
          <TruckIcon className="size-4 shrink-0 text-primary" strokeWidth={1.75} />
        )}
        {unlocked ? (
          <span className="font-medium text-positive">
            You&apos;ve unlocked complimentary US standard shipping
          </span>
        ) : (
          <span>
            Add{" "}
            <strong className="font-semibold text-primary tabular-nums">
              {formatPrice({ amount: remaining.toFixed(2), currencyCode: "USD" })}
            </strong>{" "}
            more for complimentary US standard shipping
          </span>
        )}
      </div>
      <div className="h-1.5 w-full overflow-hidden rounded-full bg-border/80">
        <div
          className={
            unlocked
              ? "h-full rounded-full bg-positive transition-[width,background-color] duration-200 ease-out"
              : "h-full rounded-full bg-primary transition-[width,background-color] duration-200 ease-out"
          }
          style={{ width: `${progress}%` }}
        />
      </div>
    </div>
  );
}
