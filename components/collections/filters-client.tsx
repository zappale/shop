"use client";

import {
  filterEquals,
  getFilterRemovalUrl,
  isFilterInputActive,
  serializeCollectionParams,
} from "@shopify/hydrogen";
import { useCollection, useCollectionActions } from "@shopify/hydrogen/react";
import { XIcon } from "lucide-react";
import { createContext, useContext, type ReactElement, type ReactNode, useState } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link } from "@/components/ui/link";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Swatch } from "@/components/ui/swatch";
import { parseFilterInput } from "@/lib/collections";
import { shopConfig } from "@/lib/config";
import { getActiveFilterBadges } from "@/lib/filters";
import type { Filter, PriceRange } from "@/lib/filters/types";
import { formatCurrencySymbol, formatPrice } from "@/lib/money";

interface FilterSheetProps {
  children: ReactNode;
  label: string;
  trigger: ReactElement;
}

const CloseFilters = createContext(() => {});

export function FilterSheet({ children, label, trigger }: FilterSheetProps) {
  const [open, setOpen] = useState(false);
  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger render={trigger} />
      <SheetContent
        side="left"
        className="gap-0 overflow-hidden bg-card px-5 max-sm:w-[min(100%,24rem)]"
      >
        <div className="flex h-16 shrink-0 items-center gap-2 border-b border-border/70 pr-10">
          <SheetTitle className="font-serif text-2xl font-normal">{label}</SheetTitle>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-1 pt-5">
          {open && (
            <CloseFilters.Provider value={() => setOpen(false)}>{children}</CloseFilters.Provider>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}

// Inline active filter summary below the toolbar so shoppers can see and remove active filters without reopening the drawer.
export function ActiveFilterBar({ filters, priceRange }: CollectionFilterSidebarProps) {
  const state = useCollection();
  const actions = useCollectionActions();
  const priceFilter = state.filters.find((filter) => filter.price)?.price;
  const currentParams = serializeCollectionParams(state);
  const activeBadges = getActiveFilterBadges(filters, state.filters);
  const hasFilters = state.filters.length > 0;

  if (!hasFilters) return null;

  return (
    <div className="flex flex-wrap items-center gap-2" aria-label="Active filters">
      {activeBadges.map((badge) => {
        const filter = parseFilterInput(
          findFilterInput(filters, badge.paramKey, badge.value) ?? "",
        );
        return (
          <FilterBadge
            key={`${badge.paramKey}-${badge.value}`}
            href={filter ? getFilterRemovalUrl(currentParams, filter) : undefined}
            label={badge.label}
            onRemove={() => filter && actions.toggleFilter(filter)}
          />
        );
      })}
      {priceFilter ? (
        <FilterBadge
          href={getFilterRemovalUrl(currentParams, { price: priceFilter })}
          label={formatPriceRangeLabel(
            priceFilter.min ?? null,
            priceFilter.max ?? null,
            priceRange?.currencyCode,
          )}
          onRemove={() => actions.setFilters(state.filters.filter((filter) => !filter.price))}
        />
      ) : null}
      <button
        type="button"
        onClick={() => actions.setFilters([])}
        className="cursor-pointer px-2 py-1 text-xs font-medium text-muted-foreground underline underline-offset-4 transition-colors hover:text-foreground"
      >
        Clear all
      </button>
    </div>
  );
}

export function ResetFilters() {
  const { setFilters } = useCollectionActions();
  return (
    <Button onClick={() => setFilters([])} variant="outline">
      Reset filters
    </Button>
  );
}

interface CollectionFilterSidebarProps {
  filters: Filter[];
  priceRange?: PriceRange;
}

export function CollectionFilterSidebar({ filters, priceRange }: CollectionFilterSidebarProps) {
  const state = useCollection();
  const actions = useCollectionActions();
  const close = useContext(CloseFilters);
  const [draft, setDraft] = useState(state.filters);
  const initial = state.filters.find((filter) => filter.price)?.price;
  const [min, setMin] = useState(initial?.min?.toString() ?? "");
  const [max, setMax] = useState(initial?.max?.toString() ?? "");
  const [error, setError] = useState("");
  const currency = priceRange?.currencyCode ? formatCurrencySymbol(priceRange.currencyCode) : "$";
  function toggle(raw: string) {
    const filter = parseFilterInput(raw);
    if (!filter) return;
    setDraft((previous) =>
      previous.some((item) => filterEquals(item, filter))
        ? previous.filter((item) => !filterEquals(item, filter))
        : [...previous, filter],
    );
  }
  const presets = [
    ["Under $25", "", "25"],
    ["$25–$50", "25", "50"],
    ["$50–$100", "50", "100"],
    ["$100+", "100", ""],
  ];
  return (
    <form
      className="flex flex-col gap-6"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        const inputs = Array.from(
          event.currentTarget.querySelectorAll<HTMLInputElement>("input[type=number]"),
        );
        if (
          inputs.some((input) => !input.validity.valid) ||
          [min, max].some((n) => n !== "" && (!Number.isFinite(Number(n)) || Number(n) < 0))
        ) {
          setError("Enter a valid amount of $0 or more");
          return;
        }
        if (min && max && Number(min) > Number(max)) {
          setError("Min cannot be higher than Max");
          return;
        }
        const next = draft.filter((item) => !item.price);
        if (min || max)
          next.push({
            price: { ...(min ? { min: Number(min) } : {}), ...(max ? { max: Number(max) } : {}) },
          });
        actions.setFilters(next);
        close();
      }}
    >
      <FilterSection title="Price">
        <div className="grid grid-cols-2 gap-2">
          {(
            [
              ["Min", min, setMin],
              ["Max", max, setMax],
            ] as const
          ).map(([label, value, set]) => (
            <label key={label} className="relative min-w-0">
              <span
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-sm text-muted-foreground"
              >
                {currency}
              </span>
              <Input
                className="h-12 rounded-full bg-card pl-7"
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "price-filter-error" : undefined}
                type="number"
                step="0.01"
                min="0"
                aria-label={label === "Min" ? "Minimum price" : "Maximum price"}
                placeholder={label}
                value={value}
                onChange={(e) => {
                  set(e.currentTarget.value);
                  setError("");
                }}
              />
            </label>
          ))}
        </div>
        {error && (
          <p id="price-filter-error" role="alert" className="text-sm text-destructive">
            {error}
          </p>
        )}
        <div className="flex flex-wrap gap-2">
          {presets.map(([label, from, to]) => (
            <button
              key={label}
              type="button"
              aria-pressed={from === min && to === max}
              className="rounded-full border px-3 py-2 text-sm aria-pressed:border-primary aria-pressed:bg-primary/15"
              onClick={() => {
                setMin(from);
                setMax(to);
                setError("");
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </FilterSection>
      {filters
        .filter((filter) => filter.values.length)
        .map((filter) => (
          <FilterSection key={filter.id} title={filter.label}>
            <div
              className={filter.presentation === "swatch" ? "flex flex-wrap gap-2" : "grid gap-2"}
            >
              {filter.values.map((value) => {
                const checked = isFilterInputActive(draft, value.input);
                const label =
                  value.count === undefined ? value.label : `${value.label} (${value.count})`;
                if (filter.presentation === "swatch")
                  return (
                    <button
                      key={value.id}
                      type="button"
                      aria-label={label}
                      aria-pressed={checked}
                      onClick={() => toggle(value.input)}
                    >
                      <Swatch
                        color={value.swatch?.color}
                        image={value.swatch?.image}
                        label={value.label}
                        selected={checked}
                      />
                    </button>
                  );
                return (
                  <label
                    key={value.id}
                    className="flex min-h-11 cursor-pointer items-center gap-3 text-sm"
                  >
                    <input
                      className="size-4 accent-primary"
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggle(value.input)}
                    />
                    {label}
                  </label>
                );
              })}
            </div>
          </FilterSection>
        ))}
      <div className="sticky bottom-0 z-10 flex flex-wrap gap-2 border-t border-border bg-card pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <Button type="submit" size="lg">
          Apply filters
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="lg"
          onClick={() => {
            setMin("");
            setMax("");
            setDraft([]);
            setError("");
          }}
        >
          Clear
        </Button>
      </div>
    </form>
  );
}

interface FilterSectionProps {
  children: ReactNode;
  title: string;
}

function FilterSection({ children, title }: FilterSectionProps) {
  return (
    <div className="flex flex-col gap-3">
      <span className="text-xs font-medium tracking-[0.1em] uppercase text-muted-foreground">
        {title}
      </span>
      {children}
    </div>
  );
}

interface FilterBadgeProps {
  href?: string;
  label: string;
  onRemove: () => void;
}

function FilterBadge({ href, label, onRemove }: FilterBadgeProps) {
  const className =
    "inline-flex min-h-8 cursor-pointer items-center gap-1.5 rounded-full border border-primary/20 bg-primary/8 px-3 py-1 text-xs font-medium text-foreground transition-colors hover:bg-primary/15";
  const content = (
    <>
      {label}
      <XIcon className="size-3" />
    </>
  );
  const removeLabel = `Remove filter: ${label}`;
  if (!href) {
    return (
      <button aria-label={removeLabel} className={className} onClick={onRemove} type="button">
        {content}
      </button>
    );
  }
  return (
    <Link
      aria-label={removeLabel}
      className={className}
      href={href}
      scroll={false}
      onClick={(event) => {
        event.preventDefault();
        onRemove();
      }}
    >
      {content}
    </Link>
  );
}

function findFilterInput(filters: Filter[], key: string, value: string): string | undefined {
  return filters
    .find((filter) => filter.paramKey === key)
    ?.values.find((item) => item.value === value)?.input;
}

function formatPriceRangeLabel(
  min: number | null,
  max: number | null,
  currencyCode: string | undefined,
): string {
  const format = (value: number) =>
    currencyCode
      ? formatPrice({ amount: String(value), currencyCode })
      : new Intl.NumberFormat(shopConfig.localization.locale).format(value);
  if (min !== null && max !== null) return `${format(min)} – ${format(max)}`;
  if (min !== null) return `From ${format(min)}`;
  return `Up to ${format(max ?? 0)}`;
}
