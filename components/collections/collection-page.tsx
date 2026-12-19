import { cn } from "cn";
import { ChevronRightIcon } from "lucide-react";
import { Suspense } from "react";

import { CollectionViewedTracker } from "@/components/analytics/trackers";
import { Browse } from "@/components/collections/browse";
import { BrowseFallback } from "@/components/collections/toolbar";
import { BreadcrumbSchema } from "@/components/schema/breadcrumb-schema";
import { CollectionSchema } from "@/components/schema/collection-schema";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { Skeleton } from "@/components/ui/skeleton";
import { getFeaturedCollections } from "@/lib/collections";
import { ALL_PRODUCTS_HANDLE, getCollectionsListing } from "@/lib/collections/server";
import type { BrowseResults, BrowseState, Collection, SortValue } from "@/lib/collections/types";

interface CollectionDetailPageProps {
  collection: Collection;
  handle: string;
  resultsPromise: Promise<BrowseResults>;
  sortExclude?: SortValue[];
  statePromise: Promise<BrowseState>;
}

export function CollectionDetailPage({
  collection,
  handle,
  resultsPromise,
  sortExclude,
  statePromise,
}: CollectionDetailPageProps) {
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
            <Suspense fallback={<BrowseFallback />}>
              <Browse
                path={`/collections/${handle}`}
                results={resultsPromise}
                sortExclude={sortExclude}
                state={statePromise}
                storeKey={handle}
              />
            </Suspense>
          </Sections>
        </Container>
      </Page>
    </>
  );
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
      className="-mx-5 flex items-center gap-6 overflow-x-auto border-b border-border px-5 scrollbar-hide lg:mx-0 lg:flex-wrap lg:px-0"
    >
      {tabs.map((tab) => {
        const isActive = tab.handle === currentHandle;
        return (
          <Link
            key={tab.handle}
            aria-current={isActive ? "page" : undefined}
            href={`/collections/${tab.handle}`}
            className={cn(
              "relative inline-flex h-11 shrink-0 items-center text-sm whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:-bottom-px after:h-[1.5px] after:bg-foreground after:transition-transform after:duration-300 after:ease-[cubic-bezier(0.22,1,0.36,1)]",
              isActive
                ? "font-medium text-foreground after:scale-x-100"
                : "text-muted-foreground hover:text-foreground after:scale-x-0 hover:after:scale-x-100",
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
      <header className="grid gap-3">
        <nav
          aria-label="Breadcrumb"
          className="flex flex-wrap items-center gap-1.5 text-xs text-muted-foreground"
        >
          <Link href="/" className="transition-colors hover:text-foreground">
            {homeLabel}
          </Link>
          {!isAll ? (
            <>
              <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
              <Link href="/collections" className="transition-colors hover:text-foreground">
                Collections
              </Link>
            </>
          ) : null}
          <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
          <span aria-current="page" className="font-medium text-foreground">
            {title}
          </span>
        </nav>
        <h1 className="font-serif text-5xl font-normal leading-none tracking-tight text-foreground md:text-6xl">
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
