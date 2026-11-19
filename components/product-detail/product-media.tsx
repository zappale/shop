"use client";

import { cn } from "cn";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";

import { AutoPlayVideo } from "@/components/ui/auto-play-video";
import { Image } from "@/components/ui/image";
import { ImagePlaceholder } from "@/components/ui/image-placeholder";
import type { Image as ImageType, Video } from "@/lib/media/types";

import { Lightbox, LightboxTrigger } from "./lightbox";

type MediaItem =
  | { type: "image"; image: ImageType }
  | { type: "placeholder" }
  | { type: "video"; video: Video };

function mediaKey(item: MediaItem) {
  if (item.type === "image") return item.image.url;
  if (item.type === "video") return item.video.url;
  return "placeholder";
}

// `preload` alone does not set high fetch priority; other images stay lazy so the hidden carousel or grid never downloads.
const LCP_IMAGE_PROPS = { fetchPriority: "high", loading: "eager", preload: true } as const;

const LAZY_IMAGE_PROPS = { loading: "lazy" } as const;

function MediaImage({
  item,
  title,
  idx,
  priority,
  className,
}: {
  item: Extract<MediaItem, { type: "image" }>;
  title: string;
  idx: number;
  priority: boolean;
  className?: string;
}) {
  return (
    <Image
      src={item.image.url}
      alt={item.image.altText || `${title} image ${idx + 1}`}
      height={item.image.height}
      width={item.image.width}
      className={cn("absolute inset-0 size-full object-cover", className)}
      sizes="100vw"
      {...(priority ? LCP_IMAGE_PROPS : LAZY_IMAGE_PROPS)}
      draggable={false}
    />
  );
}

function MediaVideo({
  item,
  priority,
  className,
}: {
  item: Extract<MediaItem, { type: "video" }>;
  priority: boolean;
  className?: string;
}) {
  return (
    <AutoPlayVideo
      src={item.video.url}
      previewImage={
        item.video.previewImage
          ? {
              src: item.video.previewImage.url,
              alt: item.video.previewImage.altText || "",
            }
          : null
      }
      previewImageFetchPriority={priority ? "high" : "auto"}
      previewImageLoading={priority ? "eager" : "lazy"}
      className={cn("h-full w-full scale-[1.04] object-cover", className)}
    />
  );
}

