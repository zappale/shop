import { gql } from "@shopify/hydrogen";

import { shopConfig } from "@/lib/config";
import type { CommerceLocale } from "@/lib/config/types";
import { assertStorefrontOk } from "@/lib/shopify/errors/server";
import { storefront } from "@/lib/shopify/storefront/server";
import type { StudioLiveProduct } from "@/lib/studio/types";

const GET_STUDIO_PRODUCTS_QUERY = gql(`#graphql
  query getStudioProducts($ids: [ID!]!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    nodes(ids: $ids) {
      __typename
      ... on Product {
        id
        handle
        title
        description
        productType
        featuredImage {
          url
        }
        variants(first: 30) {
          nodes {
            id
            title
            availableForSale
            price {
              amount
              currencyCode
            }
            image {
              url
            }
          }
        }
      }
    }
  }
`);

export async function fetchStudioProducts({
  ids,
  locale = shopConfig.localization,
}: {
  ids: string[];
  locale?: CommerceLocale;
}): Promise<StudioLiveProduct[]> {
  if (ids.length === 0) return [];

  const response = await storefront.request(GET_STUDIO_PRODUCTS_QUERY, {
    locale,
    variables: { ids },
  });
  assertStorefrontOk(response, "getStudioProducts");

  return response.data.nodes.flatMap((node): StudioLiveProduct[] => {
    if (node?.__typename !== "Product") return [];
    return [
      {
        description: node.description,
        featuredImageUrl: node.featuredImage?.url ?? null,
        handle: node.handle,
        id: node.id,
        productType: node.productType,
        title: node.title,
        variants: node.variants.nodes.map((variant) => ({
          availableForSale: variant.availableForSale,
          id: variant.id,
          imageUrl: variant.image?.url ?? null,
          price: {
            amount: variant.price.amount,
            currencyCode: variant.price.currencyCode,
          },
          title: variant.title,
        })),
      },
    ];
  });
}
