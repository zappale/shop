"use client";

import { ShoppingBag, X } from "lucide-react";

import { Image } from "@/components/ui/image";
import type { StudioBoundPiece, StudioLiveVariant } from "@/lib/studio/types";

import { StudioVariantSelect } from "./macro-modal";
import { piecePriceLabel, stackTotalLabel } from "./pricing";
import { StudioDialog } from "./studio-dialog";

interface StackDrawerProps {
  error: string | null;
  isAdding: boolean;
  items: StudioBoundPiece[];
  onAdd: (variants: StudioLiveVariant[]) => void;
  onClose: () => void;
  onRemove: (id: string) => void;
  onSelect: (pieceId: string, variantId: string) => void;
}

export function StackDrawer({
  error,
  isAdding,
  items,
  onAdd,
  onClose,
  onRemove,
  onSelect,
}: StackDrawerProps) {
  const readyVariants = items.flatMap((item) =>
    item.variant?.availableForSale ? [item.variant] : [],
  );
  const hasUnavailable = items.some(
    (item) =>
      !item.product?.variants.some((variant) => variant.availableForSale) ||
      item.variant?.availableForSale === false,
  );
  const canAddAll = !isAdding && readyVariants.length === items.length && items.length > 0;

  return (
    <StudioDialog
      variant="bag"
      label="Your curated stack"
      closeLabel="Close stack"
      onClose={onClose}
    >
      <h2>Your stack</h2>
      <ul className="st-stack-list">
        {items.map((item) => (
          <li key={item.id}>
            <div className="st-stack-thumb">
              <Image
                src={item.activeThumb}
                alt={item.displayName}
                fill
                unoptimized={item.activeThumb.startsWith("/")}
                sizes="72px"
                className="object-cover"
              />
            </div>
            <div className="st-stack-item">
              <div className="truncate">{item.displayName}</div>
              <small>{piecePriceLabel(item)}</small>
              <StudioVariantSelect
                piece={item}
                onSelect={(variantId) => onSelect(item.id, variantId)}
              />
            </div>
            <button
              type="button"
              className="st-round"
              aria-label={`Remove ${item.displayName}`}
              onClick={() => onRemove(item.id)}
            >
              <X size={16} />
            </button>
          </li>
        ))}
      </ul>

      <div className="st-summary">
        <div className="st-summary-row">
          <span>Stack total</span>
          <strong>{stackTotalLabel(items) ?? "—"}</strong>
        </div>

        {error ? (
          <p role="alert" className="!text-destructive">
            {error}
          </p>
        ) : (
          <p role="status">
            {hasUnavailable
              ? "Remove sold-out pieces or select an available finish."
              : canAddAll
                ? "All pieces selected and ready to add to your Zappale bag."
                : "Choose a finish or ring size for each piece above."}
          </p>
        )}

        <button
          type="button"
          className="st-primary"
          disabled={!canAddAll}
          onClick={() => onAdd(readyVariants)}
        >
          <ShoppingBag size={16} />
          {isAdding ? "Adding stack to bag…" : `Add stack to bag (${items.length})`}
        </button>
        <button type="button" className="st-continue" onClick={onClose}>
          Continue styling
        </button>
      </div>
    </StudioDialog>
  );
}
