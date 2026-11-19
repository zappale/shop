import {
  type CartUserError,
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

type CartRequestContext = Pick<ShopifyRouteHandlerContext, "request" | "storefrontClient">;

const CART_COOKIE_PREFIX = "cart=";
const hydrogenCartHandlers = createCartServerHandlers({ fragment: CART_FRAGMENT });

export const cartHandlers = {
  get: hydrogenCartHandlers.get,
  post: createShopifyRouteHandler(
    hydrogenCartHandlers.post.pathname,
    "POST",
    async (context: CartRequestContext) => {
      const result = await hydrogenCartHandlers.post(context);
      // The SDK checks form referrers against the request URL, which can have an internal origin behind a proxy.
      if (result.type === "redirect" && result.location === "/") {
        const origin = getCustomerRequestOrigin(context.request);
        const referrer = URL.parse(context.request.headers.get("referer") ?? "");
        if (referrer?.origin === origin && context.request.headers.get("origin") === origin) {
          return { ...result, location: origin + referrer.pathname + referrer.search };
        }
      }
      if (result.type !== "json") return result;

      const userErrors = result.data.userErrors;
      if (!Array.isArray(userErrors) || userErrors.length === 0) return result;

      // Shopify can confirm a replacement cart while reporting the old cart ID as invalid.
      const cart = result.data.cart as Cart | null | undefined;
      const replacedCookie = new Headers(result.headers)
        .getSetCookie()
        .some((cookie) => cookie.startsWith(CART_COOKIE_PREFIX));
      if (!replacedCookie || !cart?.checkoutUrl || !cart.totalQuantity) return result;

      return {
        ...result,
        data: {
          ...result.data,
          userErrors: userErrors.filter(
            (error: CartUserError) =>
              !(
                error.code === "INVALID" &&
                error.field?.length === 1 &&
                error.field[0] === "cartId"
              ),
          ),
        },
      };
    },
  ),
};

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
    async ({ request, storefrontClient }: CartRequestContext) => {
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
        const cookie = headers.get("cookie") ?? "";
        let cartId = getCartId({ cookie });
        let previousQuantity = 0;
        if (cartId) {
          const { data } = await cartHandlers.get({
            request: new Request(cartUrl, { headers }),
            storefrontClient,
          });
          if (data.errors?.length) return redirectAfterBuyNow();
          if (data.cart) {
            previousQuantity = getCartProductQuantity(data.cart, line.merchandiseId, null);
          } else {
            cartId = null;
            headers.set(
              "cookie",
              cookie
                .split(";")
                .filter((entry) => !entry.trimStart().startsWith(CART_COOKIE_PREFIX))
                .join(";"),
            );
          }
        }

        const result = await hydrogenCartHandlers.post({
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
