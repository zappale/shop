import { readFileSync } from "node:fs";
import { dirname, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

const root = fileURLToPath(new URL("../", import.meta.url));
const turboEnv = new Set(JSON.parse(readFileSync(resolve(root, "turbo.json"))).globalEnv);
const exampleEnv = new Set(
  [
    ...readFileSync(resolve(root, ".env.example"), "utf8").matchAll(
      /^\s*#?\s*([A-Z][A-Z0-9_]+)(?==)/gm,
    ),
  ].map((match) => match[1]),
);
const appRuntime = new Set(["next/cache", "next/headers", "next/navigation"]);

function memberKey(node) {
  return node.computed ? node.property.value : node.property.name;
}

export default {
  meta: { name: "storefront" },
  rules: {
    contracts: {
      create(context) {
        const file = relative(root, context.filename).split(sep).join("/");
        const report = (node, message) => context.report({ node, message });

        function checkEnvName(name, node) {
          if (typeof name !== "string") {
            report(node, "Use a static environment key so Turbo can track the build input.");
            return;
          }
          if (!turboEnv.has(name)) report(node, `Add ${name} to turbo.json globalEnv.`);
          if (name !== "NODE_ENV" && !exampleEnv.has(name))
            report(node, `Document ${name} in .env.example.`);
        }

        function checkImport(node) {
          const source = node.source?.value;
          if (typeof source !== "string") return;
          const target = source.startsWith("@/")
            ? source.slice(2)
            : source.startsWith(".")
              ? relative(root, resolve(dirname(context.filename), source))
                  .split(sep)
                  .join("/")
              : "";
          if (
            file.startsWith("agent/tools/") &&
            (/^lib\/(?!shopify\/).*\/server(?:\.[jt]s)?$/.test(target) ||
              target.startsWith("lib/markdown/"))
          )
            report(node, "Read commerce data through the uncached Shopify operation.");
          if (
            /^(app|components)\/.*\.[jt]sx$/.test(file) &&
            /^lib\/shopify\/(transforms|operations)\/.*\/types$/.test(target)
          )
            report(node, "Render the storefront domain model.");
          if (file.endsWith("/action.ts") && /^(lib\/cart\/request|agent\/lib\/cart)$/.test(target))
            report(node, "Cart mutations use Hydrogen handlers at the request boundary.");
          if (
            /\/(server|action)$/.test(target) &&
            (node.importKind === "type" ||
              node.specifiers?.some((item) => item.importKind === "type"))
          )
            report(node, "Import shared types from the domain types module.");
          if (source === "next/link" && file !== "components/ui/link.tsx")
            report(node, "Use the intent-prefetch Link in components/ui/link.");
          if (source === "next/image" && file !== "components/ui/image.tsx")
            report(node, "Use the shared Image with storefront dimensions.");
          if (
            /^(app|components|lib)\//.test(file) &&
            target.startsWith("agent/") &&
            !["app/agent/ucp-profile.json/route.ts", "app/api/agent/session/route.ts"].includes(
              file,
            )
          )
            report(node, "Keep Eve implementations outside the app import graph.");
          if (
            ((file.endsWith("/request.ts") || file === "proxy.ts") &&
              (appRuntime.has(source) || source === "react")) ||
            (file.startsWith("agent/") && appRuntime.has(source))
          )
            report(node, "This module runs outside the App Router request runtime.");
          if (file.startsWith("lib/cart/") && source === "next/cache")
            report(node, "Cart state and mutations are request scoped.");
          if (file.startsWith("lib/shopify/operations/") && source === "next/cache")
            report(node, "Cache the operation in the Next.js domain wrapper.");
          if (
            file.startsWith("components/ui/") &&
            (/^(lib\/content(?:\/|$)|lib\/shopify\/|lib\/.*\/types(?:\.[jt]s)?$)/.test(target) ||
              source.startsWith("@shopify/"))
          )
            report(node, "Pass primitive props into the shared UI.");
        }

        return {
          ImportDeclaration: checkImport,
          ExportAllDeclaration: checkImport,
          ExportNamedDeclaration(node) {
            checkImport(node);
            if (
              file.startsWith("app/") &&
              node.declaration?.declarations?.some(
                (item) => item.id.name === "instant" && item.init?.value === false,
              )
            )
              report(node, "Keep instant navigation enabled on storefront routes.");
          },
          ImportExpression: checkImport,
          ExportDefaultDeclaration(node) {
            if (file.startsWith("components/")) report(node, "Use a named component export.");
            if (/^app\/.*\[[^/]+\].*\/page\.[jt]sx?$/.test(file) && node.declaration.async)
              report(
                node,
                "Keep the dynamic page synchronous and stream its data inside Suspense.",
              );
          },
          JSXOpeningElement(node) {
            if (node.name.name === "img") report(node, "Use the shared storefront Image.");
          },
          ExpressionStatement(node) {
            if (
              /^lib\/(?:cart|auth|customer|shopify\/operations)\//.test(file) &&
              (node.directive === "use cache" || node.directive === "use cache: remote")
            )
              report(node, "Public data caching belongs in the Next.js catalog wrappers.");
          },
          CallExpression(node) {
            if (file.startsWith("lib/shopify/") && node.callee.name === "gql") {
              if (!/#graphql|\/\*\s*GraphQL\s*\*\//i.test(context.sourceCode.getText(node)))
                report(node, "Mark the static document with #graphql or a GraphQL comment.");
              const document = node.arguments[0];
              if (
                typeof document?.value !== "string" &&
                (document?.type !== "TemplateLiteral" || document.expressions.length)
              )
                report(node, "Use a static GraphQL document and pass fragments separately.");
            }
          },
          MemberExpression(node) {
            if (node.object.name !== "process" || memberKey(node) !== "env") return;
            const parent = node.parent;
            if (parent.type === "MemberExpression" && parent.object === node) {
              checkEnvName(memberKey(parent), parent);
            } else if (parent.type === "VariableDeclarator" && parent.id.type === "ObjectPattern") {
              for (const property of parent.id.properties)
                checkEnvName(
                  property.computed
                    ? property.key?.value
                    : (property.key?.name ?? property.key?.value),
                  property,
                );
            } else {
              report(node, "Read named environment variables so Turbo can track build inputs.");
            }
          },
          Program(node) {
            if (
              file === "app/layout.tsx" &&
              !node.body.some(
                (item) =>
                  item.type === "ExportNamedDeclaration" &&
                  item.declaration?.declarations?.some(
                    (binding) =>
                      binding.id.name === "ensureStatic" && binding.init?.value === "prefetch",
                  ),
              )
            )
              report(node, "Set ensureStatic to prefetch in the storefront root layout.");
            if (
              /^lib\/.*\/index\.[jt]s$/.test(file) &&
              node.body.length &&
              node.body.every(
                (item) =>
                  item.type === "ExportAllDeclaration" ||
                  (item.type === "ExportNamedDeclaration" && item.source),
              )
            )
              report(node, "Import directly from the defining module.");
            if (/^app\/.*\[[^/]+\].*\/loading\.[jt]sx?$/.test(file))
              report(node, "Place the dynamic route skeleton inside its page Suspense boundary.");
            if (
              /^app\/(?:.*\/)?(?:page|layout)\.[jt]sx?$/.test(file) &&
              node.body.some((item) => item.directive === "use client")
            )
              report(node, "Move client behavior into a leaf component.");
          },
        };
      },
    },
  },
};
