import { shopConfig } from "@/lib/config";
import type { Image } from "@/lib/media/types";
import type { Money } from "@/lib/money/types";

const US_DESTINATION = { "@type": "DefinedRegion", addressCountry: "US" };
const US_STANDARD_RATE = 5.99;
const US_FREE_SHIPPING_MINIMUM = 50;
const USD_AMOUNT = { "@type": "MonetaryAmount", currency: "USD" };

const US_SHIPPING_RATES = {
  hasShippingService: {
    "@id": `${shopConfig.site.url}/policies/shipping-policy#us-standard`,
    "@type": "ShippingService",
    name: "US standard shipping",
    shippingConditions: [
      {
        "@type": "ShippingConditions",
        orderValue: { ...USD_AMOUNT, maxValue: 49.99, minValue: 0 },
        shippingDestination: US_DESTINATION,
        shippingRate: { ...USD_AMOUNT, value: US_STANDARD_RATE },
      },
      {
        "@type": "ShippingConditions",
        orderValue: { ...USD_AMOUNT, minValue: US_FREE_SHIPPING_MINIMUM },
        shippingDestination: US_DESTINATION,
        shippingRate: { ...USD_AMOUNT, value: 0 },
      },
    ],
  },
  // Google reads the maximum rate on the offer; the service gives the exact order-total tiers.
  shippingRate: { ...USD_AMOUNT, maxValue: US_STANDARD_RATE },
};

const US_RETURN_POLICY = {
  "@type": "MerchantReturnPolicy",
  applicableCountry: "US",
  merchantReturnDays: 30,
  merchantReturnLink: `${shopConfig.site.url}/policies/refund-policy`,
  returnFees: "https://schema.org/ReturnFeesCustomerResponsibility",
  returnMethod: "https://schema.org/ReturnByMail",
  returnPolicyCategory: "https://schema.org/MerchantReturnFiniteReturnWindow",
};

interface ProductSchemaData {
  availableForSale: boolean;
  currencyCode: string;
  description: string;
  descriptionHtml: string;
  handle: string;
  images: Image[];
  offerCount: number;
  priceRange: {
    maxVariantPrice: Money;
    minVariantPrice: Money;
  };
  sku?: string;
  title: string;
  vendor?: string;
}

interface ProductSchemaProps {
  product: ProductSchemaData;
}

function plainDescription(html: string) {
  // The Shopify sanitizer has already normalized tags and escaped text and attribute values.
  return html
    .replace(/<(?:br\b[^>]*|\/(?:p|div|li|h[1-6]|tr|td|th|blockquote|section))>/gi, " ")
    .replace(/<[^>]+>/g, "")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replaceAll("&amp;", "&")
    .replace(/\s+/g, " ")
    .trim();
}

export function ProductSchema({ product }: ProductSchemaProps) {
  const url = `${shopConfig.site.url}/products/${product.handle}`;
  const availability = product.availableForSale
    ? "https://schema.org/InStock"
    : "https://schema.org/OutOfStock";
  const { maxVariantPrice, minVariantPrice } = product.priceRange;
  const shippingDetails = {
    "@type": "OfferShippingDetails",
    deliveryTime: {
      "@type": "ShippingDeliveryTime",
      handlingTime: { "@type": "QuantitativeValue", maxValue: 3, minValue: 1, unitCode: "DAY" },
      transitTime: { "@type": "QuantitativeValue", maxValue: 15, minValue: 7, unitCode: "DAY" },
    },
    shippingDestination: US_DESTINATION,
    shippingOrigin: { "@type": "DefinedRegion", addressCountry: "CN" },
    ...(product.currencyCode === USD_AMOUNT.currency ? US_SHIPPING_RATES : {}),
  };
  // Google merchant listings require an Offer; an AggregateOffer only qualifies for product snippets.
  const singlePrice =
    minVariantPrice.amount === maxVariantPrice.amount &&
    minVariantPrice.currencyCode === maxVariantPrice.currencyCode;
  const schema = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.title,
    description:
      product.description.trim() || plainDescription(product.descriptionHtml) || undefined,
    image: product.images.map((img) => img.url),
    brand: product.vendor
      ? {
          "@type": "Brand",
          name: product.vendor,
        }
      : undefined,
    offers: {
      ...(singlePrice
        ? { "@type": "Offer", price: minVariantPrice.amount }
        : {
            "@type": "AggregateOffer",
            highPrice: maxVariantPrice.amount,
            lowPrice: minVariantPrice.amount,
            offerCount: product.offerCount,
          }),
      availability,
      hasMerchantReturnPolicy: US_RETURN_POLICY,
      priceCurrency: product.currencyCode,
      shippingDetails,
      url,
    },
    sku: product.offerCount === 1 ? product.sku : undefined,
  };

  return (
    <script type="application/ld+json">{JSON.stringify(schema).replaceAll("<", "\\u003c")}</script>
  );
}
