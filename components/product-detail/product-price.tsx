import { cn } from "cn";
import type { ComponentProps } from "react";

import { DiscountBadge } from "@/components/product/discount-badge";
import { Price } from "@/components/product/price";
import { getDiscountPercent, isMarkedDown } from "@/lib/product";

interface ProductPriceProps extends ComponentProps<"div"> {
  amount: string;
  currencyCode: string;
  compareAtAmount?: string;
}

export function ProductPrice({
  amount,
  currencyCode,
  compareAtAmount,
  className,
  ...props
}: ProductPriceProps) {
  const markedDown = isMarkedDown(amount, compareAtAmount);
  const discountPercent = getDiscountPercent(amount, compareAtAmount);
  return (
    <div className={cn("flex flex-wrap items-baseline gap-2.5", className)} {...props}>
      <Price amount={amount} currencyCode={currencyCode} className="text-2xl font-semibold" />
      {markedDown && (
        <Price
          amount={compareAtAmount}
          currencyCode={currencyCode}
          className="text-lg font-normal text-muted-foreground/70 line-through"
        />
      )}
      {discountPercent !== null ? <DiscountBadge percent={discountPercent} /> : null}
    </div>
  );
}
