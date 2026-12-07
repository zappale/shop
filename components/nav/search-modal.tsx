"use client";

import { getSearchResultUrl } from "@shopify/hydrogen";
import { BookOpen, Folder, Search, Sparkles, Tag } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useEffectEvent, useState } from "react";

import { GlassSearch } from "@/components/liquid-glass/glass-search";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Image } from "@/components/ui/image";
import { formatPrice } from "@/lib/money";
import { useRecentlyViewedProducts } from "@/lib/product/client";
import { SEARCH_TERM_MAX_LENGTH } from "@/lib/search";
import { usePredictiveSearch } from "@/lib/search/client";

export function SearchModal() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [term, setTerm] = useState("");
  const prediction = usePredictiveSearch();
  const { search, clear } = prediction;
  const items = prediction.term === term.trim() ? prediction.results : null;
  const recent = useRecentlyViewedProducts(open);
  const all = (q: string) => getSearchResultUrl({ baseUrl: "/search", term: q.trim() });
  const navigate = (url: string) => {
    changeOpen(false);
    router.push(url);
  };
  function changeOpen(next: boolean) {
    setOpen(next);
    if (!next) {
      setTerm("");
      clear();
    }
  }
  const toggleOpen = useEffectEvent(() => changeOpen(!open));
  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (e.key === "k" && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        toggleOpen();
      }
    }
    document.addEventListener("keydown", shortcut);
    return () => document.removeEventListener("keydown", shortcut);
  }, []);
  return (
    <Dialog open={open} onOpenChange={changeOpen}>
      <DialogTrigger
        render={
          <Button size="icon" variant="ghost" className="header-action" aria-label="Search" />
        }
      >
        <Search />
      </DialogTrigger>
      <DialogContent className="w-[min(32rem,calc(100vw-2rem))]" aria-describedby={undefined}>
        <DialogTitle>Search</DialogTitle>
        <div
          onKeyDownCapture={(event) => {
            if (
              event.key === "Enter" &&
              term.trim() &&
              event.target instanceof HTMLInputElement &&
              !event.target.getAttribute("aria-activedescendant")
            ) {
              event.preventDefault();
              event.stopPropagation();
              navigate(all(term));
            }
          }}
        >
          <GlassSearch
            arrive
            label="Search jewelry and journal"
            placeholder="Search jewelry"
            empty={prediction.loading ? "Searching…" : "No results"}
            limit={4}
            material="tinted"
            className="w-full bg-card text-foreground [&_input]:text-base"
            onAction={(item) => navigate(item.value)}
            onQueryChange={(query) => {
              const q = query.slice(0, SEARCH_TERM_MAX_LENGTH);
              setTerm(q);
              void search(q);
            }}
            layers={[
              {
                value: "products",
                label: "Products",
                icon: <Tag />,
                items: (items?.products ?? (term ? [] : recent)).map((item) => ({
                  value: `/products/${item.handle}`,
                  description: formatPrice(item.price),
                  icon: item.featuredImage ? (
                    <Image
                      alt=""
                      width={32}
                      height={32}
                      className="size-8 rounded object-cover"
                      src={item.featuredImage.url}
                    />
                  ) : undefined,
                  label: item.title,
                })),
              },
              {
                value: "collections",
                label: "Collections",
                icon: <Folder />,
                items: items?.collections.map((item) => ({
                  value: `/collections/${item.handle}`,
                  label: item.title,
                })),
              },
              {
                value: "articles",
                label: "Articles",
                icon: <BookOpen />,
                items: items?.articles.map((item) => ({
                  value: `/blogs/${item.blog.handle}/${item.handle}`,
                  label: item.title,
                })),
              },
              {
                value: "suggestions",
                label: "Suggestions",
                icon: <Sparkles />,
                items: (
                  items?.queries.map((item) => item.text) ??
                  (term ? [] : ["Gold necklace", "Ring", "Bracelet", "Earrings"])
                ).map((q) => ({ value: all(q), label: q })),
              },
            ]}
          />
        </div>
        <span role="status" className="sr-only">
          {items ? `${prediction.total} results` : ""}
        </span>
        {term.trim() && (
          <Button variant="outline" onClick={() => navigate(all(term))}>
            See all results
          </Button>
        )}
      </DialogContent>
    </Dialog>
  );
}
