"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { XIcon } from "lucide-react";
import { useRef, useState } from "react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTrigger } from "@/components/ui/dialog";
import { Skeleton } from "@/components/ui/skeleton";
import { shopConfig } from "@/lib/config";
import { loadQuickShopProductAction } from "@/lib/product/action";
import type { QuickShopProduct, SelectedOption } from "@/lib/product/types";

import type { QuickShopForm } from "./quick-shop-form";
import { QuickShopDetailsLink, QuickShopLayout, QuickShopPurchasePanel } from "./quick-shop-layout";

interface QuickShopProps {
  handle: string;
  href: string;
  image: string | null;
  initialSelectedOptions?: SelectedOption[];
  label: string;
  title: string;
}

export function QuickShop({
  handle,
  href,
  image,
  initialSelectedOptions,
  label,
  title,
}: QuickShopProps) {
  const [open, setOpen] = useState(false);
  const [cartHandoff, setCartHandoff] = useState(false);
  const [loaded, setLoaded] = useState<{ Form: typeof QuickShopForm; product: QuickShopProduct }>();
  const [status, setStatus] = useState<"failed" | "idle" | "loading" | "unavailable">("idle");
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  async function load() {
    if (loaded || status === "loading") return;
    setStatus("loading");
    try {
      const [{ QuickShopForm: Form }, product] = await Promise.all([
        import("./quick-shop-form"),
        loadQuickShopProductAction(
          handle,
          initialSelectedOptions?.length ? initialSelectedOptions : undefined,
        ),
      ]);
      if (product) setLoaded({ Form, product });
      setStatus(product ? "idle" : "unavailable");
    } catch {
      setStatus("failed");
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(nextOpen) => {
        if (nextOpen) {
          setCartHandoff(false);
          void load();
        }
        setOpen(nextOpen);
      }}
    >
      <DialogTrigger
        render={
          <Button
            aria-label={`${label}: ${title}`}
            className="relative z-10 mt-auto min-h-11 w-full px-3 pt-0 text-xs whitespace-normal sm:text-sm"
            type="button"
            variant="outline"
          />
        }
      >
        {label}
      </DialogTrigger>
      <DialogContent
        aria-describedby={undefined}
        className="flex max-h-[calc(100dvh-2.5rem)] w-[calc(100%-2.5rem)] max-w-3xl flex-col gap-0 overflow-clip p-0 sm:max-w-[min(48rem,calc(200dvh-5rem-2px))]"
        finalFocus={cartHandoff ? false : undefined}
        initialFocus={closeButtonRef}
        showCloseButton={false}
      >
        {loaded ? (
          <loaded.Form
            handle={handle}
            product={loaded.product}
            onAddToCart={() => {
              setCartHandoff(true);
              setOpen(false);
            }}
            onNavigate={() => setOpen(false)}
          />
        ) : (
          <QuickShopLayout image={image} title={title}>
            <QuickShopPurchasePanel
              title={title}
              price={
                status === "failed" || status === "unavailable" ? null : (
                  <Skeleton className="h-7 w-24" />
                )
              }
            >
              {status === "failed" || status === "unavailable" ? (
                <div className="grid gap-4">
                  <p role="status" className="text-sm text-muted-foreground">
                    {status === "failed"
                      ? "We couldn’t load the purchase options. Try again or open the product page."
                      : "Quick shop is unavailable for this product."}
                  </p>
                  {status === "failed" && (
                    <Button type="button" className="h-12" variant="outline" onClick={load}>
                      Try again
                    </Button>
                  )}
                </div>
              ) : (
                <QuickShopSkeleton />
              )}
              <QuickShopDetailsLink href={href} onNavigate={() => setOpen(false)} />
            </QuickShopPurchasePanel>
          </QuickShopLayout>
        )}
        <DialogPrimitive.Close
          aria-label="Close quick shop"
          className="absolute top-2 right-2 z-10 flex size-11 cursor-pointer items-center justify-center rounded-full bg-background text-foreground hover:bg-accent focus-visible:outline-2"
          ref={closeButtonRef}
        >
          <XIcon className="size-5" />
        </DialogPrimitive.Close>
      </DialogContent>
    </Dialog>
  );
}

function QuickShopSkeleton() {
  return (
    <div aria-busy="true" className="grid gap-5" role="status">
      <span className="sr-only">Loading purchase options</span>
      <div aria-hidden="true" className="grid gap-5">
        <Skeleton className="h-5 w-24" />
        <div className="grid gap-2.5">
          <Skeleton className="h-5 w-12" />
          <div className="flex flex-wrap gap-2.5">
            {[0, 1, 2, 3, 4].map((value) => (
              <Skeleton className="h-11 w-15 rounded-lg" key={value} />
            ))}
          </div>
        </div>
        <div className="grid gap-2.5">
          <div className="flex flex-wrap gap-2.5">
            {shopConfig.pdp.quantityPicker.isEnabled ? (
              <Skeleton className="h-12 w-32 shrink-0" />
            ) : null}
            <Skeleton className="h-12 min-w-36 flex-1" />
          </div>
          <Skeleton className="h-12 w-full" />
          {shopConfig.pdp.buyWithShop.isEnabled ? <Skeleton className="h-12 w-full" /> : null}
        </div>
      </div>
    </div>
  );
}
