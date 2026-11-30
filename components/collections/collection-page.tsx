import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";
import { type ReactNode, Suspense } from "react";

import { CollectionViewedTracker } from "@/components/analytics/trackers";
import { BrowseResultsFallback } from "@/components/collections/browse";
import { CollectionBrowseFrame } from "@/components/collections/collection-browse-provider";
import { CollectionFiltersSkeleton } from "@/components/collections/filters";
import { PublishedCollectionFilters } from "@/components/collections/filters-client";
import { BrowseFallback, BrowseToolbar } from "@/components/collections/toolbar";
import { BreadcrumbSchema } from "@/components/schema/breadcrumb-schema";
import { CollectionSchema } from "@/components/schema/collection-schema";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedCollections } from "@/lib/collections";
import { ALL_PRODUCTS_HANDLE, getCollectionsListing } from "@/lib/collections/server";
import type { Collection, SortValue } from "@/lib/collections/types";

interface CollectionLayoutProps {
  children: ReactNode;
  collection: Collection;
  handle: string;
  sortExclude?: SortValue[];
}

// The static and refine routes share this layout, so the header, toolbar, and filter sheet stay mounted when a filter switches between them.
export function CollectionLayout({
  children,
  collection,
  handle,
  sortExclude,
}: CollectionLayoutProps) {
  return (
    <>
      {collection.id ? (
        <CollectionViewedTracker collection={{ handle: collection.handle, id: collection.id }} />
      ) : null}
      <Page className="pt-5 md:pt-10">
        <Container>
          <Sections className="gap-6">
            <CollectionHeader collection={collection} handle={handle} homeLabel="Home" />
            <Suspense fallback={<CollectionCategoryTabsSkeleton />}>
              <CollectionCategoryTabs currentHandle={handle} />
            </Suspense>
            <CollectionBrowseFrame handle={handle} path={`/collections/${handle}`}>
              <BrowseToolbar
                filters={<PublishedCollectionFilters fallback={<CollectionFiltersSkeleton />} />}
                sortExclude={sortExclude}
              />
              {children}
            </CollectionBrowseFrame>
          </Sections>
        </Container>
      </Page>
    </>
  );
}

interface CollectionBrowseBoundaryProps {
  children: ReactNode;
}

// Wraps every collection page's results; the first filter from the default view shows this grid skeleton while the refine route loads, and later changes keep the current grid.
export function CollectionBrowseBoundary({ children }: CollectionBrowseBoundaryProps) {
  return <Suspense fallback={<BrowseResultsFallback />}>{children}</Suspense>;
}

// The static default view otherwise renders from the client cache for any search string; reading search params makes the router ask the server, which proxy.ts rewrites to the refine route.
export function SearchParamsProbe({ searchParams }: { searchParams: Promise<unknown> }) {
  return (
    <Suspense fallback={null}>
      <SearchParamsRead searchParams={searchParams} />
    </Suspense>
  );
}

async function SearchParamsRead({ searchParams }: { searchParams: Promise<unknown> }) {
  await searchParams;
  return null;
}

export function CollectionDetailSkeleton() {
  return (
    <Page aria-busy="true" className="pt-5 md:pt-10">
      <Container>
        <Sections className="gap-6">
          <div className="grid gap-2.5">
            <Skeleton className="h-4 w-44" />
            <Skeleton className="h-10 w-64 sm:h-11 md:h-12 md:w-80" />
            <Skeleton className="h-4 w-full max-w-xl" />
          </div>
          <CollectionCategoryTabsSkeleton />
          <BrowseFallback />
        </Sections>
      </Container>
    </Page>
  );
}

function CollectionCategoryTabsSkeleton() {
  return (
    <div aria-hidden="true" className="flex h-10 items-center gap-2 overflow-hidden">
      {["w-24", "w-36", "w-36", "w-32", "w-20"].map((width, index) => (
        <Skeleton key={index} className={cn("h-9 shrink-0 rounded-full", width)} />
      ))}
    </div>
  );
}

async function CollectionCategoryTabs({ currentHandle }: { currentHandle: string }) {
  const collections = await getCollectionsListing({ limit: 20 }).catch(() => []);
  const categories = getFeaturedCollections(collections).slice(0, 6);
  if (categories.length === 0) return null;

  const tabs = [
    { handle: ALL_PRODUCTS_HANDLE, title: "All Jewelry" },
    ...categories.map(({ handle, title }) => ({ handle, title })),
  ];

  return (
    <nav
      aria-label="Jewelry categories"
      className="-mx-5 flex items-center gap-2 overflow-x-auto px-5 pb-0.5 scrollbar-hide lg:mx-0 lg:flex-wrap lg:px-0"
    >
      {tabs.map((tab) => {
        const isActive = tab.handle === currentHandle;
        return (
          <Link
            key={tab.handle}
            aria-current={isActive ? "page" : undefined}
            href={`/collections/${tab.handle}`}
            className={cn(
              "inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors",
              isActive
                ? "border-primary bg-primary text-primary-foreground"
                : "border-border bg-card text-foreground/85 hover:border-primary/40 hover:bg-accent hover:text-primary",
            )}
          >
            {tab.title}
          </Link>
        );
      })}
    </nav>
  );
}

function CollectionHeader({
  collection,
  handle,
  homeLabel,
}: {
  collection: Collection;
  handle: string;
  homeLabel: string;
}) {
  const { description, title, updatedAt } = collection;
  const isAll = handle === ALL_PRODUCTS_HANDLE;

  const breadcrumbItems = isAll
    ? [
        { name: homeLabel, path: "/" },
        { name: title, path: `/collections/${handle}` },
      ]
    : [
        { name: homeLabel, path: "/" },
        { name: "Collections", path: "/collections" },
        { name: title, path: `/collections/${handle}` },
      ];

  return (
    <>
      <BreadcrumbSchema items={breadcrumbItems} />
      <CollectionSchema collection={{ description, handle, title, updatedAt }} />
      <header className="grid gap-2">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-primary">
            {homeLabel}
          </Link>
          {!isAll ? (
            <>
              <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
              <Link href="/collections" className="transition-colors hover:text-primary">
                Collections
              </Link>
            </>
          ) : null}
          <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
          <span aria-current="page" className="font-medium text-foreground">
            {title}
          </span>
        </nav>
        <h1 className="font-serif text-3xl font-normal text-foreground sm:text-4xl md:text-5xl">
          <Link href={`/collections/${handle}`}>{title}</Link>
        </h1>
        {description ? (
          <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
            {description}
          </p>
        ) : null}
      </header>
    </>
  );
}
