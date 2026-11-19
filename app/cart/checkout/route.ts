import { NextResponse } from "next/server";

import { getCheckoutUrl } from "@/lib/cart/server";

export async function GET(request: Request) {
  const checkoutUrl = await getCheckoutUrl();
  return NextResponse.redirect(checkoutUrl ?? new URL("/cart?checkout=unavailable", request.url), {
    headers: { "cache-control": "private, no-store" },
  });
}
