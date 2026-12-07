import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

test("public actions reject malformed arguments before reading request state or Shopify", async (t) => {
  const dependencies = new Map([
    ["next/cache", ["refresh"]],
    ["next/navigation", ["unstable_rethrow"]],
    ["@/lib/collections", ["resolveBrowseParams"]],
    ["@/lib/product", ["toProductFormInput"]],
    ["@/lib/product/server", ["getProduct"]],
    [
      "@/lib/shopify/operations/products/server",
      ["fetchProductVariant", "fetchCollectionProducts", "fetchSearchIndexProducts"],
    ],
    [
      "@/lib/shopify/operations/customer/server",
      [
        "createCustomerAddress",
        "deleteCustomerAddress",
        "updateCustomerAddress",
        "updateCustomerProfile",
      ],
    ],
  ]);
  const hook = registerHooks({
    resolve(name, context, next) {
      const exports = dependencies.get(name);
      if (!exports) return next(name, context);
      const source = exports
        .map((fn) => `export function ${fn}() { throw new Error("Unexpected call to ${fn}"); }`)
        .join("\n");
      const constants = name === "@/lib/collections" ? "export const PRODUCTS_PER_PAGE = 40;" : "";
      return {
        shortCircuit: true,
        url: `data:text/javascript,${encodeURIComponent(source + constants)}`,
      };
    },
  });
  t.after(() => hook.deregister());
  const [browse, product, customer] = await Promise.all([
    import("../lib/collections/action.ts"),
    import("../lib/product/action.ts"),
    import("../lib/customer/action.ts"),
  ]);
  const page = { cursor: "cursor", search: "", source: { type: "search" } };
  for (const invalid of [
    null,
    { ...page, cursor: "" },
    { ...page, extra: true },
    { ...page, source: { type: "search", extra: true } },
  ]) {
    const result = await browse.loadMoreBrowseProductsAction(invalid);
    assert.deepEqual(result.products, []);
    assert.equal(result.pageInfo.hasNextPage, false);
  }
  assert.equal(await product.loadQuickShopProductAction(null), null);
  assert.equal(
    await product.loadQuickShopProductAction("shirt", [{ name: "Size", value: "M", extra: true }]),
    null,
  );
  assert.equal((await customer.createAddressAction({ extra: true }, false)).success, false);
  assert.equal((await customer.updateAddressAction("", {}, false)).success, false);
  assert.equal((await customer.deleteAddressAction({ id: "x" })).success, false);
  assert.equal(
    (await customer.updateProfileAction({ firstName: "Jane", lastName: "Doe", extra: true }))
      .success,
    false,
  );
});
