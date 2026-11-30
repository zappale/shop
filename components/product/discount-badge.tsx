import { cn } from "cn";
import type { ComponentProps } from "react";

interface DiscountBadgeProps extends ComponentProps<"span"> {
  percent: number;
}

export function DiscountBadge({ percent, className, ...props }: DiscountBadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-primary/10 px-2.5 py-0.5 text-xs font-medium tracking-wide text-primary tabular-nums",
        className,
      )}
      {...props}
    >
      Save {percent}%
    </span>
  );
}
