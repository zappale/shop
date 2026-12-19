import { formatPrice } from "@/lib/money";
import type { StudioBoundPiece } from "@/lib/studio/types";

export function piecePriceLabel(piece: StudioBoundPiece): string {
  if (!piece.product) return "—";
  if (piece.variant) {
    return piece.variant.availableForSale ? formatPrice(piece.variant.price) : "Sold out";
  }
  const availablePrices = piece.product.variants
    .filter((variant) => variant.availableForSale)
    .map((variant) => variant.price)
    .sort((a, b) => Number(a.amount) - Number(b.amount));
  if (availablePrices.length === 0) return "Sold out";
  const min = availablePrices[0];
  const max = availablePrices[availablePrices.length - 1];
  return `${min.amount !== max.amount ? "From " : ""}${formatPrice(min)}`;
}

export function stackTotalLabel(pieces: StudioBoundPiece[]): string | null {
  if (pieces.length === 0) return null;
  let currencyCode = "";
  let totalMinor = 0;

  for (const piece of pieces) {
    if (!piece.product) return null;
    const available = piece.product.variants.filter((variant) => variant.availableForSale);
    const current = piece.variant ?? available[0];
    if (!current?.availableForSale) return null;
    if (
      !piece.variant &&
      available.some((variant) => variant.price.amount !== current.price.amount)
    ) {
      return null;
    }
    currencyCode = current.price.currencyCode;
    totalMinor += Math.round(Number(current.price.amount) * 100);
  }

  return currencyCode ? formatPrice({ amount: (totalMinor / 100).toFixed(2), currencyCode }) : null;
}
