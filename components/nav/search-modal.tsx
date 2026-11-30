"use client";

import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { getSearchResultUrl } from "@shopify/hydrogen";
import { cn } from "cn";
import { Search, X } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  type FormEvent,
  type KeyboardEvent as ReactKeyboardEvent,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";

import { Price } from "@/components/product/price";
import { Dialog, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { useRecentlyViewedProducts } from "@/lib/product/client";
import { SEARCH_TERM_MAX_LENGTH } from "@/lib/search";
import { usePredictiveSearch } from "@/lib/search/client";
import type { PredictiveSearchProduct, SearchSuggestion } from "@/lib/search/types";

const POPULAR_SEARCHES: SearchSuggestion[] = [
  { styledText: "Gold Necklace", text: "Gold Necklace" },
  { styledText: "Ring", text: "Ring" },
  { styledText: "Bracelet", text: "Bracelet" },
  { styledText: "Earrings", text: "Earrings" },
  { styledText: "Anklet", text: "Anklet" },
];

export function SearchModal() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    function handleShortcut(event: KeyboardEvent) {
      if (event.key === "k" && (event.metaKey || event.ctrlKey)) {
        event.preventDefault();
        setOpen((prev) => !prev);
      }
    }
    document.addEventListener("keydown", handleShortcut);
    return () => document.removeEventListener("keydown", handleShortcut);
  }, []);

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <SearchTrigger />
      <SearchDialogContent open={open} onClose={() => setOpen(false)} />
    </Dialog>
  );
}

function SearchTrigger() {
  return (
    <DialogTrigger
      render={
        <button
          type="button"
          className="flex cursor-pointer items-center justify-center rounded-full max-md:size-11 md:size-9 text-foreground transition-colors hover:bg-accent hover:text-primary"
        >
          <Search className="size-5" strokeWidth={1.75} />
          <span className="sr-only">Search</span>
        </button>
      }
    />
  );
}

