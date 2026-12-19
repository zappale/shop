import type {
  StudioBoundPiece,
  StudioId,
  StudioLiveProduct,
  StudioPieceDefinition,
  StudioSceneConfig,
} from "./types";

export const STAGE_CANVAS = { height: 1080, width: 1920 } as const;

export const HAND_PIECES: StudioPieceDefinition[] = [
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-pink-white-clover-charm-bracelet-1.jpg?v=1797578923",
      layerDay: "/tryon/hand/clover.avif",
      layerNight: "/tryon/hand/clover-night.avif",
      thumb: "/tryon/hand/clover-thumb.avif",
    },
    category: "bracelet",
    defaultFinish: null,
    fallbackName: "Pink & White Clover Charm Bracelet",
    handle: "pink-white-clover-charm-bracelet",
    hotspot: { cx: 19.22, cy: 56.48, height: 33.43, left: 16.64, top: 39.77, width: 5.16 },
    id: "clover",
    layerRect: { height: 440, width: 208, x: 255, y: 390 },
    macroViewBox: "115 285 670 615",
    markerDirection: "bracelet",
    markerPos: { left: 19.22, top: 34 },
    productId: "gid://shopify/Product/9499408203998",
    shortName: "Clover chain",
    studio: "hand",
    zIndex: 1,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-slim-polished-slip-on-bangle-1.png?v=1797578931",
      layerDay: "/tryon/hand/polished.avif",
      layerNight: "/tryon/hand/polished-night.avif",
      thumb: "/tryon/hand/polished-thumb.avif",
    },
    category: "bracelet",
    defaultFinish: "Gold Tone",
    fallbackName: "Slim Polished Slip-On Bangle",
    finishLayers: {
      "gold tone": {
        day: "/tryon/hand/polished.avif",
        night: "/tryon/hand/polished-night.avif",
      },
      "silver tone": {
        day: "/tryon/hand/polished-alt.avif",
        night: "/tryon/hand/polished-alt-night.avif",
      },
    },
    handle: "slim-polished-slip-on-bangle",
    hotspot: { cx: 24.64, cy: 56.11, height: 33.24, left: 22.11, top: 39.49, width: 5.05 },
    id: "polished",
    layerRect: { height: 450, width: 158, x: 394, y: 379 },
    macroViewBox: "115 285 670 615",
    markerDirection: "bracelet",
    markerPos: { left: 24.64, top: 34 },
    productId: "gid://shopify/Product/9499408531678",
    shortName: "Slim bangle",
    studio: "hand",
    zIndex: 2,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-round-stone-tennis-bracelet-1.png?v=1797578930",
      layerDay: "/tryon/hand/tennis.avif",
      layerNight: "/tryon/hand/tennis-night.avif",
      thumb: "/tryon/hand/tennis-thumb.avif",
    },
    category: "bracelet",
    defaultFinish: null,
    fallbackName: "Round Stone Tennis Bracelet",
    handle: "round-stone-tennis-bracelet",
    hotspot: { cx: 29.9, cy: 55.37, height: 32.96, left: 27.4, top: 38.89, width: 5 },
    id: "tennis",
    layerRect: { height: 425, width: 165, x: 493, y: 380 },
    macroViewBox: "115 285 670 615",
    markerDirection: "bracelet",
    markerPos: { left: 29.9, top: 34 },
    productId: "gid://shopify/Product/9499408466142",
    shortName: "Tennis",
    studio: "hand",
    zIndex: 3,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-shimmer-finish-wide-band-ring-1.jpg?v=1797578920",
      layerDay: "/tryon/hand/shimmer.avif",
      layerNight: "/tryon/hand/shimmer-night.avif",
      thumb: "/tryon/hand/shimmer-thumb.avif",
    },
    category: "ring",
    defaultFinish: "Gold Tone",
    fallbackName: "Shimmer Finish Wide Band Ring",
    finishLayers: {
      "gold tone": {
        day: "/tryon/hand/shimmer.avif",
        night: "/tryon/hand/shimmer-night.avif",
      },
      "silver tone": {
        day: "/tryon/hand/shimmer-alt.avif",
        night: "/tryon/hand/shimmer-alt-night.avif",
      },
    },
    handle: "shimmer-finish-wide-band-ring",
    hotspot: { cx: 64.9, cy: 35.28, height: 11.02, left: 62.19, top: 29.77, width: 5.42 },
    id: "shimmer",
    layerRect: { height: 184, width: 183, x: 1150, y: 288 },
    macroViewBox: "933 223 600 510",
    markerDirection: "ring",
    markerPos: { left: 70.9, top: 35.28 },
    productId: "gid://shopify/Product/9499407941854",
    shortName: "Shimmer",
    studio: "hand",
    zIndex: 1,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-porcelain-white-stripe-ring-1.jpg?v=1797578922",
      layerDay: "/tryon/hand/porcelain.avif",
      layerNight: "/tryon/hand/porcelain-night.avif",
      thumb: "/tryon/hand/porcelain-thumb.avif",
    },
    category: "ring",
    defaultFinish: "Gold Tone",
    fallbackName: "Porcelain White Stripe Ring",
    finishLayers: {
      "gold tone": {
        day: "/tryon/hand/porcelain.avif",
        night: "/tryon/hand/porcelain-night.avif",
      },
      "silver tone": {
        day: "/tryon/hand/porcelain-alt.avif",
        night: "/tryon/hand/porcelain-alt-night.avif",
      },
    },
    handle: "porcelain-white-stripe-ring",
    hotspot: { cx: 64.01, cy: 45.56, height: 10, left: 61.46, top: 40.56, width: 5.1 },
    id: "porcelain",
    layerRect: { height: 184, width: 162, x: 1145, y: 397 },
    macroViewBox: "933 223 600 510",
    markerDirection: "ring",
    markerPos: { left: 70.01, top: 45.56 },
    productId: "gid://shopify/Product/9499408072926",
    shortName: "Porcelain",
    studio: "hand",
    zIndex: 2,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-brushed-stripe-band-ring-1.jpg?v=1797578921",
      layerDay: "/tryon/hand/brushed.avif",
      layerNight: "/tryon/hand/brushed-night.avif",
      thumb: "/tryon/hand/brushed-thumb.avif",
    },
    category: "ring",
    defaultFinish: "Silver Tone",
    fallbackName: "Brushed Stripe Band Ring",
    finishLayers: {
      "gold tone": {
        day: "/tryon/hand/brushed-alt.avif",
        night: "/tryon/hand/brushed-alt-night.avif",
      },
      "silver tone": {
        day: "/tryon/hand/brushed.avif",
        night: "/tryon/hand/brushed-night.avif",
      },
    },
    handle: "brushed-stripe-band-ring",
    hotspot: { cx: 61.46, cy: 55.46, height: 10, left: 58.96, top: 50.46, width: 5 },
    id: "brushed",
    layerRect: { height: 168, width: 200, x: 1080, y: 515 },
    macroViewBox: "933 223 600 510",
    markerDirection: "ring",
    markerPos: { left: 67.46, top: 55.46 },
    productId: "gid://shopify/Product/9499408007390",
    shortName: "Brushed",
    studio: "hand",
    zIndex: 3,
  },
];

