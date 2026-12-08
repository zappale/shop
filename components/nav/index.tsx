import { PredictiveSearchProvider } from "@shopify/hydrogen/react";
import { Suspense } from "react";

import { BrandMark } from "@/components/ui/brand-mark";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { WishlistLink } from "@/components/wishlist/heart";
import { getFeaturedCollections } from "@/lib/collections";
import { getCollectionsListing } from "@/lib/collections/server";
import { shopConfig } from "@/lib/config";
import type { MenuItem } from "@/lib/menu/types";

import { NavAccount, NavAccountFallback } from "./account";
import { CartIcon, CartIconFallback } from "./cart";
import { MobileMenu } from "./mobile-menu";
import { QuickLinks } from "./quick-links";
import { SearchModal } from "./search-modal";

export async function Nav() {
  const collections = await getCollectionsListing({ limit: 20 }).catch(() => []);
  const categoryItems: MenuItem[] = getFeaturedCollections(collections)
    .slice(0, 6)
    .map((collection) => ({
      id: `nav-collection-${collection.handle}`,
      items: [],
      title: collection.title,
      url: `/collections/${collection.handle}`,
    }));

  const items: MenuItem[] = [
    { id: "default-nav-shop", items: [], title: "Shop All", url: "/collections/all" },
    {
      id: "nav-collections",
      items: categoryItems,
      title: "Collections",
      url: "/collections",
    },
    { id: "nav-journal", items: [], title: "Journal", url: "/blogs/news" },
    { id: "nav-contact", items: [], title: "Contact", url: "/pages/contact" },
    { id: "nav-support", items: [], title: "Order Help", url: "/support" },
    { id: "nav-orders", items: [], title: "My Orders", url: shopConfig.support.customerAccountUrl },
  ];

  return (
    <>
      <div className="border-b border-primary/30 bg-background text-foreground">
        <Container>
          <div className="flex min-h-8 items-center justify-center gap-2 py-1.5 text-center text-xs tracking-[0.04em]">
            <span>Complimentary US standard shipping on orders $50+</span>
            <span aria-hidden="true" className="hidden opacity-45 sm:inline">
              ·
            </span>
            <span className="hidden opacity-90 sm:inline">Secure Shopify Checkout</span>
          </div>
        </Container>
      </div>
      <nav
        className="sticky top-0 z-30 w-full border-b border-border/70 bg-background/92 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md transition-shadow duration-250"
        id="nav-outer"
      >
        <Container className="grid h-14 max-sm:px-3 grid-cols-[auto_minmax(0,1fr)_auto] lg:h-16 items-center gap-2 lg:flex lg:gap-6">
          <div className="flex items-center lg:hidden">
            <MobileMenu
              items={[
                ...items,
                { id: "nav-wishlist", items: [], title: "Wishlist", url: "/wishlist" },
              ]}
            />
          </div>

          <Link className="flex shrink-0 items-center justify-start gap-2.5" href="/">
            <BrandMark className="hidden size-7 sm:block" />
            <span className="font-serif text-[clamp(1.15rem,5vw,1.65rem)] font-medium tracking-[0.08em] uppercase text-foreground">
              {shopConfig.site.name}
            </span>
          </Link>

          <QuickLinks items={items} />

          <div className="flex items-center justify-end gap-1 sm:gap-2 lg:ml-auto">
            {shopConfig.search.isEnabled && (
              <PredictiveSearchProvider
                debounceInMs={300}
                limit={4}
                types={["PRODUCT", "COLLECTION", "ARTICLE", "QUERY"]}
              >
                <SearchModal />
              </PredictiveSearchProvider>
            )}
            <WishlistLink />
            {shopConfig.auth.isEnabled && (
              <Suspense fallback={<NavAccountFallback />}>
                <NavAccount />
              </Suspense>
            )}
            <Suspense fallback={<CartIconFallback />}>
              <CartIcon />
            </Suspense>
          </div>
        </Container>
      </nav>
    </>
  );
}
