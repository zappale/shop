import { type ReactNode, Suspense } from "react";

import { ProductCard } from "@/components/product-card/product-card";
import { QuickBuyProvider } from "@/components/product-card/quick-buy";
import { ProductsGridSkeleton } from "@/components/product/products-grid";
import { ActionLink } from "@/components/ui/action-link";
import { PRODUCTS_PER_PAGE } from "@/lib/collections";
import type { BrowseResults, BrowseState, SortValue } from "@/lib/collections/types";

import { CollectionBrowseProvider } from "./collection-browse-provider";
import { CollectionActiveFilters, CollectionFilters } from "./filters";
import { ResetFilters } from "./filters-client";
import { InfiniteProductGrid } from "./infinite-product-grid";
import { BrowseToolbar } from "./toolbar";

interface BrowseProps {
  path: string;
  resultCount?: ReactNode;
  results: Promise<BrowseResults>;
  sortExclude?: SortValue[];
  state: Promise<BrowseState>;
  storeKey: string;
}

interface BrowseResultsGridProps {
  results: BrowseResults;
}

export function Browse({ path, resultCount, results, sortExclude, state, storeKey }: BrowseProps) {
  return (
    <CollectionBrowseProvider handle={storeKey} path={path} state={state}>
      <BrowseToolbar
        activeFilters={
          <Suspense>
            <CollectionActiveFilters facets={results.then(({ facets }) => facets)} />
          </Suspense>
        }
        filters={<CollectionFilters facets={results.then(({ facets }) => facets)} />}
        resultCount={resultCount}
        sortExclude={sortExclude}
      />
      <Suspense fallback={<BrowseResultsFallback />}>
        <StreamedResultsGrid results={results} />
      </Suspense>
    </CollectionBrowseProvider>
  );
}

export function BrowseResultsFallback() {
  return (
    <ProductsGridSkeleton
      count={PRODUCTS_PER_PAGE}
      className="sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    />
  );
}

async function StreamedResultsGrid({ results }: { results: Promise<BrowseResults> }) {
  return <BrowseResultsGrid results={await results} />;
}

function BrowseResultsGrid({ results }: BrowseResultsGridProps) {
  const { dataSearch, pageInfo, products, source } = results;
  if (products.length === 0) {
    const query = source.type === "search" ? source.query : undefined;
    return (
      <div className="grid justify-items-center gap-3 rounded-2xl border border-border/70 bg-card px-6 py-14 text-center">
        <h2 className="font-serif text-3xl font-normal text-foreground">No pieces found</h2>
        <p className="max-w-md text-sm text-muted-foreground">
          {query
            ? `We couldn't find any jewelry matching "${query}". Try adjusting your search or clearing filters.`
            : "No jewelry matches your current selection. Try clearing your filters or browsing all pieces."}
        </p>
        <div className="flex flex-wrap justify-center gap-2">
          <ResetFilters />
          <ActionLink href="/collections/all">Shop All Jewelry</ActionLink>
          {source.type === "search" && (
            <ActionLink href="/blogs/news" secondary>
              Journal
            </ActionLink>
          )}
        </div>
      </div>
    );
  }
  return (
    <QuickBuyProvider key={`${JSON.stringify(source)}?${dataSearch}`}>
      <InfiniteProductGrid
        initialPageInfo={pageInfo}
        initialProductIds={products.map((product) => product.id)}
        source={source}
      >
        {products.map((product, index) => (
          <ProductCard
            key={product.id}
            fetchPriority={index === 0 ? "high" : undefined}
            loading={index < 2 ? "eager" : "lazy"}
            product={product}
            outOfStockText="Sold Out"
            quickShopText="Choose options"
          />
        ))}
      </InfiniteProductGrid>
    </QuickBuyProvider>
  );
}