function SearchDialogContent({ onClose, open }: { onClose: () => void; open: boolean }) {
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();
  const { query, setQuery, results, isLoading, activeIndex, setActiveIndex, reset } =
    usePredictiveSearch();
  const recentlyViewed = useRecentlyViewedProducts(open);
  const hasQuery = query.trim().length > 0;
  // An empty query surfaces quick jewelry suggestions and recently viewed items in one keyboard list.
  const suggestions = hasQuery ? (results?.queries ?? []) : POPULAR_SEARCHES;
  const products = hasQuery ? (results?.products ?? []) : recentlyViewed;
  useEffect(() => {
    requestAnimationFrame(() => inputRef.current?.focus());
  }, []);
  const navigate = useCallback(
    (href: string) => {
      router.push(href);
      requestAnimationFrame(() => onClose());
    },
    [router, onClose],
  );
  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const q = inputRef.current?.value?.trim();
    if (!q) return;
    navigate(getSearchResultUrl({ baseUrl: "/search", term: q }));
  }

  const visibleItems = suggestions.length + products.length;
  function navigateToActiveItem() {
    if (activeIndex < 0) return;

    if (activeIndex < suggestions.length) {
      const suggestion = suggestions[activeIndex];
      if (inputRef.current) inputRef.current.value = suggestion.text;
      setQuery(suggestion.text);
      return;
    }

    const product = products[activeIndex - suggestions.length];
    if (product) {
      navigate(`/products/${product.handle}`);
    }
  }
  function handleKeyDown(e: ReactKeyboardEvent) {
    if (e.key === "ArrowDown" && visibleItems > 0) {
      e.preventDefault();
      setActiveIndex(Math.min(activeIndex + 1, visibleItems - 1));
      return;
    }
    if (e.key === "ArrowUp" && visibleItems > 0) {
      e.preventDefault();
      setActiveIndex(Math.max(activeIndex - 1, -1));
      return;
    }
    if (e.key === "Enter" && activeIndex >= 0) {
      e.preventDefault();
      navigateToActiveItem();
    }
  }
  const show = hasQuery ? results !== null || isLoading : visibleItems > 0;
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Backdrop className="data-open:animate-in data-closed:animate-out data-closed:fade-out-0 data-open:fade-in-0 fixed inset-0 z-60 bg-foreground/30 backdrop-blur-sm" />
      <DialogPrimitive.Popup
        aria-describedby={undefined}
        className="fixed inset-0 z-60 flex justify-center px-4 pt-4 outline-none sm:pt-[12vh]"
        initialFocus={inputRef}
        onClick={(e) => {
          if (e.target === e.currentTarget) onClose();
        }}
      >
        <div className="h-fit w-full max-w-xl">
          <DialogTitle className="sr-only">Search</DialogTitle>
          <div className="overflow-hidden rounded-2xl border border-border/80 bg-card shadow-2xl duration-200">
            <form onSubmit={handleSubmit} className="flex items-center gap-3 px-4 py-3.5">
              <Search className="size-4 shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                type="text"
                name="q"
                role="combobox"
                placeholder="Search necklaces, rings, bracelets..."
                maxLength={SEARCH_TERM_MAX_LENGTH}
                onChange={(e) => setQuery(e.target.value)}
                onKeyDown={handleKeyDown}
                aria-expanded={show}
                aria-controls="search-modal-results"
                aria-activedescendant={
                  activeIndex >= 0 ? `search-modal-item-${activeIndex}` : undefined
                }
                autoComplete="off"
                className="min-w-0 flex-1 bg-transparent text-base text-foreground placeholder:text-muted-foreground/70 focus:outline-none"
              />
              {query.trim() && (
                <button
                  type="button"
                  onClick={() => {
                    reset();
                    if (inputRef.current) {
                      inputRef.current.value = "";
                      inputRef.current.focus();
                    }
                  }}
                  className="shrink-0 cursor-pointer max-md:min-h-11 max-md:min-w-11 text-sm text-muted-foreground transition-colors hover:text-foreground"
                >
                  Clear
                </button>
              )}
              <DialogPrimitive.Close className="flex shrink-0 cursor-pointer items-center justify-center rounded-full max-md:size-11 md:size-8 text-muted-foreground transition-colors hover:bg-accent hover:text-foreground">
                <X className="size-4" />
                <span className="sr-only">Close</span>
              </DialogPrimitive.Close>
            </form>

            {show && (
              <div
                id="search-modal-results"
                role="listbox"
                className="max-h-[65dvh] overflow-y-auto overscroll-contain border-t border-border/60"
              >
                {hasQuery && isLoading && !results && <LoadingSkeleton />}

                {(!hasQuery || results) && (
                  <>
                    {suggestions.length > 0 && (
                      <div className="px-4 pt-3.5 pb-3">
                        <div className="pb-2 text-xs font-medium tracking-[0.08em] uppercase text-muted-foreground">
                          {hasQuery ? "Suggestions" : "Popular searches"}
                        </div>
                        <div className="flex flex-wrap gap-2">
                          {suggestions.map((suggestion, i) => (
                            <SuggestionChip
                              key={suggestion.text}
                              suggestion={suggestion}
                              active={activeIndex === i}
                              onClick={() => {
                                setQuery(suggestion.text);
                                if (inputRef.current) inputRef.current.value = suggestion.text;
                              }}
                            />
                          ))}
                        </div>
                      </div>
                    )}

                    {products.length > 0 && (
                      <div className="border-t border-border/40 pb-1">
                        <div className="px-4 pt-3 pb-1.5 text-xs font-medium tracking-[0.08em] uppercase text-muted-foreground">
                          {hasQuery ? "Products" : "Recently viewed"}
                        </div>
                        {products.map((product, i) => (
                          <ProductResult
                            key={product.id}
                            product={product}
                            active={activeIndex === suggestions.length + i}
                            onNavigate={navigate}
                          />
                        ))}
                      </div>
                    )}

                    {hasQuery && visibleItems === 0 && (
                      <div className="px-4 py-8 text-center text-sm text-muted-foreground">
                        {`No jewelry found for "${query}"`}
                      </div>
                    )}

                    {hasQuery && visibleItems > 0 && (
                      <div className="flex justify-center border-t border-border/50 px-4 py-3">
                        <button
                          type="button"
                          onClick={() =>
                            navigate(getSearchResultUrl({ baseUrl: "/search", term: query.trim() }))
                          }
                          className="inline-flex h-10 cursor-pointer items-center justify-center rounded-full bg-primary px-6 text-sm font-medium text-primary-foreground transition-colors hover:bg-primary/90"
                        >
                          View all results
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}
          </div>
        </div>
      </DialogPrimitive.Popup>
    </DialogPrimitive.Portal>
  );
}

function SuggestionChip({
  suggestion,
  active,
  onClick,
}: {
  suggestion: SearchSuggestion;
  active: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      data-active={active}
      onClick={onClick}
      className={cn(
        "inline-flex min-h-9 cursor-pointer items-center rounded-full border px-3.5 py-1 text-sm transition-colors",
        active
          ? "border-primary bg-primary text-primary-foreground"
          : "border-border bg-background text-foreground hover:border-primary/40 hover:bg-accent",
      )}
    >
      {suggestion.text}
    </button>
  );
}

function ProductResult({
  product,
  active,
  onNavigate,
}: {
  product: PredictiveSearchProduct;
  active: boolean;
  onNavigate: (href: string) => void;
}) {
  return (
    <button
      type="button"
      role="option"
      aria-selected={active}
      data-active={active}
      onClick={() => onNavigate(`/products/${product.handle}`)}
      className="flex w-full cursor-pointer items-center gap-3.5 px-4 py-2.5 text-left transition-colors hover:bg-accent/60 data-[active=true]:bg-accent/60"
    >
      {product.featuredImage ? (
        <Image
          src={product.featuredImage.url}
          alt={product.featuredImage.altText}
          width={56}
          height={56}
          sizes="100vw"
          className="size-14 shrink-0 rounded-lg border border-border/50 bg-secondary/40 object-cover"
        />
      ) : (
        <div className="size-14 shrink-0 rounded-lg bg-secondary/60" />
      )}
      <div className="min-w-0 flex-1">
        <div className="truncate text-sm font-medium text-foreground">{product.title}</div>
        <Price
          amount={product.price.amount}
          currencyCode={product.price.currencyCode}
          className="text-sm font-normal text-muted-foreground"
        />
      </div>
    </button>
  );
}

function LoadingSkeleton() {
  return (
    <div className="grid gap-3 px-4 py-3">
      <div className="h-6 w-40 animate-pulse rounded-full bg-accent" />
      <div className="h-3 w-24 animate-pulse rounded bg-accent" />
      {["skeleton-1", "skeleton-2", "skeleton-3"].map((key) => (
        <div key={key} className="flex items-center gap-3.5 py-2">
          <div className="size-14 shrink-0 animate-pulse rounded-lg bg-accent" />
          <div className="grid flex-1 gap-1.5">
            <div className="h-3.5 w-3/4 animate-pulse rounded bg-accent" />
            <div className="h-3 w-1/3 animate-pulse rounded bg-accent" />
          </div>
        </div>
      ))}
      <div className="flex justify-center pt-1 pb-1">
        <div className="h-10 w-36 animate-pulse rounded-full bg-accent" />
      </div>
    </div>
  );
}
