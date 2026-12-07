import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";

import { ContactForm } from "@/components/content/contact-form";
import { Faq } from "@/components/content/faq";
import { RichTextPage, RichTextPageSkeleton } from "@/components/content/rich-text-page";
import { ActionLink } from "@/components/ui/action-link";
import { getPage } from "@/lib/pages/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";
import { getShopifySitemapPage } from "@/lib/seo/server";
import { PLACEHOLDER_HANDLE } from "@/lib/static-params";

export async function generateStaticParams() {
  try {
    const { items } = await getShopifySitemapPage("PAGE", 1);
    const first = items[0];
    return [{ handle: first ? first.handle : PLACEHOLDER_HANDLE }];
  } catch {
    return [{ handle: PLACEHOLDER_HANDLE }];
  }
}

export async function generateMetadata({
  params,
}: PageProps<"/pages/[handle]">): Promise<Metadata> {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) return {};
  const page = await getPage({
    handle,
  });
  if (!page) notFound();
  const pathname = `/pages/${page.handle}`;
  return {
    alternates: buildAlternates({ pathname }),
    description: page.seo.description,
    openGraph: buildOpenGraph({
      description: page.seo.description,
      title: page.seo.title,
      type: "website",
      url: pathname,
    }),
    title: page.seo.title,
  };
}

export default function ShopifyPage({ params }: PageProps<"/pages/[handle]">) {
  return (
    <Suspense fallback={<RichTextPageSkeleton />}>
      <ShopifyPageContent params={params} />
    </Suspense>
  );
}

async function ShopifyPageContent({ params }: Pick<PageProps<"/pages/[handle]">, "params">) {
  const { handle } = await params;
  if (handle === PLACEHOLDER_HANDLE) notFound();
  const page = await getPage({
    handle,
  });
  if (!page) notFound();
  if (handle === "faq") return <Faq body={page.body} title={page.title} />;
  return (
    <RichTextPage body={page.body} title={page.title}>
      {handle === "contact" && <ContactForm />}
      {handle === "about" && <ActionLink href="/collections/all">Shop All Jewelry</ActionLink>}
    </RichTextPage>
  );
}
