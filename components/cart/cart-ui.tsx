import { CartNotifications } from "./notifications";
import { CartOverlay } from "./overlay";

export function CartUI() {
  return (
    <>
      <CartNotifications />
      <CartOverlay description="Review your bag items and proceed to checkout" title="Your Bag" />
    </>
  );
}
