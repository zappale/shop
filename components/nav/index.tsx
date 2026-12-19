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
    {
      id: "nav-studio",
      items: [
        {
          id: "nav-studio-hand",
          items: [],
          title: "Hand Studio · Bracelets & Rings",
          url: "/studio/hand",
        },
        {
          id: "nav-studio-neck-ear",
          items: [],
          title: "Neck & Ear Studio · Necklaces & Earrings",
          url: "/studio/neck-ear",
        },
      ],
      title: "Try-On Studio",
      url: "/studio",
    },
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
      <div className="border-b border-border bg-primary text-primary-foreground">
        <Container>
          <div className="flex min-h-8 items-center justify-center gap-2.5 py-1.5 text-center text-[11px] tracking-[0.1em] uppercase">
            <span>Complimentary US standard shipping on orders $50+</span>
            <span aria-hidden="true" className="hidden opacity-45 sm:inline">
              ·
            </span>
            <Link
              href="/studio"
              className="hidden underline underline-offset-4 opacity-90 transition-opacity hover:opacity-100 sm:inline"
            >
              Live Virtual Try-On Studio
            </Link>
          </div>
        </Container>
      </div>
      <nav
        className="sticky top-0 z-30 w-full border-b border-border bg-background/95 pt-[env(safe-area-inset-top,0px)] backdrop-blur-md transition-shadow duration-250"
        id="nav-outer"
      >
        <Container className="grid h-16 max-sm:px-3 grid-cols-[auto_minmax(0,1fr)_auto] lg:h-[72px] items-center gap-2 lg:flex lg:gap-7">
          <div className="flex items-center lg:hidden">
            <MobileMenu
              items={[
                ...items,
                { id: "nav-wishlist", items: [], title: "Wishlist", url: "/wishlist" },
              ]}
            />
          </div>

          <Link
            className="flex shrink-0 items-center justify-center gap-2.5 lg:justify-start"
            href="/"
          >
            <BrandMark className="hidden size-6 sm:block" />
            <span className="font-serif text-[clamp(1.35rem,5vw,1.9rem)] font-medium tracking-[0.19em] uppercase text-foreground">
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
