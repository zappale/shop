"use client";

import { ArrowUpRight, ChevronLeft, ChevronRight, Layers, ShoppingBag, ZoomIn } from "lucide-react";
import { type TouchEvent, useEffect, useRef, useState } from "react";

import { Image } from "@/components/ui/image";
import { Link } from "@/components/ui/link";
import { STAGE_CANVAS } from "@/lib/studio/scenes";
import type { LightingMode, StudioBoundPiece, StudioLiveVariant } from "@/lib/studio/types";

import { piecePriceLabel } from "./pricing";
import { StudioDialog } from "./studio-dialog";

interface VariantSelectProps {
  onSelect: (variantId: string) => void;
  piece: StudioBoundPiece;
}

export function StudioVariantSelect({ onSelect, piece }: VariantSelectProps) {
  if (!piece.product || piece.product.variants.length <= 1) return null;
  const placeholder = piece.category === "ring" ? "Choose finish & ring size" : "Choose finish";

  return (
    <select
      className="st-variant-select"
      aria-label={`Options for ${piece.displayName}`}
      value={piece.variant?.id ?? ""}
      onChange={(event) => onSelect(event.currentTarget.value)}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {piece.product.variants.map((variant) => (
        <option key={variant.id} value={variant.id} disabled={!variant.availableForSale}>
          {variant.title}
          {variant.availableForSale ? "" : " · Sold out"}
        </option>
      ))}
    </select>
  );
}

interface MacroModalProps {
  bareDay: string;
  bareNight: string;
  canNavigate: boolean;
  isAdding: boolean;
  lighting: LightingMode;
  onAdd: (variant: StudioLiveVariant) => void;
  onClose: () => void;
  onNext: () => void;
  onPrev: () => void;
  onSelectVariant: (variantId: string) => void;
  onToggleWear: () => void;
  piece: StudioBoundPiece;
  worn: boolean;
  wornPieces: StudioBoundPiece[];
}

export function MacroModal({
  bareDay,
  bareNight,
  canNavigate,
  isAdding,
  lighting,
  onAdd,
  onClose,
  onNext,
  onPrev,
  onSelectVariant,
  onToggleWear,
  piece,
  worn,
  wornPieces,
}: MacroModalProps) {
  const [showOnModel, setShowOnModel] = useState(false);
  const touchStartRef = useRef<{ x: number; y: number } | null>(null);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.target instanceof HTMLSelectElement) return;
      if (canNavigate && event.key === "ArrowLeft") onPrev();
      if (canNavigate && event.key === "ArrowRight") onNext();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [canNavigate, onNext, onPrev]);

  function handleTouchStart(event: TouchEvent) {
    if (!canNavigate || event.touches.length !== 1) return;
    touchStartRef.current = {
      x: event.touches[0].clientX,
      y: event.touches[0].clientY,
    };
  }

  function handleTouchEnd(event: TouchEvent) {
    if (!canNavigate || !touchStartRef.current || event.touches.length > 0) return;
    const dx = event.changedTouches[0].clientX - touchStartRef.current.x;
    const dy = event.changedTouches[0].clientY - touchStartRef.current.y;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) {
      if (dx > 0) onPrev();
      else onNext();
    }
    touchStartRef.current = null;
  }

  const isNight = lighting === "night";
  const stageBase = isNight ? bareNight : bareDay;
  const previewPieces = worn ? wornPieces : [...wornPieces, piece];
  const orderedPreview = [...previewPieces].sort((a, b) => a.zIndex - b.zIndex);
  const unavailable =
    !piece.product?.variants.some((variant) => variant.availableForSale) ||
    piece.variant?.availableForSale === false;
  const canAdd = Boolean(!isAdding && piece.variant?.availableForSale);

  return (
    <StudioDialog
      label={piece.displayName}
      variant="detail"
      closeLabel="Close details"
      onClose={onClose}
    >
      <div className="st-detail-media" onTouchStart={handleTouchStart} onTouchEnd={handleTouchEnd}>
        <div className="st-detail-photo" key={`${piece.id}-${showOnModel}`}>
          {showOnModel ? (
            <svg
              role="img"
              aria-label={`On-model preview of ${piece.displayName}`}
              viewBox={piece.macroViewBox}
              preserveAspectRatio="xMidYMid slice"
            >
              <image href={stageBase} width={STAGE_CANVAS.width} height={STAGE_CANVAS.height} />
              {orderedPreview.map((item) => (
                <image
                  key={item.id}
                  href={isNight ? item.activeLayerNight : item.activeLayerDay}
                  x={item.layerRect.x}
                  y={item.layerRect.y}
                  width={item.layerRect.width}
                  height={item.layerRect.height}
                />
              ))}
            </svg>
          ) : (
            <Image
              src={piece.activePhoto}
              alt={piece.displayName}
              fill
              sizes="(min-width: 960px) 52vw, 100vw"
              className="object-cover"
            />
          )}
        </div>

        {canNavigate && (
          <>
            <button
              type="button"
              className="st-round st-prev"
              aria-label="Previous piece"
              onClick={onPrev}
            >
              <ChevronLeft size={19} />
            </button>
            <button
              type="button"
              className="st-round st-next"
              aria-label="Next piece"
              onClick={onNext}
            >
              <ChevronRight size={19} />
            </button>
          </>
        )}

        <button
          type="button"
          className="st-compare"
          aria-pressed={showOnModel}
          onClick={() => setShowOnModel((prev) => !prev)}
        >
          {showOnModel ? (
            <>
              <ZoomIn size={15} />
              Product photo
            </>
          ) : (
            <>
              <Layers size={15} />
              {piece.studio === "hand" ? "View on hand" : "View on model"}
            </>
          )}
        </button>
      </div>

      <div className="st-spec" key={piece.id}>
        <h2>{piece.displayName}</h2>
        <strong className="st-spec-price" aria-live="polite">
          {unavailable ? "Sold out" : piecePriceLabel(piece)}
        </strong>

        <StudioVariantSelect
          piece={piece}
          onSelect={(variantId) => {
            onSelectVariant(variantId);
            setShowOnModel(true);
          }}
        />

        {piece.product?.description ? (
          <p className="st-spec-desc">{piece.product.description}</p>
        ) : null}

        <small className="text-xs opacity-70">
          Virtual try-on · Fit and scale are approximate.
        </small>

        <div className="st-detail-actions">
          <button
            type="button"
            className="st-wear"
            onClick={() => {
              onToggleWear();
              onClose();
            }}
          >
            {worn ? "Take off" : "Try on"}
          </button>
          <button
            type="button"
            className="st-primary"
            disabled={!canAdd}
            onClick={() => piece.variant && onAdd(piece.variant)}
          >
            <ShoppingBag size={16} />
            {isAdding
              ? "Adding…"
              : unavailable
                ? "Unavailable"
                : !piece.variant
                  ? "Choose options"
                  : "Add to bag"}
          </button>
        </div>

        <Link href={`/products/${piece.handle}`} className="st-pdp-link">
          View full product page
          <ArrowUpRight size={14} />
        </Link>
      </div>
    </StudioDialog>
  );
}
