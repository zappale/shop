import { BUY_NOW_PATH } from "@/lib/cart";
import { shopConfig } from "@/lib/config";

// Native purchase buttons can submit before React attaches the cart handlers.
const BUY_NOW_SUBMISSION_GUARD = `(() => {
  let submitted = false;
  document.addEventListener("submit", (event) => {
    if (!(event.target instanceof HTMLFormElement)) return;
    const buyNow = event.submitter?.getAttribute("formaction") === ${JSON.stringify(BUY_NOW_PATH)};
    if (!buyNow && event.target.getAttribute("action") !== "/api/cart") return;
    if (submitted) {
      event.preventDefault();
      return;
    }
    submitted = buyNow;
  }, true);
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) submitted = false;
  });
})();`;

export function BuyNowScript() {
  return shopConfig.auth.isEnabled ? null : <script>{BUY_NOW_SUBMISSION_GUARD}</script>;
}
