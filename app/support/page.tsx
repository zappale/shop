import type { Metadata } from "next";
import { Suspense } from "react";

import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { shopConfig } from "@/lib/config";
import { getShopPolicies } from "@/lib/policies/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

const title = "Order help & returns";
const description =
  "Find your order, check available return options, and understand what happens next.";

export const metadata: Metadata = {
  alternates: buildAlternates({ pathname: "/support" }),
  description,
  openGraph: buildOpenGraph({ description, title, type: "website", url: "/support" }),
  title,
};

export default function SupportPage() {
  return (
    <Page>
      <Container>
        <Sections>
          <header className="grid max-w-2xl gap-5">
            <p className="text-sm text-muted-foreground">Customer care</p>
            <h1 className="text-3xl md:text-5xl">{title}</h1>
            <p className="text-muted-foreground">{description}</p>
            <div className="flex flex-wrap gap-3">
              <a
                href={shopConfig.support.customerAccountUrl}
                className="cursor-pointer rounded-lg bg-primary px-5 py-3 text-sm font-medium text-primary-foreground hover:opacity-90"
              >
                Open my orders on Shopify
              </a>
              <Link
                href="/collections/all"
                className="rounded-lg border px-5 py-3 text-sm font-medium hover:bg-accent"
              >
                Continue shopping
              </Link>
            </div>
            <p className="text-sm text-muted-foreground">
              Sign in with the email address used at checkout. Your order and payment details stay
              in your Shopify customer account.
            </p>
          </header>

          <section aria-labelledby="request-heading" className="grid gap-5">
            <h2 id="request-heading" className="text-2xl">
              Choose the right next step
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              <article className="grid content-start gap-3 rounded-xl border p-5">
                <h3 className="font-semibold">Track an order</h3>
                <p className="text-sm text-muted-foreground">
                  Open your order to view its status and any tracking details available from the
                  carrier.
                </p>
              </article>
              <article className="grid content-start gap-3 rounded-xl border p-5">
                <h3 className="font-semibold">Request a return</h3>
                <p className="text-sm text-muted-foreground">
                  Open a fulfilled order and look for a return request option. Availability depends
                  on the item and the store’s return rules. If no option appears, use the contact
                  details in your order confirmation for help.
                </p>
              </article>
              <article className="grid content-start gap-3 rounded-xl border p-5">
                <h3 className="font-semibold">Exchange, cancel, or report a problem</h3>
                <p className="text-sm text-muted-foreground">
                  Contact the store using your order confirmation. Include your order number, the
                  affected item, and what you need. A request does not automatically cancel an order
                  or approve a refund.
                </p>
              </article>
            </div>
          </section>

          <section
            aria-labelledby="returns-heading"
            className="grid gap-5 rounded-xl bg-muted p-5 md:p-10"
          >
            <h2 id="returns-heading" className="text-2xl">
              How a return works
            </h2>
            <ol className="grid gap-5 md:grid-cols-4">
              {[
                ["1. Request", "Select the item and explain why you want to return it."],
                [
                  "2. Review",
                  "Wait for approval and return instructions before sending anything back.",
                ],
                [
                  "3. Send back",
                  "Follow the approved instructions and keep your tracking information.",
                ],
                [
                  "4. Resolution",
                  "After review of the returned item, the store confirms the outcome. Refund timing depends on processing and your payment provider.",
                ],
              ].map(([heading, body]) => (
                <li key={heading} className="grid content-start gap-2">
                  <h3 className="font-semibold">{heading}</h3>
                  <p className="text-sm text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
            <p className="text-sm text-muted-foreground">
              This guide describes the process, not a guarantee of return eligibility, free
              shipping, or a refund. The published store policy and your order details apply.
            </p>
          </section>

          <Suspense
            fallback={
              <div aria-busy="true" className="min-h-24 rounded-xl border p-5">
                Loading store policies…
              </div>
            }
          >
            <ReturnPolicy />
          </Suspense>
        </Sections>
      </Container>
    </Page>
  );
}

async function ReturnPolicy() {
  const policies = await getShopPolicies({}).catch(() => []);
  const policy = policies.find(({ handle }) => handle === "refund-policy");
  return (
    <section aria-labelledby="policy-heading" className="grid min-h-24 gap-3 rounded-xl border p-5">
      <h2 id="policy-heading" className="font-semibold">
        Return terms
      </h2>
      {policy ? (
        <Link href={`/policies/${policy.handle}`} className="text-sm underline underline-offset-4">
          Read {policy.title}
        </Link>
      ) : (
        <p className="text-sm text-muted-foreground">
          A return policy is not available here right now. Please confirm eligibility and return
          costs with the store using the contact details in your order confirmation before sending
          an item back.
        </p>
      )}
    </section>
  );
}
