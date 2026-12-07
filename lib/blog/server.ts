import { cacheLife, cacheTag } from "next/cache";

import type { Blog, BlogArticle } from "@/lib/blog/types";
import type { CommerceLocale } from "@/lib/config/types";
import { fetchBlog, fetchBlogArticle } from "@/lib/shopify/operations/blogs/server";

export async function getBlog(params: {
  handle: string;
  limit?: number;
  locale?: CommerceLocale;
}): Promise<Blog | undefined> {
  "use cache: remote";
  cacheLife("max");
  cacheTag("articles", "blogs", `blog-${params.handle}`);

  const blog = await fetchBlog(params);
  // The Journal route remains available before its first Shopify publication.
  if (!blog && params.handle === "news")
    return {
      handle: "news",
      title: "Journal",
      articles: [],
      seo: { title: "Journal", description: "Jewelry stories and care guides from Zappale." },
    };
  return blog;
}

export async function getBlogArticle(params: {
  articleHandle: string;
  blogHandle: string;
  locale?: CommerceLocale;
}): Promise<BlogArticle | undefined> {
  "use cache: remote";
  cacheLife("max");
  cacheTag(
    "articles",
    "blogs",
    `article-${params.blogHandle}-${params.articleHandle}`,
    `blog-${params.blogHandle}`,
  );

  return fetchBlogArticle(params);
}
