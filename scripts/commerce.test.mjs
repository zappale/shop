import assert from "node:assert/strict";
import { readdirSync } from "node:fs";
import { test } from "node:test";

import { AGENT_TOOL } from "../lib/agent/tools/index.ts";
import { getCartProductQuantity } from "../lib/cart/index.ts";
import { sanitizeShopifyHtml } from "../lib/shopify/html/server.ts";

test("every storefront tool name resolves to an Eve tool", () => {
  const authored = readdirSync(new URL("../agent/tools/", import.meta.url))
    .filter((file) => file.endsWith(".ts"))
    .map((file) => file.slice(0, -3));
  assert.deepEqual(Object.values(AGENT_TOOL).sort(), authored.sort());
});

test("buy-now quantity keeps custom cart lines and selling plans separate", () => {
  const line = (variant, quantity, plan, attributes = []) => ({
    attributes,
    merchandise: { id: variant },
    quantity,
    sellingPlanAllocation: plan ? { sellingPlan: { id: plan } } : null,
  });
  const cart = {
    lines: {
      nodes: [
        line("shirt", 2),
        line("shirt", 1),
        line("shirt", 3, "monthly"),
        line("shirt", 5, null, [{ key: "gift", value: "Alex" }]),
        line("hat", 8),
      ],
    },
  };
  assert.equal(getCartProductQuantity(cart, "shirt", null), 3);
  assert.equal(getCartProductQuantity(cart, "shirt", "monthly"), 3);
  assert.equal(getCartProductQuantity(cart, "shirt", "weekly"), 0);
});

test("Shopify rich text preserves store content and allowlisted video embeds", () => {
  assert.equal(
    sanitizeShopifyHtml(
      '<p onclick="alert(1)">Cotton</p><script>bad()</script><iframe src="https://example.org/video"></iframe><iframe src="https://www.youtube.com/embed/123"></iframe>',
    ),
    '<p>Cotton</p><iframe src="https://www.youtube.com/embed/123"></iframe>',
  );
  assert.equal(sanitizeShopifyHtml(""), "");
});
