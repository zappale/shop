"use client";

import type { PredictiveSearchData } from "@shopify/hydrogen";
import {
  usePredictiveSearch as useHydrogenPredictiveSearch,
  usePredictiveSearchActions,
} from "@shopify/hydrogen/react";

import type { PredictiveSearchResult } from "@/lib/search/types";

type HydrogenProduct = PredictiveSearchData["items"]["products"][number] & {
  featuredImage: {
    altText?: string | null;
    height: number;
    url: string;
    width: number;
  } | null;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
};

type HydrogenQuery = PredictiveSearchData["items"]["queries"][number] & {
  styledText: string;
};

interface HydrogenPredictiveSearchData extends PredictiveSearchData {
  items: Omit<PredictiveSearchData["items"], "products" | "queries"> & {
    products: HydrogenProduct[];
    queries: HydrogenQuery[];
  };
}

export function usePredictiveSearch() {
  const { clear, search } = usePredictiveSearchActions();
  const state = useHydrogenPredictiveSearch<HydrogenPredictiveSearchData>();

  const results: PredictiveSearchResult | null =
    state.status !== "success"
      ? null
      : {
          products: state.result.items.products.map((product) => ({
            featuredImage: product.featuredImage
              ? {
                  altText: product.featuredImage.altText ?? "",
                  height: product.featuredImage.height,
                  url: product.featuredImage.url,
                  width: product.featuredImage.width,
                }
              : null,
            handle: product.handle,
            id: product.id,
            price: product.priceRange.minVariantPrice,
            title: product.title,
          })),
          queries: state.result.items.queries,
          articles: state.result.items.articles,
          collections: state.result.items.collections,
        };

  return {
    search,
    clear,
    results,
    loading: state.status === "loading",
    term: state.status === "success" ? state.result.term : "",
    total: state.status === "success" ? state.result.total : 0,
  };
}
