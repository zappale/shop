import type { ReactNode } from "react";

import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
import { Prose } from "@/components/ui/prose";
import { Skeleton } from "@/components/ui/skeleton";
import type { SanitizedHtml } from "@/lib/content/types";

interface RichTextPageProps {
  body: SanitizedHtml;
  children?: ReactNode;
  title: string;
}

export function RichTextPage({ body, title, children }: RichTextPageProps) {
  return (
    <Page className="overflow-x-clip">
      <Container className="max-w-3xl">
        <h1 className="mb-7 border-b border-border pb-5 font-serif text-[clamp(2.6rem,6vw,4.5rem)] leading-[1.05] tracking-tight">
          {title}
        </h1>
        <Prose className="max-w-none break-words leading-7 sm:leading-8">
          <div
            // oxlint-disable-next-line react/no-danger -- Page and policy bodies pass through sanitizeShopifyHtml when fetched.
            dangerouslySetInnerHTML={{ __html: body }}
          />
        </Prose>
        {children && <div className="mt-8">{children}</div>}
      </Container>
    </Page>
  );
}

export function RichTextPageSkeleton() {
  return (
    <Page aria-busy="true">
      <Container className="max-w-3xl">
        <div className="grid gap-5">
          <Skeleton className="h-10 w-3/4" />
          <div className="grid gap-2.5">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        </div>
      </Container>
    </Page>
  );
}
