"use client";

import { ArrowRightIcon, Menu } from "lucide-react";
import { useState } from "react";

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { BrandMark } from "@/components/ui/brand-mark";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { shopConfig } from "@/lib/config";
import type { MenuItem } from "@/lib/menu/types";

import { MenuLink } from "./menu-link";

export function MobileMenu({ items }: { items: MenuItem[] }) {
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const defaultExpanded = items.filter((item) => item.items.length > 0).map((item) => item.id);

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger
        render={
          <Button
            variant="ghost"
            size="icon"
            type="button"
            className="-ml-2 flex size-11 cursor-pointer items-center justify-center rounded-full text-foreground transition-colors hover:bg-accent lg:hidden"
            aria-label="Menu"
          >
            <Menu className="size-5" />
          </Button>
        }
      />
      <SheetContent side="left" className="gap-0 bg-background">
        <div className="flex h-16 shrink-0 items-center gap-2.5 border-b border-border/70 px-5 pr-14">
          <BrandMark className="size-6" />
          <SheetTitle className="font-serif text-lg font-medium tracking-[0.14em] uppercase">
            {shopConfig.site.name}
          </SheetTitle>
        </div>
        <nav className="min-h-0 flex-1 overflow-y-auto px-5 py-4">
          <MobileMenuList defaultExpanded={defaultExpanded} items={items} onLinkClick={close} />
        </nav>
        <div className="border-t border-border/70 bg-card px-5 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
          <p className="text-xs font-medium tracking-[0.04em] text-foreground">
            Complimentary US shipping on orders $50+
          </p>
          <p className="mt-1 text-xs text-muted-foreground">
            Everyday demi-fine jewelry · Secure Shopify Checkout
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

function MobileMenuList({
  defaultExpanded,
  items,
  onLinkClick,
}: {
  defaultExpanded: string[];
  items: MenuItem[];
  onLinkClick: () => void;
}) {
  const hasAnyChildren = items.some((item) => item.items.length > 0);

  if (!hasAnyChildren) {
    return (
      <ul className="grid gap-1">
        {items.map((item) => (
          <li key={item.id} className="border-b border-border/50 last:border-b-0">
            <MenuLink
              url={item.url}
              onClick={onLinkClick}
              className="flex min-h-12 items-center font-serif text-xl text-foreground transition-colors hover:text-foreground"
            >
              {item.title}
            </MenuLink>
          </li>
        ))}
      </ul>
    );
  }

  return (
    <Accordion defaultValue={defaultExpanded} multiple className="w-full">
      {items.map((item) =>
        item.items.length > 0 ? (
          <AccordionItem key={item.id} value={item.id} className="border-border/60">
            <AccordionTrigger className="py-3.5 font-serif text-xl font-normal text-foreground hover:no-underline">
              {item.title}
            </AccordionTrigger>
            <AccordionContent className="pb-4">
              <NestedItems items={item.items} onLinkClick={onLinkClick} />
              {item.url ? (
                <MenuLink
                  url={item.url}
                  onClick={onLinkClick}
                  className="mt-3 inline-flex min-h-10 items-center gap-1.5 pl-3 text-xs font-medium tracking-[0.08em] uppercase text-foreground transition-opacity hover:opacity-75"
                >
                  <span>{`View all ${item.title}`}</span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </MenuLink>
              ) : null}
            </AccordionContent>
          </AccordionItem>
        ) : (
          <div key={item.id} className="border-b border-border/60 last:border-b-0">
            <MenuLink
              url={item.url}
              onClick={onLinkClick}
              className="flex min-h-12 items-center font-serif text-xl text-foreground transition-colors hover:text-foreground"
            >
              {item.title}
            </MenuLink>
          </div>
        ),
      )}
    </Accordion>
  );
}

function NestedItems({ items, onLinkClick }: { items: MenuItem[]; onLinkClick: () => void }) {
  return (
    <ul className="grid gap-1 pl-3">
      {items.map((item) => (
        <li key={item.id} className="grid gap-1">
          <MenuLink
            url={item.url}
            onClick={onLinkClick}
            className="flex min-h-10 items-center text-sm font-medium text-foreground/85 transition-colors hover:text-foreground"
          >
            {item.title}
          </MenuLink>
          {item.items.length > 0 && (
            <ul className="grid gap-1 pl-3">
              {item.items.map((leaf) => (
                <li key={leaf.id}>
                  <MenuLink
                    url={leaf.url}
                    onClick={onLinkClick}
                    className="flex min-h-9 items-center text-sm text-muted-foreground transition-colors hover:text-foreground"
                  >
                    {leaf.title}
                  </MenuLink>
                </li>
              ))}
            </ul>
          )}
        </li>
      ))}
    </ul>
  );
}
