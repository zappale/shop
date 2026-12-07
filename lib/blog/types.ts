import type { SanitizedHtml } from "@/lib/content/types";
import type { Image } from "@/lib/media/types";
import type { SEO } from "@/lib/seo/types";

export interface Blog {
  articles: BlogArticle[];
  handle: string;
  seo: SEO;
  title: string;
}

export interface BlogArticle {
  author?: string;
  blogHandle: string;
  blogTitle: string;
  body?: SanitizedHtml;
  excerpt: string;
  handle: string;
  image: Image | null;
  publishedAt: string;
  seo: SEO;
  title: string;
}
