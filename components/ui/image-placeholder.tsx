import { cn } from "cn";
import { ImageIcon } from "lucide-react";
import type { ComponentProps } from "react";

interface ImagePlaceholderProps extends ComponentProps<"div"> {
  iconClassName?: string;
}

function ImagePlaceholder({ className, iconClassName, ...props }: ImagePlaceholderProps) {
  return (
    <div
      data-slot="image-placeholder"
      className={cn("flex items-center justify-center bg-secondary/70", className)}
      {...props}
    >
      <ImageIcon
        aria-hidden
        strokeWidth={1.25}
        className={cn("h-auto w-1/4 max-w-28 text-muted-foreground/35", iconClassName)}
      />
    </div>
  );
}

export { ImagePlaceholder };
