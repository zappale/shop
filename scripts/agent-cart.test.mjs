import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

test("Eve confirms a cart write only for the session cart and never retries an uncertain write", async (t) => {
  const transport = new URL(
    "data:text/javascript," +
      encodeURIComponent(`
    export const fixture = { calls: [], response: undefined };
    export const createCartCookie = id => "cart=" + id + "; Path=/";
    export const createShopifyRequestContext = () => ({});
    export const createCartServerHandlers = () => ({
      async post({request}) {
        fixture.calls.push({ cookie: request.headers.get("cookie"), payload: await request.json() });
        if (fixture.response instanceof Error) throw fixture.response;
        return fixture.response;
      },
    });
  `),
  ).href;
  const hook = registerHooks({
    resolve(name, context, next) {
      if (name === "@shopify/hydrogen") return { url: transport, shortCircuit: true };
      if (name === "../../lib/config")
        return { url: new URL("../lib/config/index.ts", import.meta.url).href, shortCircuit: true };
      if (name === "../../lib/shopify/fragments/cart")
        return {
          url: "data:text/javascript,export const CART_FRAGMENT = null;",
          shortCircuit: true,
        };
      if (name === "../../lib/shopify/storefront/server")
        return {
          url: "data:text/javascript,export const createRequestStorefrontClient = () => ({});",
          shortCircuit: true,
        };
      return next(name, context);
    },
  });
  t.after(() => hook.deregister());
  const { fixture } = await import(transport);
  const { getSessionCartId, mutateCart } = await import("../agent/lib/cart.ts");
  const cartId = getSessionCartId({
    session: { auth: { current: { attributes: { cartId: "session-cart" } } } },
  });
  assert.equal(cartId, "session-cart");
  assert.equal(getSessionCartId({ session: { auth: { current: null } } }), undefined);
  const change = { note: "Leave at desk" };
  assert.ok((await mutateCart(undefined, change)).error);
  assert.equal(fixture.calls.length, 0);
  for (const response of [
    new Error("Disconnected after dispatch"),
    { type: "json", data: { cart: { id: "other-cart" } } },
    { type: "json", data: { cart: null } },
    { type: "json", data: { cart: { id: cartId }, userErrors: [{ message: "Rejected" }] } },
  ]) {
    fixture.response = response;
    const before = fixture.calls.length;
    const result = await mutateCart(cartId, change);
    assert.ok(result.error);
    assert.equal(result.cartUpdated, undefined);
    assert.equal(fixture.calls.length, before + 1);
    assert.deepEqual(fixture.calls.at(-1), { cookie: "cart=session-cart", payload: change });
  }
  fixture.response = {
    type: "json",
    data: { cart: { id: cartId }, warnings: [{ message: "Limited stock" }] },
  };
  assert.deepEqual(await mutateCart(cartId, change), {
    cartUpdated: true,
    warnings: ["Limited stock"],
  });
});