function Carousel({
  mediaItems,
  title,
  hasColorSlot,
  children,
}: {
  mediaItems: MediaItem[];
  title: string;
  hasColorSlot: boolean;
  children?: ReactNode;
}) {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [itemCount, setItemCount] = useState(mediaItems.length + Number(hasColorSlot));
  const [container, setContainer] = useState<HTMLDivElement | null>(null);
  const scrollToImage = (index: number) => {
    if (!container) return;
    container.scrollTo({
      left: index * container.offsetWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
    setSelectedIndex(index);
  };
  useEffect(() => {
    if (!container) return;

    // Variant/video items arrive via slot children, so count the rendered DOM, not just mediaItems.
    const sync = () => {
      const width = container.offsetWidth;
      if (width === 0) return;
      const total = Math.max(1, container.children.length);
      setItemCount(total);
      setSelectedIndex(Math.min(Math.max(0, Math.round(container.scrollLeft / width)), total - 1));
    };

    // New media set: snap back to the first slide before observers take over.
    container.scrollTo({ left: 0 });
    sync();

    container.addEventListener("scroll", sync, { passive: true });
    const resizeObserver = new ResizeObserver(sync);
    resizeObserver.observe(container);
    const mutationObserver = new MutationObserver(sync);
    mutationObserver.observe(container, { childList: true });

    return () => {
      container.removeEventListener("scroll", sync);
      resizeObserver.disconnect();
      mutationObserver.disconnect();
    };
  }, [container]);
  return (
    <div className="grid gap-5">
      <div
        ref={setContainer}
        className="relative overflow-x-auto flex snap-x snap-mandatory overscroll-x-contain scrollbar-hide -mx-5 w-[calc(100%+2.5rem)]"
        style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
      >
        {children}
        {mediaItems.map((item, idx) => {
          const priority = !hasColorSlot && idx === 0;
          return (
            <div
              key={mediaKey(item)}
              className="relative shrink-0 w-full snap-start snap-always overflow-hidden aspect-square"
            >
              {item.type === "video" ? (
                <MediaVideo item={item} priority={priority} />
              ) : item.type === "placeholder" ? (
                <ImagePlaceholder className="size-full" />
              ) : (
                <MediaImage item={item} title={title} idx={idx} priority={priority} />
              )}
            </div>
          );
        })}
      </div>

      {itemCount > 1 && (
        <div
          className="flex items-center justify-center gap-3"
          role="group"
          aria-label="Product media"
        >
          <button
            aria-label="Previous media"
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            disabled={selectedIndex === 0}
            onClick={() => scrollToImage(selectedIndex - 1)}
          >
            <ChevronLeft className="size-5" />
          </button>
          <span className="text-sm tabular-nums" aria-live="polite">
            {selectedIndex + 1} / {itemCount}
          </span>
          <button
            aria-label="Next media"
            type="button"
            className="flex size-11 cursor-pointer items-center justify-center rounded-full hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
            disabled={selectedIndex === itemCount - 1}
            onClick={() => scrollToImage(selectedIndex + 1)}
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      )}
    </div>
  );
}

function GridItem({
  item,
  title,
  idx,
  priority,
}: {
  item: MediaItem;
  title: string;
  idx: number;
  priority: boolean;
}) {
  return (
    <div className="relative w-full overflow-hidden aspect-square">
      {item.type === "video" ? (
        <MediaVideo item={item} priority={priority} />
      ) : item.type === "placeholder" ? (
        <ImagePlaceholder className="size-full" />
      ) : (
        <LightboxTrigger image={item.image}>
          <MediaImage item={item} title={title} idx={idx} priority={priority} />
        </LightboxTrigger>
      )}
    </div>
  );
}

function Grid({
  mediaItems,
  title,
  hasColorSlot,
  interactive = true,
  children,
}: {
  mediaItems: MediaItem[];
  title: string;
  hasColorSlot: boolean;
  interactive?: boolean;
  children?: ReactNode;
}) {
  const grid = (
    <div className="grid grid-cols-2 gap-2.5">
      {children}
      {mediaItems.map((item, idx) => (
        <GridItem
          key={mediaKey(item)}
          item={item}
          title={title}
          idx={idx}
          priority={!hasColorSlot && idx === 0}
        />
      ))}
    </div>
  );

  return interactive ? <Lightbox label={title}>{grid}</Lightbox> : grid;
}

export function ColorImageGrid({ images, title }: { images: ImageType[]; title: string }) {
  return images.map((image, idx) => (
    <GridItem
      key={image.url}
      item={{ type: "image", image }}
      title={title}
      idx={idx}
      priority={idx === 0}
    />
  ));
}

export function ColorImageCarouselItems({ images, title }: { images: ImageType[]; title: string }) {
  return images.map((image, idx) => (
    <div
      key={image.url}
      className="relative shrink-0 w-full snap-start snap-always overflow-hidden aspect-square"
    >
      <Image
        src={image.url}
        alt={image.altText || `${title} image ${idx + 1}`}
        height={image.height}
        width={image.width}
        className="absolute inset-0 size-full object-cover"
        sizes="100vw"
        {...(idx === 0 ? LCP_IMAGE_PROPS : LAZY_IMAGE_PROPS)}
        draggable={false}
      />
    </div>
  ));
}

export function ProductMedia({
  otherImages,
  videos,
  title,
  className,
  desktopSlot,
  mobileSlot,
}: {
  otherImages: ImageType[];
  videos: Video[];
  title: string;
  className?: string;
  desktopSlot?: ReactNode;
  mobileSlot?: ReactNode;
}) {
  const sharedMediaItems: MediaItem[] = [
    ...videos.map((video): MediaItem => ({ type: "video", video })),
    ...otherImages.map((image): MediaItem => ({ type: "image", image })),
  ];

  const hasColorSlot = !!mobileSlot || !!desktopSlot;
  const isEmpty = sharedMediaItems.length === 0 && !hasColorSlot;
  const mediaItems: MediaItem[] = isEmpty ? [{ type: "placeholder" }] : sharedMediaItems;

  return (
    <div className={className}>
      <div className="lg:hidden">
        <Carousel
          key={mediaItems.map(mediaKey).join(",")}
          mediaItems={mediaItems}
          title={title}
          hasColorSlot={hasColorSlot}
        >
          {mobileSlot}
        </Carousel>
      </div>
      <div className="hidden lg:block">
        <Grid
          mediaItems={mediaItems}
          title={title}
          hasColorSlot={hasColorSlot}
          interactive={!isEmpty}
        >
          {desktopSlot}
        </Grid>
      </div>
    </div>
  );
}
