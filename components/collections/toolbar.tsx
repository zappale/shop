import { ChevronDownIcon, SlidersHorizontalIcon } from "lucide-react";
import type { ReactNode } from "react";

import { ProductsGridSkeleton } from "@/components/product/products-grid";
import { Button } from "@/components/ui/button";
import { PRODUCTS_PER_PAGE } from "@/lib/collections";
import type { SortValue } from "@/lib/collections/types";

import { CollectionActiveFilterCountBadge } from "./collection-browse-provider";
import { FilterSheet } from "./filters-client";
import { CollectionsSortSelect } from "./sort-select";

interface BrowseToolbarProps {
  activeFilters: ReactNode;
  filters: ReactNode;
  resultCount?: ReactNode;
  sortExclude?: SortValue[];
}

export function BrowseToolbar({
  activeFilters,
  filters,
  resultCount,
  sortExclude,
}: BrowseToolbarProps) {
  return (
    <div className="grid gap-3">
      <ToolbarLayout
        filterSheet={
          <FilterSheet
            label="Filters"
            trigger={
              <Button
                size="lg"
                variant="outline"
                type="button"
                className="inline-flex h-11 cursor-pointer items-center gap-2 rounded-[3px] border border-border bg-background px-4 text-sm font-medium text-foreground transition-colors hover:border-primary/50 hover:bg-secondary"
              >
                <SlidersHorizontalIcon className="size-4 text-foreground" />
                <span>Filters</span>
                <CollectionActiveFilterCountBadge />
              </Button>
            }
          >
            {filters}
          </FilterSheet>
        }
        resultCount={resultCount}
        sortSelect={<CollectionsSortSelect exclude={sortExclude} />}
      />
      {activeFilters}
    </div>
  );
}

interface BrowseFallbackProps {
  resultCount?: ReactNode;
}

export function BrowseFallback({ resultCount }: BrowseFallbackProps) {
  return (
    <>
      <ToolbarLayout
        filterSheet={
          <button
            type="button"
            className="inline-flex h-12 cursor-pointer items-center gap-2 rounded-full border border-border bg-card px-4 text-sm font-medium text-foreground"
          >
            <SlidersHorizontalIcon className="size-4 text-foreground" />
            <span>Filters</span>
          </button>
        }
        resultCount={resultCount}
        sortSelect={
          <div className="flex h-12 w-fit items-center justify-between gap-2 rounded-full border border-border bg-card px-4 text-sm whitespace-nowrap">
            <span>Sort</span>
            <ChevronDownIcon className="size-4 text-muted-foreground opacity-60" />
          </div>
        }
      />
      <ProductsGridSkeleton
        count={PRODUCTS_PER_PAGE}
        className="sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
      />
    </>
  );
}

interface ToolbarLayoutProps {
  filterSheet: ReactNode;
  resultCount?: ReactNode;
  sortSelect: ReactNode;
}

function ToolbarLayout({ filterSheet, resultCount, sortSelect }: ToolbarLayoutProps) {
  return (
    <div className="grid grid-cols-[auto_minmax(0,1fr)] items-end gap-2 border-y sm:flex sm:items-center sm:gap-3 border-border/70 py-3">
      {filterSheet}
      <div className="flex min-w-0 items-center gap-4 sm:ml-auto">
        {resultCount !== undefined && (
          <div className="hidden items-center text-sm text-muted-foreground sm:flex">
            {resultCount}
          </div>
        )}
        {sortSelect}
      </div>
    </div>
  );
}
