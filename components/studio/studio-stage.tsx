"use client";

import { Plus } from "lucide-react";
import { Fragment, type PointerEvent, useEffect, useMemo, useRef, useState } from "react";

import { Image } from "@/components/ui/image";
import { STAGE_CANVAS } from "@/lib/studio/scenes";
import type { LightingMode, StudioBoundPiece, StudioId } from "@/lib/studio/types";

interface StudioStageProps {
  bareDay: string;
  bareNight: string;
  focusId: string;
  hoveredId: string | null;
  lighting: LightingMode;
  onHoverChange: (id: string | null) => void;
  onLightError: () => void;
  onLightReady: (mode: LightingMode) => void;
  onSelectPiece: (piece: StudioBoundPiece) => void;
  onToggleWear: (id: string) => void;
  pieces: StudioBoundPiece[];
  requestedLight: LightingMode;
  showHotspots: boolean;
  studioId: StudioId;
  wornIds: Set<string>;
}

export function StudioStage({
  bareDay,
  bareNight,
  focusId,
  hoveredId,
  lighting,
  onHoverChange,
  onLightError,
  onLightReady,
  onSelectPiece,
  onToggleWear,
  pieces,
  requestedLight,
  showHotspots,
  studioId,
  wornIds,
}: StudioStageProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    aim: number;
    id: number;
    limit: number;
    start: number;
    x: number;
  } | null>(null);
  const movedRef = useRef(false);
  const [initialLight] = useState<LightingMode>(lighting);
  const [loadedAssets, setLoadedAssets] = useState<Set<string>>(() => new Set());
  const bothLoaded = loadedAssets.size >= pieces.length + 1;

  useEffect(() => {
    if (focusId) {
      canvasRef.current?.style.setProperty("--pan", "0px");
    }
  }, [focusId]);

  useEffect(() => {
    if (bothLoaded && requestedLight !== lighting) {
      onLightReady(requestedLight);
    }
  }, [bothLoaded, lighting, onLightReady, requestedLight]);

  const orderedPieces = useMemo(() => [...pieces].sort((a, b) => a.zIndex - b.zIndex), [pieces]);

  function markLoaded(src: string) {
    setLoadedAssets((current) => {
      if (current.has(src)) return current;
      const next = new Set(current);
      next.add(src);
      return next;
    });
  }

  function handleLoadError() {
    setLoadedAssets(new Set());
    onLightError();
  }

  function startPan(event: PointerEvent<HTMLDivElement>) {
    const target = canvasRef.current;
    if (!event.isPrimary || !target) return;
    movedRef.current = false;
    const width = target.offsetWidth;
    const limit = (width - event.currentTarget.clientWidth) / 2;
    if (limit <= 0) return;
    const aim =
      (Number.parseFloat(getComputedStyle(target).getPropertyValue("--aim")) * width) / 100 || 0;
    const start =
      target.getBoundingClientRect().left -
      event.currentTarget.getBoundingClientRect().left +
      limit;
    dragRef.current = { aim, id: event.pointerId, limit, start, x: event.clientX };
  }

  function movePan(event: PointerEvent<HTMLDivElement>) {
    const pointer = dragRef.current;
    const target = canvasRef.current;
    if (!pointer || pointer.id !== event.pointerId || !target) return;
    const dx = event.clientX - pointer.x;
    if (!movedRef.current && Math.abs(dx) < 7) return;
    if (!movedRef.current) event.currentTarget.setPointerCapture(event.pointerId);
    movedRef.current = true;
    const position = Math.max(-pointer.limit, Math.min(pointer.limit, pointer.start + dx));
    target.classList.add("panning");
    target.style.setProperty("--pan", `${position - pointer.aim}px`);
  }

  function finishPan(event: PointerEvent<HTMLDivElement>) {
    if (dragRef.current?.id !== event.pointerId) return;
    canvasRef.current?.classList.remove("panning");
    dragRef.current = null;
  }

  const isNight = lighting === "night";
  const layerTransition = "opacity 420ms cubic-bezier(0.22, 1, 0.36, 1)";
  const lightingOrder: LightingMode[] =
    initialLight === "day" ? ["day", "night"] : ["night", "day"];

  return (
    <div
      className="st-camera"
      onPointerDown={startPan}
      onPointerMove={movePan}
      onPointerUp={finishPan}
      onPointerCancel={finishPan}
      onLostPointerCapture={(event) => {
        if (event.target === event.currentTarget) finishPan(event);
      }}
    >
      <div ref={canvasRef} className={`st-canvas ${studioId} ${focusId}`}>
        {lightingOrder.map((mode, index) => {
          const isAlternate = index === 1;
          if (isAlternate && !bothLoaded && requestedLight === initialLight) return null;
          const night = mode === "night";
          const baseSrc = night ? bareNight : bareDay;
          const track = (src: string) =>
            isAlternate && !bothLoaded
              ? {
                  onError: handleLoadError,
                  onLoad: () => markLoaded(src),
                }
              : {};

          return (
            <div
              key={mode}
              className="st-photo"
              aria-hidden={mode !== lighting}
              style={{ opacity: !isAlternate || lighting === mode ? 1 : 0 }}
            >
              <Image
                src={baseSrc}
                alt={
                  night
                    ? `${studioId === "hand" ? "Hand" : "Neck and ear"} evening try-on`
                    : `${studioId === "hand" ? "Hand" : "Neck and ear"} daylight try-on`
                }
                fill
                unoptimized
                loading="eager"
                fetchPriority={!isAlternate ? "high" : "auto"}
                draggable={false}
                className="object-cover"
                {...track(baseSrc)}
              />
              <svg viewBox={`0 0 ${STAGE_CANVAS.width} ${STAGE_CANVAS.height}`} aria-hidden="true">
                {orderedPieces.map((piece) => {
                  const src = night ? piece.activeLayerNight : piece.activeLayerDay;
                  return (
                    <image
                      key={piece.id}
                      data-layer={piece.id}
                      href={src}
                      x={piece.layerRect.x}
                      y={piece.layerRect.y}
                      width={piece.layerRect.width}
                      height={piece.layerRect.height}
                      preserveAspectRatio="none"
                      {...track(src)}
                      style={{
                        opacity: wornIds.has(piece.id) ? 1 : 0,
                        transition: layerTransition,
                      }}
                    />
                  );
                })}
              </svg>
            </div>
          );
        })}

        {/* Optical hover glint */}
        {orderedPieces.map((piece) => {
          const isWorn = wornIds.has(piece.id);
          const isHovered = hoveredId === piece.id;
          const sizePct = piece.category === "ring" || piece.category === "earring" ? 6.5 : 10.5;

          return (
            <div
              key={`glint-${piece.id}`}
              aria-hidden="true"
              style={{
                aspectRatio: "1 / 1",
                background: isNight
                  ? "radial-gradient(circle, rgba(244,218,168,0.28) 0%, rgba(212,180,131,0.10) 40%, rgba(212,180,131,0) 72%)"
                  : "radial-gradient(circle, rgba(255,252,242,0.38) 0%, rgba(255,244,214,0.14) 42%, rgba(255,244,214,0) 72%)",
                left: `${piece.hotspot.cx}%`,
                top: `${piece.hotspot.cy}%`,
                width: `${sizePct}%`,
              }}
              className={`pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-soft-light transition-opacity duration-500 ${
                isWorn && isHovered ? "opacity-100" : "opacity-0"
              }`}
            />
          );
        })}

        {/* Interactive wear hotspots + detail markers */}
        {pieces.map((piece, index) => {
          const isWorn = wornIds.has(piece.id);
          const hoverHandlers = {
            onBlur: () => onHoverChange(null),
            onFocus: () => onHoverChange(piece.id),
            onMouseEnter: () => onHoverChange(piece.id),
            onMouseLeave: () => onHoverChange(null),
          };

          return (
            <Fragment key={piece.id}>
              <button
                type="button"
                className="st-hotspot"
                aria-label={`${isWorn ? "Remove" : "Try on"} ${piece.displayName}`}
                aria-pressed={isWorn}
                style={{
                  animationDelay: `${index * 55}ms`,
                  height: `${piece.hotspot.height}%`,
                  left: `${piece.hotspot.left + piece.hotspot.width / 2}%`,
                  top: `${piece.hotspot.top}%`,
                  width: `${piece.hotspot.width}%`,
                }}
                {...hoverHandlers}
                onClick={(event) => {
                  if (event.detail && movedRef.current) return;
                  onToggleWear(piece.id);
                }}
              />
              {showHotspots && (
                <button
                  type="button"
                  disabled={!isWorn}
                  data-piece={piece.id}
                  aria-label={`View options for ${piece.displayName}`}
                  className={`st-marker dir-${piece.markerDirection} ${hoveredId === piece.id ? "lit" : ""}`}
                  style={{
                    left: `${piece.markerPos.left}%`,
                    top: `${piece.markerPos.top}%`,
                  }}
                  {...hoverHandlers}
                  onClick={(event) => {
                    if (event.detail && movedRef.current) return;
                    onSelectPiece(piece);
                  }}
                >
                  <Plus size={15} strokeWidth={1.5} />
                </button>
              )}
            </Fragment>
          );
        })}
      </div>
    </div>
  );
}
