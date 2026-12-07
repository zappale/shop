"use client";

import { getSortByValue } from "@shopify/hydrogen";
import { useCollection, useCollectionActions } from "@shopify/hydrogen/react";

import { SORT_VALUES } from "@/lib/collections";
import type { SortValue } from "@/lib/collections/types";

const SORT_LABELS: Record<SortValue, string> = {
  "best-selling": "Best Selling",
  "created-ascending": "Date: Old to New",
  "created-descending": "Date: New to Old",
  manual: "Featured",
  "price-ascending": "Price: Low to High",
  "price-descending": "Price: High to Low",
  "title-ascending": "Name: A–Z",
  "title-descending": "Name: Z–A",
};

export function CollectionsSortSelect({ exclude = [] }: { exclude?: SortValue[] } = {}) {
  const { reverse, sortKey, status } = useCollection();
  const { setSortByValue } = useCollectionActions();
  const options = SORT_VALUES.filter((value) => !exclude.includes(value));
  const currentValue = (sortKey ? getSortByValue(sortKey, reverse) : "manual") as SortValue;
  return (
    <select
      aria-label="Sort"
      className="h-12 w-full min-w-0 cursor-pointer truncate rounded-full border border-border bg-card px-3 text-sm font-medium sm:w-52"
      value={currentValue}
      onChange={(event) => setSortByValue(event.currentTarget.value as SortValue)}
      disabled={status === "loading"}
    >
      {options.map((value) => (
        <option key={value} value={value}>
          {SORT_LABELS[value]}
        </option>
      ))}
    </select>
  );
}
