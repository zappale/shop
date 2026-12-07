"use server";

import { z } from "zod";

import { fetchProductsByIds } from "@/lib/shopify/operations/products/server";

export async function loadWishlistProducts(ids: string[]) {
  const parsed = z.array(z.string().min(1).max(200)).max(100).parse(ids);
  return fetchProductsByIds({ ids: parsed });
}
