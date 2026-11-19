import type { Cart } from "./types";

export const BUY_NOW_PATH = "/api/cart/buy-now";

export function getCartProductQuantity(
  cart: Cart,
  variantId: string,
  sellingPlanId: string | null,
) {
  return cart.lines.nodes.reduce(
    (quantity, line) =>
      line.merchandise.id === variantId &&
      (line.sellingPlanAllocation?.sellingPlan.id ?? null) === sellingPlanId &&
      line.attributes.length === 0
        ? quantity + line.quantity
        : quantity,
    0,
  );
}
