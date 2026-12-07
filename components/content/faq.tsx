import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
import type { SanitizedHtml } from "@/lib/content/types";

import { ShopifySections } from "./shopify-sections";

export function Faq({ body, title }: { body: SanitizedHtml; title: string }) {
  return (
    <Page>
      <Container className="grid max-w-3xl gap-6">
        <h1 className="font-serif text-5xl">{title}</h1>
        <ShopifySections body={body} tiles />
      </Container>
    </Page>
  );
}
