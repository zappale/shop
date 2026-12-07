import { cn } from "cn";
import type { ComponentProps } from "react";

export function Prose({ className, ...props }: ComponentProps<"article">) {
  return (
    <article
      className={cn(
        "prose prose-neutral prose-headings:font-serif prose-headings:font-medium prose-headings:tracking-tight prose-a:text-foreground prose-a:underline-offset-4",
        className,
      )}
      {...props}
    />
  );
}
