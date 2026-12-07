import type { SanitizedHtml } from "@/lib/content/types";
import type { SEO } from "@/lib/seo/types";

export interface ContentPage {
  body: SanitizedHtml;
  handle: string;
  seo: SEO;
  title: string;
}
