import { cn } from "cn";
import { ArrowRightIcon, ChevronDown } from "lucide-react";

import { Container } from "@/components/ui/container";
import type { MenuItem } from "@/lib/menu/types";

import { MenuLink } from "./menu-link";

const MAX_COLUMNS = 5;

export function QuickLinks({ items }: { items: MenuItem[] }) {
  return (
    <ul className="hidden lg:flex items-center gap-3 lg:gap-6 whitespace-nowrap">
      {items.map((item) => (
        <NavItem key={item.id} item={item} />
      ))}
    </ul>
  );
}

const TRIGGER_CLASS =
  "relative flex items-center gap-1 text-sm font-medium text-foreground/85 transition-colors hover:text-foreground after:absolute after:inset-x-0 after:-bottom-1 after:h-px after:scale-x-0 after:bg-primary after:transition-transform after:duration-200 hover:after:scale-x-100";

function NavItem({ item }: { item: MenuItem }) {
  if (item.items.length === 0) {
    return (
      <li className="flex h-16 items-center">
        <MenuLink url={item.url} className={TRIGGER_CLASS}>
          {item.title}
        </MenuLink>
      </li>
    );
  }

  const columns = item.items.slice(0, MAX_COLUMNS);
  const hasGrandchildren = item.items.some((child) => child.items.length > 0);

  return (
    <li className="group flex h-16 items-center">
      <MenuLink url={item.url} className={TRIGGER_CLASS}>
        {item.title}
        <ChevronDown
          className="size-3.5 transition-transform duration-200 group-hover:rotate-180"
          aria-hidden="true"
        />
      </MenuLink>
      <div
        className={cn(
          "absolute inset-x-0 top-full z-40",
          "invisible opacity-0",
          "group-hover:visible group-hover:opacity-100",
          // :focus-visible (not :focus-within) so post-click mouse focus doesn't pin the menu open.
          "group-has-[:focus-visible]:visible group-has-[:focus-visible]:opacity-100",
          "transition-all duration-150",
          "border-b border-border/80 bg-popover/98 shadow-lg backdrop-blur-md",
        )}
      >
        <Container>
          {hasGrandchildren ? (
            <div className="grid grid-cols-5 gap-6 py-6">
              {columns.map((column) => (
                <div key={column.id}>
                  {column.url ? (
                    <MenuLink
                      url={column.url}
                      className="mb-3 block text-sm font-semibold text-foreground transition-colors hover:text-foreground"
                    >
                      {column.title}
                    </MenuLink>
                  ) : (
                    <h3 className="mb-3 text-sm font-semibold text-foreground">{column.title}</h3>
                  )}
                  {column.items.length > 0 && (
                    <ul className="grid gap-2">
                      {column.items.map((leaf) => (
                        <li key={leaf.id}>
                          <MenuLink
                            url={leaf.url}
                            className="block text-sm text-muted-foreground transition-colors hover:text-foreground"
                          >
                            {leaf.title}
                          </MenuLink>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-4 py-5">
              <ul className="flex flex-wrap items-center gap-x-8 gap-y-2">
                {item.items.map((child) => (
                  <li key={child.id}>
                    <MenuLink
                      url={child.url}
                      className="font-serif text-lg text-foreground transition-colors hover:text-foreground"
                    >
                      {child.title}
                    </MenuLink>
                  </li>
                ))}
              </ul>
              {item.url ? (
                <MenuLink
                  url={item.url}
                  className="inline-flex items-center gap-1.5 text-xs font-medium tracking-[0.08em] uppercase text-foreground transition-opacity hover:opacity-75"
                >
                  <span>
                    {item.id === "nav-studio" ? "Open Styling Studio" : "View all collections"}
                  </span>
                  <ArrowRightIcon className="size-3.5" aria-hidden="true" />
                </MenuLink>
              ) : null}
            </div>
          )}
        </Container>
      </div>
    </li>
  );
}
