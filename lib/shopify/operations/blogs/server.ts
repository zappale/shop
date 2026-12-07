import { gql } from "@shopify/hydrogen";

import type { Blog, BlogArticle } from "@/lib/blog/types";
import { shopConfig } from "@/lib/config";
import type { CommerceLocale } from "@/lib/config/types";
import { assertStorefrontOk } from "@/lib/shopify/errors/server";
import { ARTICLE_SUMMARY_FRAGMENT, BLOG_FRAGMENT } from "@/lib/shopify/fragments/blogs";
import { sanitizeShopifyHtml } from "@/lib/shopify/html/server";
import { storefront } from "@/lib/shopify/storefront/server";
import { transformArticle } from "@/lib/shopify/transforms/blogs";

const GET_BLOG_QUERY = gql(
  `#graphql
  query getBlog($handle: String!, $first: Int!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    blog(handle: $handle) {
      ...BlogFields
      articles(first: $first, sortKey: PUBLISHED_AT, reverse: true) {
        nodes {
          ...ArticleSummaryFields
        }
      }
    }
  }
`,
  [ARTICLE_SUMMARY_FRAGMENT, BLOG_FRAGMENT],
);

const GET_BLOG_ARTICLE_QUERY = gql(
  `#graphql
  query getBlogArticle($blogHandle: String!, $articleHandle: String!, $country: CountryCode, $language: LanguageCode) @inContext(country: $country, language: $language) {
    blog(handle: $blogHandle) {
      ...BlogFields
      articleByHandle(handle: $articleHandle) {
        ...ArticleSummaryFields
        contentHtml
        seo {
          description
          title
        }
      }
    }
  }
`,
  [ARTICLE_SUMMARY_FRAGMENT, BLOG_FRAGMENT],
);

export async function fetchBlog({
  handle,
  limit = 50,
  locale = shopConfig.localization,
}: {
  handle: string;
  limit?: number;
  locale?: CommerceLocale;
}): Promise<Blog | undefined> {
  const response = await storefront.request(GET_BLOG_QUERY, {
    locale,
    variables: { first: limit, handle },
  });
  assertStorefrontOk(response, "getBlog");

  const blog = response.data.blog;
  if (!blog) return undefined;

  return {
    articles: blog.articles.nodes.map((article) => transformArticle(article, blog)),
    handle: blog.handle,
    seo: {
      description: blog.seo?.description ?? "",
      title: blog.seo?.title ?? blog.title,
    },
    title: blog.title,
  };
}

export async function fetchBlogArticle({
  articleHandle,
  blogHandle,
  locale = shopConfig.localization,
}: {
  articleHandle: string;
  blogHandle: string;
  locale?: CommerceLocale;
}): Promise<BlogArticle | undefined> {
  const response = await storefront.request(GET_BLOG_ARTICLE_QUERY, {
    locale,
    variables: { articleHandle, blogHandle },
  });
  assertStorefrontOk(response, "getBlogArticle");

  const blog = response.data.blog;
  if (!blog?.articleByHandle) return undefined;

  return transformArticle(
    blog.articleByHandle,
    blog,
    sanitizeShopifyHtml(blog.articleByHandle.contentHtml),
  );
}

const SEARCH_ARTICLES = gql(`#graphql
  query searchArticles($query: String!, $country: CountryCode, $language: LanguageCode) @inContext(country:$country,language:$language) {
    search(query:$query,first:4,types:[ARTICLE]) {
      nodes { ... on Article { title handle blog { handle } } }
    }
  }
`);

export async function findJournalArticles(query: string) {
  if (!query.trim()) return [];
  const response = await storefront.request(SEARCH_ARTICLES, { variables: { query } });
  assertStorefrontOk(response, "searchArticles");
  return response.data.search.nodes.flatMap((node) =>
    "blog" in node
      ? [{ title: node.title, href: `/blogs/${node.blog.handle}/${node.handle}` }]
      : [],
  );
}
