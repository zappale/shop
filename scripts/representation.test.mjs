import assert from "node:assert/strict";
import { registerHooks } from "node:module";
import { test } from "node:test";

test("Markdown negotiation applies only to supported public storefront reads", async (t) => {
  const hook = registerHooks({
    resolve(name, context, next) {
      if (name === "@/lib/config")
        return { shortCircuit: true, url: new URL("../lib/config/index.ts", import.meta.url).href };
      return next(name, context);
    },
  });
  t.after(() => hook.deregister());
  const { getMarkdownRewritePath, markdownHeaders } =
    await import("../lib/markdown/representation/index.ts");
  function rewrite(path, accept, method = "GET") {
    return getMarkdownRewritePath(
      new Request(new URL(path, "https://shop.example"), { headers: { accept }, method }),
    );
  }
  assert.equal(rewrite("/index.md", "*/*"), "/md");
  assert.equal(rewrite("/collections/all.md", "*/*"), "/md/collections/all");
  assert.equal(rewrite("/products/ring", "text/markdown", "HEAD"), "/md/products/ring");
  assert.equal(rewrite("/search?q=pendant", "text/html;q=0.3, text/markdown"), "/md/search");
  assert.equal(rewrite("/products/ring", "text/markdown;q=0, */*"), null);
  assert.equal(rewrite("/products/ring", "*/*"), null);
  assert.equal(rewrite("/products/ring.md", "text/markdown", "POST"), null);
  for (const path of [
    "/account",
    "/account/orders",
    "/cart",
    "/api/cart",
    "/api/ucp/mcp",
    "/eve/v1",
  ])
    assert.equal(rewrite(path, "text/markdown"), null);
  const headers = markdownHeaders({
    cacheControl: "public, max-age=60",
    pathname: "/products/ring",
  });
  assert.equal(headers.get("Vary"), "Accept");
  assert.equal(headers.get("X-Robots-Tag"), "noindex");
  assert.equal(headers.get("Content-Type"), "text/markdown; charset=utf-8");
  assert.equal(headers.get("Cache-Control"), "public, max-age=60");
});
