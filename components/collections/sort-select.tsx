"use client";

import { getSortByValue } from "@shopify/hydrogen";
import { useCollection, useCollectionActions } from "@shopify/hydrogen/react";

import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/ui/select";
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
  const activeLabel =
    currentValue !== "manual" && SORT_LABELS[currentValue] ? SORT_LABELS[currentValue] : null;

  return (
    <Select
      value={currentValue}
      onValueChange={(value) => setSortByValue(value ?? "manual")}
      disabled={status === "loading"}
    >
      <SelectTrigger className="h-10 max-md:min-h-11 rounded-full border-border bg-card px-4 text-sm font-medium shadow-none transition-colors hover:border-primary/40 hover:bg-accent">
        <span className="max-w-44 truncate sm:max-w-none">
          {activeLabel ? `Sort: ${activeLabel}` : "Sort"}
        </span>
      </SelectTrigger>
      <SelectContent align="end">
        {options.map((value) => (
          <SelectItem key={value} value={value}>
            {SORT_LABELS[value]}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
