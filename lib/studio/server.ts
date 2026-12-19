import { cacheTag } from "next/cache";

import type { CommerceLocale } from "@/lib/config/types";
import { cacheCatalogRead, tagProducts } from "@/lib/product/server";
import { fetchStudioProducts } from "@/lib/shopify/operations/studio/server";
import { STUDIO_SCENES } from "@/lib/studio/scenes";
import type { StudioId, StudioLiveProduct } from "@/lib/studio/types";

export async function getStudioProductsMap(
  studio: StudioId,
  locale?: CommerceLocale,
): Promise<Record<string, StudioLiveProduct>> {
  "use cache: remote";
  cacheTag("products", "studio", `studio-${studio}`);

  const ids = STUDIO_SCENES[studio].pieces.map((piece) => piece.productId);
  const products = await fetchStudioProducts({ ids, locale });
  cacheCatalogRead(products.length > 0);
  tagProducts(products);

  const byId: Record<string, StudioLiveProduct> = {};
  for (const product of products) {
    byId[product.id] = product;
  }
  return byId;
}
