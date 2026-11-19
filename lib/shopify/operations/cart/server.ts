import { getCart, gql, type StorefrontClient } from "@shopify/hydrogen";

const CHECKOUT_CART_QUERY = gql(/* GraphQL */ `
  query CheckoutCart($id: ID!, $country: CountryCode, $language: LanguageCode)
  @inContext(country: $country, language: $language) {
    cart(id: $id) {
      checkoutUrl
      totalQuantity
    }
  }
`);

export async function fetchCheckoutCart(cartId: string | null, storefrontClient: StorefrontClient) {
  const { cart } = await getCart(cartId, storefrontClient, CHECKOUT_CART_QUERY);
  return cart ?? undefined;
}
