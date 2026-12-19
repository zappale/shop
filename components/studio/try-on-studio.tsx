"use client";

import "./studio.css";
import { ArrowUpRight, Hand, Maximize, Minimize, Moon, Sparkles, Sun } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";

import { useCartDrawer } from "@/components/cart/context";
import { Link } from "@/components/ui/link";
import { useCartActions } from "@/lib/cart/client";
import { bindStudioPiece, STUDIO_SCENES } from "@/lib/studio/scenes";
import type {
  LightingMode,
  StudioBoundPiece,
  StudioId,
  StudioLiveProduct,
  StudioLiveVariant,
} from "@/lib/studio/types";

import { MacroModal } from "./macro-modal";
import { StackDrawer } from "./stack-drawer";
import { StudioDock } from "./studio-dock";
import { StudioStage } from "./studio-stage";

interface TryOnStudioProps {
  productsById: Record<string, StudioLiveProduct>;
  studioId: StudioId;
}

export function TryOnStudio({ productsById, studioId }: TryOnStudioProps) {
  const scene = STUDIO_SCENES[studioId];
  const searchParams = useSearchParams();
  const requestedPiece = searchParams.get("piece");
  const { refresh: refreshCart } = useCartActions();
  const { openOverlay } = useCartDrawer();

  const [choices, setChoices] = useState<Record<string, string>>(() => {
    const initial: Record<string, string> = {};
    for (const piece of scene.pieces) {
      const product = productsById[piece.productId];
      if (!product) continue;
      if (product.variants.length === 1) {
        initial[piece.id] = product.variants[0].id;
      } else if (piece.defaultFinish) {
        const match = product.variants.find(
          (variant) =>
            variant.availableForSale &&
            variant.title.toLowerCase().startsWith(piece.defaultFinish!.toLowerCase()),
        );
        if (match && !piece.category.includes("ring")) {
          initial[piece.id] = match.id;
        }
      }
    }
    return initial;
  });

  const pieces = useMemo<StudioBoundPiece[]>(
    () => scene.pieces.map((piece) => bindStudioPiece(piece, productsById, choices[piece.id])),
    [choices, productsById, scene.pieces],
  );

  const [lighting, setLighting] = useState<LightingMode>("day");
  const [requestedLight, setRequestedLight] = useState<LightingMode>("day");
  const [lightError, setLightError] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const [focusId, setFocusId] = useState<string>("full");
  const [wornIds, setWornIds] = useState<Set<string>>(
    () => new Set(scene.pieces.map((piece) => piece.id)),
  );
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [activeId, setActiveId] = useState<string | null>(() =>
    requestedPiece && scene.pieces.some((piece) => piece.id === requestedPiece)
      ? requestedPiece
      : null,
  );
  const [stackOpen, setStackOpen] = useState(false);
  const [isAdding, setIsAdding] = useState(false);
  const [cartError, setCartError] = useState<string | null>(null);

  useEffect(() => {
    if (!expanded) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) {
        setExpanded(false);
      }
    };
    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [expanded]);

  const activePiece = pieces.find((piece) => piece.id === activeId) ?? null;
  const hoveredPiece = pieces.find((piece) => piece.id === hoveredId) ?? null;
  const wornPieces = pieces.filter((piece) => wornIds.has(piece.id));
  const isNight = lighting === "night";
  const isSwitchingLight = requestedLight !== lighting;

  function requestLighting(mode: LightingMode) {
    setLightError(false);
    setRequestedLight(mode);
  }

  function handleToggleWear(id: string) {
    setWornIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function handleClearAll() {
    setWornIds(new Set());
  }

  function handleWearAll() {
    setWornIds(new Set(scene.pieces.map((piece) => piece.id)));
  }

  function handleSelectVariant(pieceId: string, variantId: string) {
    setChoices((prev) => ({ ...prev, [pieceId]: variantId }));
  }

  async function addVariantsToCart(variants: StudioLiveVariant[]) {
    if (isAdding || variants.length === 0) return;
    if (variants.some((variant) => !variant.availableForSale)) return;

    setIsAdding(true);
    setCartError(null);
    try {
      const response = await fetch("/api/cart", {
        body: JSON.stringify({
          lines: variants.map((variant) => ({
            merchandiseId: variant.id,
            quantity: 1,
          })),
        }),
        headers: { "Content-Type": "application/json" },
        method: "POST",
      });
      if (!response.ok) {
        throw new Error("Unable to add pieces to bag.");
      }
      const data = (await response.json()) as {
        userErrors?: Array<{ message?: string }>;
      };
      if (data.userErrors && data.userErrors.length > 0) {
        throw new Error(data.userErrors[0]?.message || "Unable to update bag.");
      }
      await Promise.resolve(refreshCart());
      setActiveId(null);
      setStackOpen(false);
      openOverlay();
    } catch (error) {
      setCartError(
        error instanceof Error ? error.message : "We couldn’t update your bag. Please try again.",
      );
    } finally {
      setIsAdding(false);
    }
  }

  function handleShopStack() {
    if (wornPieces.length === 0) {
      handleWearAll();
      return;
    }
    if (wornPieces.length === 1 && wornPieces[0].variant?.availableForSale) {
      void addVariantsToCart([wornPieces[0].variant]);
      return;
    }
    setCartError(null);
    setStackOpen(true);
  }

  function navigateMacro(direction: -1 | 1) {
    if (!activePiece || pieces.length <= 1) return;
    const index = pieces.findIndex((piece) => piece.id === activePiece.id);
    if (index === -1) return;
    const nextIndex = (index + direction + pieces.length) % pieces.length;
    setActiveId(pieces[nextIndex].id);
  }

  return (
    <section
      className={`zappale-studio studio-${studioId} ${isNight ? "night" : ""} ${expanded ? "expanded" : ""}`}
      aria-label={scene.title}
    >
      {!expanded && (
        <div className="st-bar">
          <nav className="st-switcher" aria-label="Try-on studios">
            <Link
              href="/studio/hand"
              aria-current={studioId === "hand" ? "page" : undefined}
              className="st-switch-link"
            >
              <Hand size={15} aria-hidden="true" />
              <span>Hand Studio</span>
            </Link>
            <Link
              href="/studio/neck-ear"
              aria-current={studioId === "neck-ear" ? "page" : undefined}
              className="st-switch-link"
            >
              <Sparkles size={15} aria-hidden="true" />
              <span>Neck &amp; Ear Studio</span>
            </Link>
          </nav>

          <div className="st-bar-meta">
            <span>{scene.subtitle} · Live Shopify availability</span>
            <Link href={`/collections/${scene.collectionHandle}`} className="st-bar-link">
              Shop {scene.collectionTitle}
              <ArrowUpRight size={14} aria-hidden="true" />
            </Link>
          </div>
        </div>
      )}

      <div className="st-scene">
        <StudioStage
          bareDay={scene.bareDay}
          bareNight={scene.bareNight}
          focusId={focusId}
          hoveredId={hoveredId}
          lighting={lighting}
          onHoverChange={setHoveredId}
          onLightError={() => {
            setRequestedLight(lighting);
            setLightError(true);
          }}
          onLightReady={setLighting}
          onSelectPiece={(piece) => {
            setHoveredId(null);
            setActiveId(piece.id);
          }}
          onToggleWear={handleToggleWear}
          pieces={pieces}
          requestedLight={requestedLight}
          showHotspots={!expanded}
          studioId={studioId}
          wornIds={wornIds}
        />

        {!expanded && (
          <div className="st-intro">
            <div className="st-intro-eyebrow">{scene.eyebrow}</div>
            <h1>{scene.title}</h1>
            {wornIds.size > 0 && (
              <p key={hoveredId ?? "hint"}>
                {hoveredPiece ? hoveredPiece.displayName : scene.hint}
              </p>
            )}
          </div>
        )}

        <div
          className="st-light-switch"
          role="group"
          aria-label="Lighting"
          aria-busy={isSwitchingLight}
        >
          <button
            type="button"
            aria-label="Daylight"
            aria-pressed={!isNight}
            title="Daylight"
            onClick={() => requestLighting("day")}
          >
            <Sun size={17} />
          </button>
          <button
            type="button"
            aria-label="Evening candlelight"
            aria-pressed={isNight}
            title="Evening candlelight"
            onClick={() => requestLighting("night")}
          >
            <Moon size={16} />
          </button>
        </div>

        {lightError && (
          <span role="status" className="st-light-error">
            Lighting unavailable. Try again.
          </span>
        )}

        <button
          type="button"
          className="st-round st-expand"
          aria-label={expanded ? "Exit full view" : "Expand full view"}
          title={expanded ? "Exit full view" : "Full view"}
          onClick={() => setExpanded((prev) => !prev)}
        >
          {expanded ? <Minimize size={17} /> : <Maximize size={17} />}
        </button>
      </div>

      {!expanded && (
        <StudioDock
          focusId={focusId}
          focusTabs={scene.focusTabs}
          hoveredId={hoveredId}
          isAdding={isAdding}
          onClearAll={handleClearAll}
          onFocusChange={(nextFocus) => {
            setHoveredId(null);
            setFocusId(nextFocus);
          }}
          onHoverChange={setHoveredId}
          onInspectPiece={(piece) => {
            setHoveredId(null);
            setActiveId(piece.id);
          }}
          onShop={handleShopStack}
          onToggleWear={handleToggleWear}
          onWearAll={handleWearAll}
          pieces={pieces}
          wornIds={wornIds}
        />
      )}

      {activePiece && (
        <MacroModal
          bareDay={scene.bareDay}
          bareNight={scene.bareNight}
          canNavigate={pieces.length > 1}
          isAdding={isAdding}
          lighting={lighting}
          onAdd={(variant) => void addVariantsToCart([variant])}
          onClose={() => setActiveId(null)}
          onNext={() => navigateMacro(1)}
          onPrev={() => navigateMacro(-1)}
          onSelectVariant={(variantId) => handleSelectVariant(activePiece.id, variantId)}
          onToggleWear={() => handleToggleWear(activePiece.id)}
          piece={activePiece}
          worn={wornIds.has(activePiece.id)}
          wornPieces={wornPieces}
        />
      )}

      {stackOpen && wornPieces.length > 0 && (
        <StackDrawer
          error={cartError}
          isAdding={isAdding}
          items={wornPieces}
          onAdd={(variants) => void addVariantsToCart(variants)}
          onClose={() => setStackOpen(false)}
          onRemove={(id) => {
            handleToggleWear(id);
            if (wornPieces.length <= 1) setStackOpen(false);
          }}
          onSelect={handleSelectVariant}
        />
      )}
    </section>
  );
}