export const NECK_EAR_PIECES: StudioPieceDefinition[] = [
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-gold-tone-teardrop-stud-earrings-1.png?v=1797579041",
      layerDay: "/tryon/neck-ear/teardrop.avif",
      layerNight: "/tryon/neck-ear/teardrop-night.avif",
      thumb: "/tryon/neck-ear/teardrop-thumb.avif",
    },
    category: "earring",
    defaultFinish: null,
    fallbackName: "Gold-Tone Teardrop Stud Earrings",
    handle: "gold-tone-teardrop-stud-earrings",
    hotspot: { cx: 59.1, cy: 24.4, height: 10.6, left: 56.8, top: 19.2, width: 4.8 },
    id: "teardrop",
    layerRect: { height: 112, width: 88, x: 1094, y: 208 },
    macroViewBox: "935 65 340 290",
    markerDirection: "ear-right",
    markerPos: { left: 64.3, top: 24.8 },
    productId: "gid://shopify/Product/9499414102238",
    shortName: "Teardrop",
    studio: "neck-ear",
    zIndex: 3,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-classic-round-huggie-hoops-1.png?v=1797579042",
      layerDay: "/tryon/neck-ear/huggie.avif",
      layerNight: "/tryon/neck-ear/huggie-night.avif",
      thumb: "/tryon/neck-ear/huggie-thumb.avif",
    },
    category: "earring",
    defaultFinish: "Silver Tone",
    fallbackName: "Classic Round Huggie Hoops",
    finishLayers: {
      black: {
        day: "/tryon/neck-ear/huggie-black.avif",
        night: "/tryon/neck-ear/huggie-black-night.avif",
      },
      "gold tone": {
        day: "/tryon/neck-ear/huggie-gold.avif",
        night: "/tryon/neck-ear/huggie-gold-night.avif",
      },
      "silver tone": {
        day: "/tryon/neck-ear/huggie.avif",
        night: "/tryon/neck-ear/huggie-night.avif",
      },
    },
    handle: "classic-round-huggie-hoops",
    hotspot: { cx: 55.7, cy: 21.4, height: 6.8, left: 53.8, top: 18.0, width: 3.8 },
    id: "huggie",
    layerRect: { height: 70, width: 72, x: 1036, y: 194 },
    macroViewBox: "935 65 340 290",
    markerDirection: "ear-left",
    markerPos: { left: 50.1, top: 24.4 },
    productId: "gid://shopify/Product/9499414233310",
    shortName: "Huggie",
    studio: "neck-ear",
    zIndex: 2,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-ruby-red-halo-stud-earrings-1.png?v=1797578933",
      layerDay: "/tryon/neck-ear/halo.avif",
      layerNight: "/tryon/neck-ear/halo-night.avif",
      thumb: "/tryon/neck-ear/halo-thumb.avif",
    },
    category: "earring",
    defaultFinish: null,
    fallbackName: "Red Halo Stud Earrings",
    handle: "ruby-red-halo-stud-earrings",
    hotspot: { cx: 54.3, cy: 16.5, height: 5.8, left: 52.5, top: 13.6, width: 3.6 },
    id: "halo",
    layerRect: { height: 64, width: 60, x: 1014, y: 146 },
    macroViewBox: "935 65 340 290",
    markerDirection: "ear-left",
    markerPos: { left: 48.9, top: 15.8 },
    productId: "gid://shopify/Product/9499408662750",
    shortName: "Ruby halo",
    studio: "neck-ear",
    zIndex: 1,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-flat-herringbone-collar-necklace-1.png?v=1797578941",
      layerDay: "/tryon/neck-ear/herringbone.avif",
      layerNight: "/tryon/neck-ear/herringbone-night.avif",
      thumb: "/tryon/neck-ear/herringbone-thumb.avif",
    },
    category: "necklace",
    defaultFinish: "Gold Tone",
    fallbackName: "Flat Herringbone Collar Necklace",
    finishLayers: {
      "gold tone": {
        day: "/tryon/neck-ear/herringbone.avif",
        night: "/tryon/neck-ear/herringbone-night.avif",
      },
      "silver tone": {
        day: "/tryon/neck-ear/herringbone-alt.avif",
        night: "/tryon/neck-ear/herringbone-alt-night.avif",
      },
    },
    handle: "flat-herringbone-collar-necklace",
    hotspot: { cx: 65.5, cy: 65.8, height: 8.5, left: 54.5, top: 61.5, width: 22.0 },
    id: "herringbone",
    layerRect: { height: 196, width: 518, x: 988, y: 562 },
    macroViewBox: "890 520 740 555",
    markerDirection: "neck-right",
    markerPos: { left: 80.5, top: 60.5 },
    productId: "gid://shopify/Product/9499409219806",
    shortName: "Herringbone",
    studio: "neck-ear",
    zIndex: 1,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-gold-tone-figaro-chain-necklace-1.png?v=1797578934",
      layerDay: "/tryon/neck-ear/figaro.avif",
      layerNight: "/tryon/neck-ear/figaro-night.avif",
      thumb: "/tryon/neck-ear/figaro-thumb.avif",
    },
    category: "necklace",
    defaultFinish: null,
    fallbackName: "Gold-Tone Figaro Chain Necklace",
    handle: "gold-tone-figaro-chain-necklace",
    hotspot: { cx: 65.5, cy: 76.9, height: 8.8, left: 53.5, top: 72.5, width: 24.0 },
    id: "figaro",
    layerRect: { height: 286, width: 590, x: 954, y: 592 },
    macroViewBox: "890 520 740 555",
    markerDirection: "neck-left",
    markerPos: { left: 48.0, top: 73.5 },
    productId: "gid://shopify/Product/9499408793822",
    shortName: "Figaro",
    studio: "neck-ear",
    zIndex: 2,
  },
  {
    assets: {
      fallbackPhoto:
        "https://cdn.shopify.com/s/files/1/0812/9393/4814/files/zp-twin-teardrop-y-necklace-1.png?v=1797579057",
      layerDay: "/tryon/neck-ear/lariat.avif",
      layerNight: "/tryon/neck-ear/lariat-night.avif",
      thumb: "/tryon/neck-ear/lariat-thumb.avif",
    },
    category: "necklace",
    defaultFinish: "Gold Tone",
    fallbackName: "Twin Teardrop Y Necklace",
    finishLayers: {
      "gold tone": {
        day: "/tryon/neck-ear/lariat.avif",
        night: "/tryon/neck-ear/lariat-night.avif",
      },
      "silver tone": {
        day: "/tryon/neck-ear/lariat-alt.avif",
        night: "/tryon/neck-ear/lariat-alt-night.avif",
      },
    },
    handle: "twin-teardrop-y-necklace",
    hotspot: { cx: 65.7, cy: 90.2, height: 16.5, left: 61.5, top: 82.0, width: 8.5 },
    id: "lariat",
    layerRect: { height: 442, width: 636, x: 932, y: 620 },
    macroViewBox: "890 520 740 555",
    markerDirection: "neck-right",
    markerPos: { left: 73.2, top: 86.0 },
    productId: "gid://shopify/Product/9499415445726",
    shortName: "Y-Lariat",
    studio: "neck-ear",
    zIndex: 3,
  },
];

