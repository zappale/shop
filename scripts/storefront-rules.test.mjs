import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { copyFileSync, mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join } from "node:path";
import { test } from "node:test";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));

test("storefront rules run through the project's Oxlint configuration", (t) => {
  const directory = mkdtempSync(join(tmpdir(), "shop-lint-"));
  t.after(() => rmSync(directory, { force: true, recursive: true }));
  function write(path, source) {
    mkdirSync(dirname(join(directory, path)), { recursive: true });
    writeFileSync(join(directory, path), source);
  }
  function lint() {
    return spawnSync(join(root, "node_modules/.bin/oxlint"), ["--format", "json", "."], {
      cwd: directory,
      encoding: "utf8",
    });
  }
  mkdirSync(join(directory, "scripts"));
  for (const path of [".oxlintrc.json", "scripts/storefront-rules.mjs"]) {
    copyFileSync(join(root, path), join(directory, path));
  }
  write(".env.example", '# EXAMPLE_ONLY="1"\n# COMPLETE="1"\n');
  write("turbo.json", JSON.stringify({ globalEnv: ["TURBO_ONLY", "COMPLETE", "NODE_ENV"] }));
  write(
    "app/robots.ts",
    `export const flags = [process.env.EXAMPLE_ONLY, process.env["TURBO_ONLY"], process.env.COMPLETE, process.env.NODE_ENV];`,
  );
  write("lib/shopify/operations/example/server.ts", 'export { cacheTag } from "next/cache";');
  write("agent/tools/example.ts", 'export const read = () => import("next/headers");');
  write(
    "components/ui/example.tsx",
    'import type { Cart } from "../../lib/cart/types"; export type Props = Cart;',
  );
  write("app/items/[id]/loading.tsx", "export default function Loading() { return null; }");
  const invalid = lint();
  assert.equal(invalid.status, 1, invalid.stderr);
  const diagnostics = JSON.parse(invalid.stdout).diagnostics.filter(
    (item) => item.code === "storefront(contracts)",
  );
  assert.deepEqual(diagnostics.map((item) => item.filename).sort(), [
    "agent/tools/example.ts",
    "app/items/[id]/loading.tsx",
    "app/robots.ts",
    "app/robots.ts",
    "components/ui/example.tsx",
    "lib/shopify/operations/example/server.ts",
  ]);
  assert(diagnostics.some((item) => item.message.includes("Add EXAMPLE_ONLY to turbo.json")));
  assert(diagnostics.some((item) => item.message.includes("Document TURBO_ONLY in .env.example")));
  for (const directoryName of ["agent", "app", "components", "lib"])
    rmSync(join(directory, directoryName), { recursive: true });
  write("app/robots.ts", "export const { COMPLETE: flag } = process.env;");
  write("components/ui/link.tsx", 'export { default as Link } from "next/link";');
  write("app/agent/ucp-profile.json/route.ts", 'export { profile } from "@/agent/lib/profile";');
  const valid = lint();
  assert.equal(valid.status, 0, valid.stdout + valid.stderr);
});
