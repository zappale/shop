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
    <footer className="mt-20 border-t border-border bg-card text-foreground">
      {/* pb-22 clears the fixed agent ActionBar pill when it renders */}
      <div className={cn("pt-14 pb-10", shopConfig.agent.isEnabled && "pb-22")}>
        <Container>
          <div className="grid gap-10">
            {items.length > 0 && <FooterMenu items={items} />}

            <div className="grid gap-10 md:grid-cols-12">
              <div className="grid content-start gap-4 md:col-span-4">
                <Link href="/" className="inline-flex w-fit items-center gap-2.5">
                  <BrandMark className="size-8 ring-1 ring-border" />
                  <span className="font-serif text-2xl font-medium tracking-[0.14em] uppercase text-foreground">
                    {shopConfig.site.name}
                  </span>
                </Link>
                <p className="max-w-sm text-sm leading-relaxed text-muted-foreground">
                  Everyday demi-fine jewelry designed for effortless layering and lasting shine.
                  Complimentary US standard shipping on orders $50+.
                </p>
                {socialLinks.length > 0 && <SocialLinks links={socialLinks} />}
              </div>

              <div className="grid grid-cols-2 gap-8 md:col-span-8 md:grid-cols-4">
                <div className="grid content-start gap-3">
                  <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-foreground">
                    Shop
                  </h2>
                  <ul className="grid gap-2">
                    <li>
                      <Link
                        href="/collections/all"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        All Jewelry
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/collections"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Collections
                      </Link>
                    </li>
                    {shopCategories.map((collection) => (
                      <li key={collection.handle}>
                        <Link
                          href={`/collections/${collection.handle}`}
                          className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                        >
                          {collection.title}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="grid content-start gap-3">
                  <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-foreground">
                    Try-On Studio
                  </h2>
                  <ul className="grid gap-2">
                    <li>
                      <Link
                        href="/studio/hand"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Hand Studio
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/studio/neck-ear"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Neck &amp; Ear Studio
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/blogs/news"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Read the journal
                      </Link>
                    </li>
                    <li>
                      <Link
                        href="/pages/about"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        About Zappale
                      </Link>
                    </li>
                  </ul>
                </div>

                <div className="grid content-start gap-3">
                  <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-foreground">
                    Customer Care
                  </h2>
                  <ul className="grid gap-2">
                    <li>
                      <Link
                        href="/pages/contact"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Contact
                      </Link>
                    </li>
                    <li>
                      <a
                        href={`mailto:${shopConfig.support.email}`}
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        {shopConfig.support.email}
                      </a>
                    </li>
                    <li>
                      <Link
                        href="/support"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Order help &amp; returns
                      </Link>
                    </li>
                    <li>
                      <a
                        href={shopConfig.support.customerAccountUrl}
                        className="cursor-pointer text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        My orders
                      </a>
                    </li>
                    <li>
                      <Link
                        href="/search"
                        className="text-sm text-foreground/80 transition-colors hover:text-foreground"
                      >
                        Search catalog
                      </Link>
                    </li>
                  </ul>
                </div>

                {policies.length > 0 ? (
                  <div className="grid content-start gap-3">
                    <h2 className="text-xs font-medium tracking-[0.14em] uppercase text-foreground">
                      Policies
                    </h2>
                    <ul className="grid gap-2">
                      {policies.map((policy) => (
                        <li key={policy.handle}>
                          <Link
                            href={`/policies/${policy.handle}`}
                            className="text-sm text-foreground/80 transition-colors hover:text-foreground"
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

            <div className="flex flex-col items-center justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row">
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
              className="block text-sm font-semibold text-foreground transition-opacity hover:opacity-80"
            >
              {column.title}
            </MenuLink>
          ) : (
            <h3 className="text-sm font-semibold text-foreground">{column.title}</h3>
          )}
          {column.items.length > 0 && (
            <ul className="grid gap-2">
              {column.items.map((leaf) => (
                <li key={leaf.id}>
                  <MenuLink
                    url={leaf.url}
                    className="block text-sm text-foreground/80 transition-colors hover:text-foreground"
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