export const STUDIO_SCENES: Record<StudioId, StudioSceneConfig> = {
  hand: {
    bareDay: "/studio/hand-bare-day.avif",
    bareNight: "/studio/hand-bare-night.avif",
    collectionHandle: "bracelets-bangles",
    collectionTitle: "Bracelets & Bangles",
    description:
      "Layer bracelets and rings on a sunlit or candlelit hand, compare finishes, and add your exact stack to bag.",
    eyebrow: "Virtual Try-On · Hand",
    focusTabs: [
      { id: "full", label: "All pieces" },
      { category: "bracelet", id: "wrist", label: "Bracelets" },
      { category: "ring", id: "fingers", label: "Rings" },
    ],
    hint: "Tap a piece to wear or remove. Tap + to choose finish & shop.",
    id: "hand",
    pieces: HAND_PIECES,
    preview: "/studio/preview-hand.avif",
    shortTitle: "Hand Studio",
    subtitle: "Bracelets & Rings",
    title: "The Hand Stacking Studio",
  },
  "neck-ear": {
    bareDay: "/studio/neck-ear-bare-day.avif",
    bareNight: "/studio/neck-ear-bare-night.avif",
    collectionHandle: "necklaces-pendants",
    collectionTitle: "Necklaces & Pendants",
    description:
      "Style ear stacks and layered necklaces from collar to lariat in daylight or evening candlelight, then shop your curated pairing.",
    eyebrow: "Virtual Try-On · Neck & Ear",
    focusTabs: [
      { id: "full", label: "All pieces" },
      { category: "earring", id: "ear", label: "Earrings" },
      { category: "necklace", id: "neck", label: "Necklaces" },
    ],
    hint: "Tap a piece to wear or remove. Tap + to choose finish & shop.",
    id: "neck-ear",
    pieces: NECK_EAR_PIECES,
    preview: "/studio/preview-neck-ear.avif",
    shortTitle: "Neck & Ear Studio",
    subtitle: "Necklaces & Earrings",
    title: "Neck & Ear Styling Studio",
  },
};

