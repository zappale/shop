"use client";

import type { ComponentProps } from "react";

import { GlassButton } from "@/components/liquid-glass/glass-button";

import { Button } from "./button";
import { Link } from "./link";

export function ActionLink({
  children,
  secondary = false,
  liquid = false,
  size = "lg",
  className = "",
  ...props
}: ComponentProps<typeof Link> & {
  liquid?: boolean;
  secondary?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  if (!liquid) {
    return (
      <Button
        size={size === "md" ? "default" : size}
        variant={secondary ? "outline" : "default"}
        className={className}
        render={<Link {...props} />}
      >
        {children}
      </Button>
    );
  }
  return (
    <GlassButton
      asChild
      size={size}
      material="tinted"
      className={
        secondary
          ? "bg-card text-foreground ring-1 ring-border"
          : "bg-primary text-primary-foreground"
      }
    >
      <Link {...props} className={className}>
        {children}
      </Link>
    </GlassButton>
  );
}
