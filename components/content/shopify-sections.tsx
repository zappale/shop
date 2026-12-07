import { Prose } from "@/components/ui/prose";
import type { SanitizedHtml } from "@/lib/content/types";

export function ShopifySections({ body, tiles = false }: { body: SanitizedHtml; tiles?: boolean }) {
  // Split top-level Shopify headings only. A nested heading stays inside its parent section.
  const level = body.match(/<h([2-4])\b/i)?.[1];
  const headings = level
    ? Array.from(body.matchAll(new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)<\\/h${level}>`, "gi")))
    : [];
  const introduction = body.slice(0, headings[0]?.index);
  const sections = headings.map((match, i) => ({
    heading: match[1],
    content: body.slice(match.index + match[0].length, headings[i + 1]?.index),
  }));
  return (
    <div className="grid gap-3">
      {introduction && (
        <Prose>
          <div
            // oxlint-disable-next-line react/no-danger -- Slices retain the sanitization of the Shopify page or product description.
            dangerouslySetInnerHTML={{ __html: introduction }}
          />
        </Prose>
      )}
      {sections.map(({ heading, content }, i) => (
        <details
          key={i}
          className={
            tiles ? "rounded-xl border border-border px-4 py-3" : "border-b border-border py-3"
          }
        >
          <summary
            className="cursor-pointer font-medium"
            // oxlint-disable-next-line react/no-danger -- Heading from already sanitized Shopify HTML.
            dangerouslySetInnerHTML={{ __html: heading }}
          />
          <Prose className="pt-2">
            <div
              // oxlint-disable-next-line react/no-danger -- Section from already sanitized Shopify HTML.
              dangerouslySetInnerHTML={{ __html: content }}
            />
          </Prose>
        </details>
      ))}
    </div>
  );
}
