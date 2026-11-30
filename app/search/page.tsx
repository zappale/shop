import { ChevronRightIcon, SearchIcon } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";

import { SearchViewedTracker } from "@/components/analytics/trackers";
import { Browse } from "@/components/collections/browse";
import { BrowseFallback } from "@/components/collections/toolbar";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/ui/container";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { Skeleton } from "@/components/ui/skeleton";
import { SEARCH_SORT_EXCLUDE } from "@/lib/collections";
import { readBrowseState } from "@/lib/collections/server";
import type { BrowseResults, BrowseState } from "@/lib/collections/types";
import { formatCount } from "@/lib/content";
import { SEARCH_TERM_MAX_LENGTH } from "@/lib/search";
import { fetchSearchResults } from "@/lib/search/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

type SearchParams = Record<string, string | string[] | undefined>;

function getParam(searchParams: SearchParams, key: string): string | undefined {
  const value = searchParams[key];
  return Array.isArray(value) ? value[0] : value;
}

export async function generateMetadata({ searchParams }: PageProps<"/search">): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const query = getParam(resolvedSearchParams, "q") ?? "";
  const hasQuery = query.length > 0;
  const title = hasQuery ? `Search results for "${query}"` : "Search";
  const description = hasQuery ? `Find jewelry matching "${query}"` : "Search jewelry in our store";
  return {
    alternates: buildAlternates({
      pathname: "/search",
      searchParams: resolvedSearchParams,
    }),
    description,
    openGraph: buildOpenGraph({
      description,
      title,
      type: "website",
      url: "/search",
    }),
    robots: {
      follow: false,
      index: false,
    },
    title,
    twitter: {
      card: "summary_large_image",
      description,
      images: ["/og-default.png"],
      title,
    },
  };
}

export default function SearchPage({ searchParams }: PageProps<"/search">) {
  // Don't await searchParams here — it would force the route fully dynamic.
  const statePromise = readBrowseState(searchParams);
  const resultsPromise = searchParams.then((resolved) =>
    fetchSearchResults({ query: getParam(resolved, "q"), statePromise }),
  );
  return (
    <Page className="pt-5 md:pt-10">
      <Container>
        <Sections className="gap-6">
          <Suspense fallback={null}>
            <SearchAnalyticsTracker searchParamsPromise={searchParams} />
          </Suspense>
          <header className="grid gap-3">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-primary">
                Home
              </Link>
              <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
              <span aria-current="page" className="font-medium text-foreground">
                Search
              </span>
            </nav>
            <h1 className="font-serif text-3xl font-normal text-foreground sm:text-4xl md:text-5xl">
              <Link href="/search">Search</Link>
              <Suspense fallback={null}>
                <SearchQueryLabel searchParamsPromise={searchParams} />
              </Suspense>
            </h1>
            <Suspense fallback={<SearchFormFallback />}>
              <SearchInlineForm searchParamsPromise={searchParams} />
            </Suspense>
          </header>
          <Suspense fallback={<BrowseFallback resultCount={<Skeleton className="h-4 w-20" />} />}>
            <SearchBrowse
              resultsPromise={resultsPromise}
              searchParamsPromise={searchParams}
              statePromise={statePromise}
            />
          </Suspense>
        </Sections>
      </Container>
    </Page>
  );
}

function SearchFormFallback() {
  return (
    <div className="flex max-w-lg gap-2">
      <Skeleton className="h-11 flex-1 rounded-full" />
      <Skeleton className="h-11 w-24 rounded-full" />
    </div>
  );
}

async function SearchInlineForm({
  searchParamsPromise,
}: {
  searchParamsPromise: PageProps<"/search">["searchParams"];
}) {
  const query = getParam(await searchParamsPromise, "q") ?? "";
  return (
    <form action="/search" className="flex max-w-lg items-center gap-2" method="get" role="search">
      <div className="relative flex-1">
        <SearchIcon
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 left-4 size-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          aria-label="Search jewelry"
          className="h-11 rounded-full border-border bg-card pr-4 pl-10"
          defaultValue={query}
          maxLength={SEARCH_TERM_MAX_LENGTH}
          name="q"
          placeholder="Search necklaces, rings, bracelets..."
          type="search"
        />
      </div>
      <Button className="h-11 px-6" type="submit">
        Search
      </Button>
    </form>
  );
}

async function SearchBrowse({
  resultsPromise,
  searchParamsPromise,
  statePromise,
}: {
  resultsPromise: Promise<BrowseResults>;
  searchParamsPromise: PageProps<"/search">["searchParams"];
  statePromise: Promise<BrowseState>;
}) {
  const query = getParam(await searchParamsPromise, "q") ?? "";

  // A new term rebuilds the browse store so stale filters never carry across searches.
  return (
    <Browse
      path="/search"
      resultCount={
        <Suspense fallback={<Skeleton className="h-4 w-20" />}>
          <SearchResultCount resultsPromise={resultsPromise} />
        </Suspense>
      }
      results={resultsPromise}
      sortExclude={SEARCH_SORT_EXCLUDE}
      state={statePromise}
      storeKey={`search:${query}`}
    />
  );
}

async function SearchAnalyticsTracker({
  searchParamsPromise,
}: {
  searchParamsPromise: PageProps<"/search">["searchParams"];
}) {
  const query = getParam(await searchParamsPromise, "q");
  return <SearchViewedTracker searchTerm={query ?? ""} />;
}

async function SearchQueryLabel({
  searchParamsPromise,
}: {
  searchParamsPromise: PageProps<"/search">["searchParams"];
}) {
  const resolvedSearchParams = await searchParamsPromise;
  const query = getParam(resolvedSearchParams, "q");
  if (!query) return null;
  return ` for "${query}"`;
}

async function SearchResultCount({ resultsPromise }: { resultsPromise: Promise<BrowseResults> }) {
  const { total } = await resultsPromise;
  if (!total) return null;
  return formatCount(total, "Piece");
}
