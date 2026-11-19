"use server";

import { getCheckoutUrl } from "@/lib/cart/server";

export async function prepareCheckoutAction(): Promise<{
  checkoutUrl: string | null;
}> {
  return { checkoutUrl: await getCheckoutUrl() };
}
