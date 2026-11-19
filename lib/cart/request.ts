import {
  createCartServerHandlers,
  createShopifyRouteHandler,
  getCartId,
  parseCartRequest,
  type ShopifyRouteHandlerContext,
} from "@shopify/hydrogen";

import { getCustomerRequestOrigin, type getHydrogenCustomerSession } from "@/lib/auth/request";
import { shopConfig } from "@/lib/config";
import { CART_FRAGMENT } from "@/lib/shopify/fragments/cart";

import { BUY_NOW_PATH, getCartProductQuantity } from "./index";
import type { Cart } from "./types";

export const cartHandlers = createCartServerHandlers({ fragment: CART_FRAGMENT });

const REVIEW_CART_PATH = "/cart?checkout=review";

function redirectAfterBuyNow(location = REVIEW_CART_PATH, mutationHeaders?: HeadersInit) {
  const headers = new Headers(mutationHeaders);
  headers.set("cache-control", "private, no-store");
  return { headers, location, type: "redirect" } as const;
}

export const buyNowHandlers = {
  post: createShopifyRouteHandler(
    BUY_NOW_PATH,
    "POST",
    async ({
      request,
      storefrontClient,
    }: Pick<ShopifyRouteHandlerContext, "request" | "storefrontClient">) => {
      if (
        shopConfig.auth.isEnabled ||
        request.headers.get("origin") !== getCustomerRequestOrigin(request)
      ) {
        return redirectAfterBuyNow();
      }

      try {
        const { action, cartId: bodyCartId } = await parseCartRequest(request);
        if (action.intent !== "add" || bodyCartId || action.lines.length !== 1)
          return redirectAfterBuyNow();
        const [line] = action.lines;
        if (
          line.quantity < 1 ||
          line.quantity > 99 ||
          line.sellingPlanId ||
          line.attributes?.length
        ) {
          return redirectAfterBuyNow();
        }

        const cartUrl = new URL("/api/cart", request.url);
        const headers = new Headers(request.headers);
        headers.delete("content-length");
        headers.set("content-type", "application/json");
        const cartId = getCartId({ cookie: headers.get("cookie") ?? undefined });
        let previousQuantity = 0;
        if (cartId) {
          const { data } = await cartHandlers.get({
            request: new Request(cartUrl, { headers }),
            storefrontClient,
          });
          if (!data.cart || data.errors?.length) return redirectAfterBuyNow();
          previousQuantity = getCartProductQuantity(data.cart, line.merchandiseId, null);
        }

        const result = await cartHandlers.post({
          request: new Request(cartUrl, {
            body: JSON.stringify({ lines: [line] }),
            headers,
            method: "POST",
          }),
          storefrontClient,
        });
        if (result.type !== "json") return redirectAfterBuyNow(REVIEW_CART_PATH, result.headers);

        // The SDK exposes its cart with the same fragment as GET, but types this JSON payload generically.
        const cart = result.data.cart as Cart | null | undefined;
        const hasErrors =
          Array.isArray(result.data.userErrors) && result.data.userErrors.length > 0;
        const hasWarnings = Array.isArray(result.data.warnings) && result.data.warnings.length > 0;
        const confirmed =
          cart?.checkoutUrl &&
          (!cartId || cart.id === cartId) &&
          !hasErrors &&
          !hasWarnings &&
          getCartProductQuantity(cart, line.merchandiseId, null) ===
            previousQuantity + line.quantity;

        return redirectAfterBuyNow(confirmed ? cart.checkoutUrl : REVIEW_CART_PATH, result.headers);
      } catch {
        return redirectAfterBuyNow();
      }
    },
  ),
};

export function createCustomerCartHandlers(
  customerSession: Awaited<ReturnType<typeof getHydrogenCustomerSession>>,
) {
  return createCartServerHandlers({
    customerSession,
    fragment: CART_FRAGMENT,
  });
}