export const ALL_STUDIO_PIECES: StudioPieceDefinition[] = [...HAND_PIECES, ...NECK_EAR_PIECES];

export function bindStudioPiece(
  piece: StudioPieceDefinition,
  productsById: Record<string, StudioLiveProduct>,
  selectedVariantId?: string,
): StudioBoundPiece {
  const product = productsById[piece.productId];
  const variant =
    product?.variants.length === 1
      ? product.variants[0]
      : product?.variants.find((item) => item.id === selectedVariantId);

  const activePhoto = variant?.imageUrl ?? product?.featuredImageUrl ?? piece.assets.fallbackPhoto;

  let activeLayerDay = piece.assets.layerDay;
  let activeLayerNight = piece.assets.layerNight;

  if (piece.finishLayers && variant) {
    const normalized = variant.title.toLowerCase();
    for (const [prefix, layers] of Object.entries(piece.finishLayers)) {
      if (normalized.startsWith(prefix)) {
        activeLayerDay = layers.day;
        activeLayerNight = layers.night;
        break;
      }
    }
  }

  return {
    ...piece,
    activeLayerDay,
    activeLayerNight,
    activePhoto,
    activeThumb: activePhoto === piece.assets.fallbackPhoto ? piece.assets.thumb : activePhoto,
    displayName: product?.title ?? piece.fallbackName,
    product,
    variant,
  };
}

export function findStudioMatchForProduct(
  handle: string,
  title?: string,
  categoryName?: string | null,
): { fitted: boolean; label: string; pieceId?: string; studio: StudioId } | null {
  const exact = ALL_STUDIO_PIECES.find((piece) => piece.handle === handle);
  if (exact) {
    return {
      fitted: true,
      label: exact.studio === "hand" ? "Try on in Hand Studio" : "Try on in Neck & Ear Studio",
      pieceId: exact.id,
      studio: exact.studio,
    };
  }
  const combined = `${handle} ${title ?? ""} ${categoryName ?? ""}`.toLowerCase();
  if (
    combined.includes("ring") ||
    combined.includes("bracelet") ||
    combined.includes("bangle") ||
    combined.includes("cuff")
  ) {
    return { fitted: false, label: "Explore Hand Stacking Studio", studio: "hand" };
  }
  if (
    combined.includes("necklace") ||
    combined.includes("earring") ||
    combined.includes("huggie") ||
    combined.includes("hoop") ||
    combined.includes("stud") ||
    combined.includes("pendant") ||
    combined.includes("lariat")
  ) {
    return { fitted: false, label: "Explore Neck & Ear Studio", studio: "neck-ear" };
  }
  return null;
}
