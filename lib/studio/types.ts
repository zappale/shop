import type { Money } from "@/lib/money/types";

export type StudioId = "hand" | "neck-ear";
export type LightingMode = "day" | "night";
export type StudioCategory = "bracelet" | "ring" | "earring" | "necklace";
export type MarkerDirection =
  | "bracelet"
  | "ring"
  | "ear-left"
  | "ear-right"
  | "neck-left"
  | "neck-right";

export interface StudioFocusOption {
  category?: StudioCategory;
  id: string;
  label: string;
}

export interface StudioFinishLayer {
  day: string;
  night: string;
}

export interface StudioPieceDefinition {
  assets: {
    fallbackPhoto: string;
    layerDay: string;
    layerNight: string;
    thumb: string;
  };
  category: StudioCategory;
  defaultFinish: string | null;
  fallbackName: string;
  /** Optional mapping from variant finish prefix (lowercase) to fitted layer assets. */
  finishLayers?: Record<string, StudioFinishLayer>;
  handle: string;
  hotspot: {
    cx: number;
    cy: number;
    height: number;
    left: number;
    top: number;
    width: number;
  };
  id: string;
  layerRect: {
    height: number;
    width: number;
    x: number;
    y: number;
  };
  macroViewBox: string;
  markerDirection: MarkerDirection;
  markerPos: {
    left: number;
    top: number;
  };
  productId: string;
  shortName: string;
  studio: StudioId;
  zIndex: number;
}

export interface StudioLiveVariant {
  availableForSale: boolean;
  id: string;
  imageUrl: string | null;
  price: Money;
  title: string;
}

export interface StudioLiveProduct {
  description: string;
  featuredImageUrl: string | null;
  handle: string;
  id: string;
  productType: string;
  title: string;
  variants: StudioLiveVariant[];
}

export interface StudioBoundPiece extends StudioPieceDefinition {
  activeLayerDay: string;
  activeLayerNight: string;
  activePhoto: string;
  activeThumb: string;
  displayName: string;
  product?: StudioLiveProduct;
  variant?: StudioLiveVariant;
}

export interface StudioSceneConfig {
  bareDay: string;
  bareNight: string;
  collectionHandle: string;
  collectionTitle: string;
  description: string;
  eyebrow: string;
  focusTabs: StudioFocusOption[];
  hint: string;
  id: StudioId;
  pieces: StudioPieceDefinition[];
  preview: string;
  shortTitle: string;
  subtitle: string;
  title: string;
}
