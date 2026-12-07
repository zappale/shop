"use client";

import { useEffect, useRef } from "react";

import { toast } from "@/components/liquid-glass/glass-toast";
import { useCart } from "@/lib/cart/client";

export function CartNotifications() {
  const pending = useCart(
    (state) => state.loading || state.revalidating || state.pending.lines.size > 0,
  );
  const quantity = useCart((state) => state.data.totalQuantity);
  const errors = useCart((state) => state.errors);
  const previous = useRef<number | null>(null);
  const adding = useRef(false);
  useEffect(() => {
    function trackAdd(event: SubmitEvent) {
      if (
        event.defaultPrevented ||
        !(event.target instanceof HTMLFormElement) ||
        !event.target.elements.namedItem("merchandiseId")
      )
        return;
      adding.current = event.submitter?.getAttribute("name") !== "buy-now";
    }
    document.addEventListener("submit", trackAdd, true);
    return () => document.removeEventListener("submit", trackAdd, true);
  }, []);
  useEffect(() => {
    if (pending) return;
    if (adding.current && previous.current !== null && quantity > previous.current)
      toast.success("Added to cart");
    previous.current = quantity;
    adding.current = false;
  }, [quantity, pending]);
  useEffect(() => {
    if (!errors.lastUpdatedAt) return;
    const message =
      errors.network.at(-1)?.message ??
      [...errors.lines.values(), errors.cart].flatMap((group) => group.userErrors)[0]?.message;
    if (message) toast.error(message);
  }, [errors.lastUpdatedAt, errors.network, errors.lines, errors.cart]);
  return null;
}
