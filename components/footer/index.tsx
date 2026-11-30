import { cn } from "cn";

import { MenuLink } from "@/components/nav/menu-link";
import { BrandMark } from "@/components/ui/brand-mark";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { getFeaturedCollections } from "@/lib/collections";
import { getCollectionsListing } from "@/lib/collections/server";
import { shopConfig } from "@/lib/config";
import type { MenuItem } from "@/lib/menu/types";
import { getShopPolicies } from "@/lib/policies/server";

import { SocialLinks } from "./social-links";
import type { SocialLink } from "./social-links";

export async function Footer() {
  const socialLinks: SocialLink[] = [];
  const items: MenuItem[] = [];
  const [policies, collections] = await Promise.all([
    getShopPolicies({}).catch(() => []),
    getCollectionsListing({ limit: 20 }).catch(() => []),
  ]);
  const shopCategories = getFeaturedCollections(collections).slice(0, 5);

  return (
    <footer className="mt-20 bg-primary text-primary-foreground">
      {/* pb-22 clears the fixed agent ActionBar pill when it renders */}
      <div className={cn("pt-14 pb-10", shopConfig.agent.isEnabled && "pb-22")}>
        <Container>
          <div className="grid gap-10">
            {items.length > 0 && <FooterMenu items={items} />}

            <div className="grid gap-10 md:grid-cols-12">
              <div className="grid content-start gap-4 md:col-span-5">
                <Link href="/" className="inline-flex w-fit items-center gap-2.5">
                  <BrandMark className="size-8 ring-1 ring-brand-champagne/25" />
                  <span className="font-serif text-2xl font-medium tracking-[0.14em] uppercase text-brand-champagne">
                    {shopConfig.site.name}
                  </span>
                </Link>
                <p className="max-w-sm text-sm leading-relaxed text-primary-foreground/75">
                  Everyday demi-fine jewelry designed for effortless layering and lasting shine.
                  Complimentary US standard shipping on orders $50+.
                </p>
                {socialLinks.length > 0 && <SocialLinks links={socialLinks} />}
              </div>

              <div className="grid grid-cols-2 gap-8 md:col-span-7 md:grid-cols-3">
                <div className="grid content-start gap-3">
                  <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-brand-champagne">
                    Shop
                  </h2>
                  <ul className="grid gap-2">
                    <li>
                      <Link
                        href="/collections/all"
                        className="text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                      >
                        All Jewelry
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections"
                        className="text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                      >
                        Collections
                      </Link>
                    </li>
                    {shopCategories.map((collection) => (
                      <li key={collection.handle}>
                        <Link
                          href={`/collections/${collection.handle}`}
                          className="text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                        >
                          {collection.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid content-start gap-3">
                  <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-brand-champagne">
                    Customer Care
                  </h2>
                  <ul className="grid gap-2">
                    <li>
                      <Link
                        href="/support"
                        className="text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                      >
                        Order help &amp; returns
                      </Link>
                    </li>
                    <li>
                      <a
                        href={shopConfig.support.customerAccountUrl}
                        className="cursor-pointer text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                      >
                        My orders
                      </a>
                    </li>
                    <li>
                      <Link
                        href="/search"
                        className="text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                      >
                        Search catalog
                      </Link>
                    </li>
                  </ul>
                </div>

                {policies.length > 0 ? (
                  <div className="col-span-2 grid content-start gap-3 md:col-span-1">
                    <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-brand-champagne">
                      Policies
                    </h2>
                    <ul className="grid gap-2">
                      {policies.map((policy) => (
                        <li key={policy.handle}>
                          <Link
                            href={`/policies/${policy.handle}`}
                            className="text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
                          >
                            {policy.title}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-brand-champagne/15 pt-6 text-xs text-primary-foreground/65 sm:flex-row">
              <p>{`© ${shopConfig.site.name}. All rights reserved.`}</p>
              <p>Secure checkout powered by Shopify · US Standard Shipping ($50+ free)</p>
            </div>
          </div>
        </Container>
      </div>
    </footer>
  );
}

function FooterMenu({ items }: { items: MenuItem[] }) {
  const columns = items.slice(0, 5);

  return (
    <div className="grid grid-cols-2 gap-10 sm:grid-cols-3 md:grid-cols-5">
      {columns.map((column) => (
        <div key={column.id} className="grid content-start gap-3">
          {column.url ? (
            <MenuLink
              url={column.url}
              className="block text-sm font-semibold text-brand-champagne transition-opacity hover:opacity-80"
            >
              {column.title}
            </MenuLink>
          ) : (
            <h3 className="text-sm font-semibold text-brand-champagne">{column.title}</h3>
          )}
          {column.items.length > 0 && (
            <ul className="grid gap-2">
              {column.items.map((leaf) => (
                <li key={leaf.id}>
                  <MenuLink
                    url={leaf.url}
                    className="block text-sm text-primary-foreground/80 transition-colors hover:text-brand-champagne"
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
  );
}
