"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon, ZoomInIcon } from "lucide-react";
import { createContext, type ReactNode, useCallback, useContext, useState } from "react";

import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import type { Image as ImageType } from "@/lib/media/types";

const LightboxContext = createContext<((image: ImageType) => void) | null>(null);

export function Lightbox({ label, children }: { label: string; children: ReactNode }) {
  const [activeImage, setActiveImage] = useState<ImageType | null>(null);
  const close = useCallback(() => setActiveImage(null), []);

  return (
    <LightboxContext.Provider value={setActiveImage}>
      {children}

      <DialogPrimitive.Root open={activeImage !== null} onOpenChange={(open) => !open && close()}>
        <DialogPrimitive.Portal>
          <DialogPrimitive.Backdrop className="fixed inset-0 z-60 bg-foreground/55 backdrop-blur-sm data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0" />
          <DialogPrimitive.Popup
            className="fixed inset-0 z-60 flex items-center justify-center p-4 outline-none sm:p-10 data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0"
            aria-describedby={undefined}
            onClick={(e) => {
              if (e.target === e.currentTarget) close();
            }}
          >
            <DialogPrimitive.Title className="sr-only">{`${label} enlarged`}</DialogPrimitive.Title>

            <DialogPrimitive.Close
              render={<Button size="icon" variant="ghost" aria-label="Close enlarged image" />}
              className="pointer-events-auto absolute top-4 right-4 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-background/95 text-foreground shadow-md transition-colors hover:bg-background focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-hidden"
            >
              <XIcon className="size-5" />
              <span className="sr-only">Close</span>
            </DialogPrimitive.Close>

            {activeImage && (
              <div
                className="pointer-events-none relative max-h-[84dvh] w-full max-w-[min(92vw,48rem)] overflow-hidden rounded-2xl bg-card shadow-2xl"
                style={{
                  aspectRatio:
                    activeImage.width && activeImage.height
                      ? `${activeImage.width} / ${activeImage.height}`
                      : "1 / 1",
                }}
              >
                <Image
                  src={activeImage.url}
                  alt={activeImage.altText || `${label} enlarged`}
                  fill
                  className="object-contain"
                  fetchPriority="high"
                  loading="eager"
                />
              </div>
            )}
          </DialogPrimitive.Popup>
        </DialogPrimitive.Portal>
      </DialogPrimitive.Root>
    </LightboxContext.Provider>
  );
}

export function LightboxTrigger({ image, children }: { image: ImageType; children: ReactNode }) {
  const open = useContext(LightboxContext);
  return (
    <button
      type="button"
      onClick={() => open?.(image)}
      aria-label={`Zoom image: ${image.altText || "Product photo"}`}
      className="group/zoom relative block size-full cursor-zoom-in text-left"
    >
      {children}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-3 flex size-9 items-center justify-center rounded-full border border-border/60 bg-background/88 text-foreground shadow-xs backdrop-blur-xs transition-opacity duration-200 lg:opacity-0 lg:group-hover/zoom:opacity-100"
      >
        <ZoomInIcon className="size-4" />
      </span>
    </button>
  );
}
