import {
  ChevronRightIcon,
  ExternalLinkIcon,
  MessageSquareIcon,
  PackageSearchIcon,
  RotateCcwIcon,
} from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { ActionLink } from "@/components/ui/action-link";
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
    <Page className="pt-5 md:pt-10">
      <Container>
        <Sections className="gap-10">
          <header className="grid max-w-3xl gap-4 border-l-2 border-primary pl-5 sm:pl-8">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-foreground">
                Home
              </Link>
              <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
              <span aria-current="page" className="font-medium text-foreground">
                {title}
              </span>
            </nav>
            <p className="text-xs font-medium tracking-[0.16em] uppercase text-primary">
              Customer care
            </p>
            <h1 className="font-serif text-4xl font-normal leading-none tracking-tight text-foreground sm:text-5xl md:text-6xl">
              {title}
            </h1>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              {description}
            </p>
            <p className="text-sm leading-relaxed text-muted-foreground sm:text-base">
              Email{" "}
              <a
                href={`mailto:${shopConfig.support.email}`}
                className="font-medium text-foreground underline underline-offset-4"
              >
                {shopConfig.support.email}
              </a>{" "}
              or write through the{" "}
              <Link
                href="/pages/contact"
                className="font-medium text-foreground underline underline-offset-4"
              >
                contact page
              </Link>
              .
            </p>
            <div className="flex flex-wrap gap-3 pt-1">
              <ActionLink href={shopConfig.support.customerAccountUrl}>
                <span>Open my orders on Shopify</span>
                <ExternalLinkIcon className="size-4" aria-hidden="true" />
              </ActionLink>
              <ActionLink secondary href="/collections/all">
                Continue shopping
              </ActionLink>
            </div>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              Sign in with the email address used at checkout. Your order and payment details stay
              in your Shopify customer account.
            </p>
          </header>

          <section aria-labelledby="request-heading" className="grid gap-5">
            <h2 id="request-heading" className="font-serif text-2xl font-normal sm:text-3xl">
              Choose the right next step
            </h2>
            <div className="grid gap-5 md:grid-cols-3">
              <article className="grid content-start gap-3 rounded-2xl border border-border/70 bg-card p-6">
                <div className="flex size-10 items-center justify-center rounded-full bg-secondary text-foreground">
                  <PackageSearchIcon className="size-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-semibold text-foreground">Track an order</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Open your order to view its status and any tracking details available from the
                  carrier.
                </p>
              </article>
              <article className="grid content-start gap-3 rounded-2xl border border-border/70 bg-card p-6">
                <div className="flex size-10 items-center justify-center rounded-full bg-secondary text-foreground">
                  <RotateCcwIcon className="size-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-semibold text-foreground">Request a return</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Open a fulfilled order and look for a return request option. Availability depends
                  on the item and the store’s return rules. If no option appears, use the contact
                  details in your order confirmation for help.
                </p>
              </article>
              <article className="grid content-start gap-3 rounded-2xl border border-border/70 bg-card p-6">
                <div className="flex size-10 items-center justify-center rounded-full bg-secondary text-foreground">
                  <MessageSquareIcon className="size-5" strokeWidth={1.75} />
                </div>
                <h3 className="text-base font-semibold text-foreground">
                  Exchange, cancel, or report a problem
                </h3>
                <p className="text-sm leading-relaxed text-muted-foreground">
                  Contact the store using your order confirmation. Include your order number, the
                  affected item, and what you need. A request does not automatically cancel an order
                  or approve a refund.
                </p>
              </article>
            </div>
          </section>

          <section
            aria-labelledby="returns-heading"
            className="grid gap-6 rounded-2xl border border-border/70 bg-card p-6 sm:rounded-3xl md:p-10"
          >
            <h2 id="returns-heading" className="font-serif text-2xl font-normal sm:text-3xl">
              How a return works
            </h2>
            <ol className="grid gap-5 md:grid-cols-4">
              {[
                ["01", "Request", "Select the item and explain why you want to return it."],
                [
                  "02",
                  "Review",
                  "Wait for approval and return instructions before sending anything back.",
                ],
                [
                  "03",
                  "Send back",
                  "Follow the approved instructions and keep your tracking information.",
                ],
                [
                  "04",
                  "Resolution",
                  "After review of the returned item, the store confirms the outcome. Refund timing depends on processing and your payment provider.",
                ],
              ].map(([step, heading, body]) => (
                <li
                  key={heading}
                  className="grid content-start gap-2 rounded-xl border border-border/60 bg-card p-5"
                >
                  <span className="font-serif text-2xl text-foreground">{step}</span>
                  <h3 className="text-sm font-semibold text-foreground">{heading}</h3>
                  <p className="text-sm leading-relaxed text-muted-foreground">{body}</p>
                </li>
              ))}
            </ol>
            <p className="text-xs leading-relaxed text-muted-foreground sm:text-sm">
              This guide describes the process, not a guarantee of return eligibility, free
              shipping, or a refund. The published store policy and your order details apply.
            </p>
          </section>

          <Suspense
            fallback={
              <div
                aria-busy="true"
                className="min-h-24 rounded-2xl border border-border/70 bg-card p-6 text-sm text-muted-foreground"
              >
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
    <section
      aria-labelledby="policy-heading"
      className="grid min-h-24 gap-3 rounded-2xl border border-border/70 bg-card p-6"
    >
      <h2 id="policy-heading" className="font-serif text-xl font-medium text-foreground">
        Return terms
      </h2>
      {policy ? (
        <Link
          href={`/policies/${policy.handle}`}
          className="w-fit text-sm font-medium text-foreground underline underline-offset-4 hover:opacity-80"
        >
          Read {policy.title}
        </Link>
      ) : (
        <p className="text-sm leading-relaxed text-muted-foreground">
          A return policy is not available here right now. Please confirm eligibility and return
          costs with the store using the contact details in your order confirmation before sending
          an item back.
        </p>
      )}
    </section>
  );
}
