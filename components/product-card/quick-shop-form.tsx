"use client";

import type { ValidProductSelectionResult } from "@shopify/hydrogen/react";
import { useEffect, useRef, useState } from "react";

import { BuyButtons } from "@/components/product-detail/buy-buttons";
import { ProductFormOptions, ProductFormPrice } from "@/components/product-detail/product-form";
import { Button } from "@/components/ui/button";
import { shopConfig } from "@/lib/config";
import { buildProductUrl } from "@/lib/product";
import { loadQuickShopProductAction } from "@/lib/product/action";
import { ProductProvider, useProduct } from "@/lib/product/client";
import type {
  ProductFormInput,
  ProductFormVariant,
  QuickShopProduct,
  SelectedOption,
} from "@/lib/product/types";

import { QuickShopDetailsLink, QuickShopLayout, QuickShopPurchasePanel } from "./quick-shop-layout";

type QuickShopStatus = "failed" | "idle" | "loading" | "unavailable";

interface QuickShopFormProps {
  handle: string;
  onAddToCart: () => void;
  onNavigate: () => void;
  product: QuickShopProduct;
}

export function QuickShopForm({ handle, onAddToCart, onNavigate, product }: QuickShopFormProps) {
  const [chosenVariant, setChosenVariant] = useState<ProductFormVariant>();
  const [resolvedForm, setResolvedForm] = useState<ProductFormInput | null>(null);
  const [selectionStatus, setSelectionStatus] = useState<QuickShopStatus>("idle");
  const selectionRequest = useRef<{ selectedOptions: SelectedOption[] } | null>(null);
  const confirmedVariant =
    chosenVariant ?? product.form.selectedOrFirstAvailableVariant ?? undefined;
  const imageUrl = confirmedVariant?.image?.url ?? product.image;

  useEffect(
    () => () => {
      selectionRequest.current = null;
    },
    [],
  );

  async function resolveSelection(selectedOptions: SelectedOption[]) {
    const request = {
      selectedOptions: selectedOptions.map(({ name, value }) => ({ name, value })),
    };
    selectionRequest.current = request;
    setSelectionStatus("loading");
    try {
      const loaded = await loadQuickShopProductAction(handle, request.selectedOptions);
      if (selectionRequest.current !== request) return;
      if (!loaded) {
        setSelectionStatus("unavailable");
        return;
      }
      const variant = loaded.form.selectedOrFirstAvailableVariant ?? undefined;
      setResolvedForm(loaded.form);
      setChosenVariant(variant);
      setSelectionStatus("idle");
      selectionRequest.current = null;
    } catch {
      if (selectionRequest.current === request) setSelectionStatus("failed");
    }
  }

  function selectVariant(result: ValidProductSelectionResult<ProductFormInput>) {
    selectionRequest.current = null;
    setSelectionStatus("idle");
    if (result.status === "resolved") {
      setChosenVariant(result.selectedVariant);
    } else if (
      (resolvedForm ?? product.form).options.every((option) =>
        result.selectedOptions.some(({ name }) => name === option.name),
      )
    ) {
      void resolveSelection(result.selectedOptions);
    }
  }

  return (
    <QuickShopLayout image={imageUrl} title={product.title}>
      <ProductProvider onSelect={selectVariant} product={resolvedForm ?? product.form}>
        <QuickShopDetails
          confirmedVariant={confirmedVariant}
          handle={handle}
          onAddToCart={onAddToCart}
          onNavigate={onNavigate}
          onRetrySelection={() => {
            if (selectionRequest.current)
              void resolveSelection(selectionRequest.current.selectedOptions);
          }}
          product={product}
          selectionStatus={selectionStatus}
        />
      </ProductProvider>
    </QuickShopLayout>
  );
}

interface QuickShopDetailsProps {
  confirmedVariant: ProductFormVariant | undefined;
  handle: string;
  onAddToCart: () => void;
  onNavigate: () => void;
  onRetrySelection: () => void;
  product: QuickShopProduct;
  selectionStatus: QuickShopStatus;
}

function QuickShopDetails({
  confirmedVariant,
  handle,
  onAddToCart,
  onNavigate,
  onRetrySelection,
  product,
  selectionStatus,
}: QuickShopDetailsProps) {
  const { options, selectedVariant } = useProduct();
  const isUnconfirmed =
    !selectedVariant || selectedVariant.id !== confirmedVariant?.id || selectionStatus !== "idle";
  const selectedOptions = options.flatMap((option) =>
    option.values
      .filter((value) => value.selected)
      .map((value) => ({ name: option.name, value: value.name })),
  );
  const href = buildProductUrl(selectedVariant?.product.handle ?? handle, selectedOptions);

  return (
    <QuickShopPurchasePanel
      price={
        <div
          aria-busy={isUnconfirmed || undefined}
          className="data-[unconfirmed=true]:opacity-50"
          data-unconfirmed={isUnconfirmed}
        >
          <ProductFormPrice fallbackVariant={confirmedVariant} />
        </div>
      }
      title={product.title}
    >
      {product.hasOptions ? <ProductFormOptions handle={handle} /> : null}
      {selectionStatus !== "idle" ? (
        <div className="grid gap-2.5">
          <p className="text-sm text-muted-foreground" role="status">
            {selectionStatus === "loading"
              ? "Loading selected options…"
              : selectionStatus === "failed"
                ? "We couldn’t load these options. Try again or choose another option."
                : "These options are unavailable. Choose another option or open the product page."}
          </p>
          {selectionStatus === "failed" ? (
            <Button onClick={onRetrySelection} type="button" variant="outline">
              Try again
            </Button>
          ) : null}
        </div>
      ) : null}
      <fieldset className="min-w-0" disabled={isUnconfirmed}>
        <div inert={isUnconfirmed || undefined}>
          <BuyButtons
            availableForSale={product.availableForSale}
            buyWithShop={shopConfig.pdp.buyWithShop.isEnabled}
            fallbackVariant={confirmedVariant}
            onAddToCart={onAddToCart}
            quantityPicker={shopConfig.pdp.quantityPicker.isEnabled}
          />
        </div>
      </fieldset>
      <QuickShopDetailsLink href={href} onNavigate={onNavigate} />
    </QuickShopPurchasePanel>
  );
}
