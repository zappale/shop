import { cn } from "cn";
import type { ComponentProps } from "react";

import { Badge } from "@/components/ui/badge";

interface DiscountBadgeProps extends ComponentProps<"span"> {
  percent: number;
}

export function DiscountBadge({ percent, className, ...props }: DiscountBadgeProps) {
  return (
    <span className={cn("inline-flex items-center", className)} {...props}>
      <Badge className="bg-primary text-primary-foreground">Sale</Badge>
      <span className="sr-only">Save {percent}%</span>
    </span>
  );
}
