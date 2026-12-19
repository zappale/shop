"use client";

import { ArrowRight, ArrowUpRight, Check, Plus, RotateCcw } from "lucide-react";

import { Image } from "@/components/ui/image";
import type { StudioBoundPiece, StudioFocusOption } from "@/lib/studio/types";

import { piecePriceLabel, stackTotalLabel } from "./pricing";

interface StudioDockProps {
  focusId: string;
  focusTabs: StudioFocusOption[];
  hoveredId: string | null;
  isAdding: boolean;
  onClearAll: () => void;
  onFocusChange: (focusId: string) => void;
  onHoverChange: (id: string | null) => void;
  onInspectPiece: (piece: StudioBoundPiece) => void;
  onShop: () => void;
  onToggleWear: (id: string) => void;
  onWearAll: () => void;
  pieces: StudioBoundPiece[];
  wornIds: Set<string>;
}

export function StudioDock({
  focusId,
  focusTabs,
  hoveredId,
  isAdding,
  onClearAll,
  onFocusChange,
  onHoverChange,
  onInspectPiece,
  onShop,
  onToggleWear,
  onWearAll,
  pieces,
  wornIds,
}: StudioDockProps) {
  const activeTab = focusTabs.find((tab) => tab.id === focusId);
  const visiblePieces = activeTab?.category
    ? pieces.filter((piece) => piece.category === activeTab.category)
    : pieces;
  const wornPieces = pieces.filter((piece) => wornIds.has(piece.id));
  const total = stackTotalLabel(wornPieces);
  const hasWorn = wornPieces.length > 0;

  return (
    <div className="st-dock">
      <div className="st-categories" role="group" aria-label="Categories">
        {focusTabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            aria-pressed={tab.id === focusId}
            onClick={() => onFocusChange(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <button type="button" className="st-reset" onClick={hasWorn ? onClearAll : onWearAll}>
        <RotateCcw size={15} />
        {hasWorn ? "Clear all" : "Wear stack"}
      </button>

      <ul key={focusId} className={`st-pieces ${activeTab?.category ? "filtered" : ""}`}>
        {visiblePieces.map((piece, index) => {
          const isWorn = wornIds.has(piece.id);
          return (
            <li
              key={piece.id}
              style={{ animationDelay: `${index * 40}ms` }}
              className={hoveredId === piece.id ? "st-highlight" : ""}
              onMouseEnter={() => onHoverChange(piece.id)}
              onMouseLeave={() => onHoverChange(null)}
            >
              <button
                type="button"
                className="st-crop"
                aria-pressed={isWorn}
                aria-label={`${isWorn ? "Remove" : "Wear"} ${piece.displayName}`}
                onClick={() => onToggleWear(piece.id)}
              >
                <Image
                  src={piece.activeThumb}
                  alt={piece.displayName}
                  fill
                  unoptimized={piece.activeThumb.startsWith("/")}
                  sizes="(min-width: 960px) 16vw, 33vw"
                  className="object-cover"
                />
                <span className="st-tick" aria-hidden="true">
                  {isWorn ? <Check size={14} strokeWidth={2} /> : <Plus size={14} />}
                </span>
              </button>
              <button
                type="button"
                className="st-piece-info"
                aria-label={`View options for ${piece.displayName}`}
                onClick={() => onInspectPiece(piece)}
              >
                <span className="st-piece-name">
                  <span className="st-long-name truncate">{piece.displayName}</span>
                  <span className="st-short-name truncate">{piece.shortName}</span>
                  <ArrowUpRight size={14} className="shrink-0 opacity-65" />
                </span>
                <small className="st-piece-price">{piecePriceLabel(piece)}</small>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="st-purchase">
        <span className="st-purchase-total">
          <small>{wornPieces.length ? `Stack · ${wornPieces.length}` : "Your stack"}</small>
          <b>{total ?? (wornPieces.length ? "View options" : "No pieces")}</b>
        </span>
        <button type="button" className="st-primary" disabled={isAdding} onClick={onShop}>
          {isAdding
            ? "Adding…"
            : !wornPieces.length
              ? "Wear full stack"
              : wornPieces.length === 1 && wornPieces[0].variant?.availableForSale
                ? "Add to bag"
                : wornPieces.length === 1
                  ? "Choose options"
                  : `Shop my stack (${wornPieces.length})`}
          <ArrowRight size={16} />
        </button>
      </div>
    </div>
  );
}
