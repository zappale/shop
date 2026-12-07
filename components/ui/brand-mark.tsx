import { cn } from "cn";
import type { ComponentProps } from "react";

interface BrandMarkProps extends ComponentProps<"svg"> {}

export function BrandMark({ className, ...props }: BrandMarkProps) {
  return (
    <svg
      aria-hidden="true"
      className={cn("size-7 shrink-0 rounded-md", className)}
      viewBox="0 0 1254 1254"
      xmlns="http://www.w3.org/2000/svg"
      {...props}
    >
      <rect fill="#272c30" height="1254" rx="220" width="1254" />
      <path
        d="M382 227h535c114 0 154 91 79 167L466 896h390c91 0 145-56 120-136-3-9 4-8 11-5 49 25 68 86 59 141-14 83-74 131-159 131H341c-111 0-139-59-100-124 4-7 10-13 17-20l573-543H399c-94 0-151 57-121 129 2 6-4 6-9 4-64-27-77-118-43-177 33-51 88-69 156-69Z"
        fill="#ffffff"
      />
    </svg>
  );
}
