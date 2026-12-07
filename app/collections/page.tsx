import { ChevronRightIcon } from "lucide-react";
import type { Metadata } from "next";

import { CollectionCard } from "@/components/collections/collection-card";
import { Container } from "@/components/ui/container";
import { Link } from "@/components/ui/link";
import { Page } from "@/components/ui/page";
import { Sections } from "@/components/ui/sections";
import { getFeaturedCollections } from "@/lib/collections";
import { getCollectionsListing } from "@/lib/collections/server";
import { buildAlternates, buildOpenGraph } from "@/lib/seo";

export async function generateMetadata(): Promise<Metadata> {
  const title = "Collections";
  const description =
    "Explore Zappale jewelry collections including necklaces, bracelets, earrings, rings, and anklets.";
  return {
    alternates: buildAlternates({
      pathname: "/collections",
    }),
    description,
    openGraph: buildOpenGraph({
      description,
      title,
      type: "website",
      url: "/collections",
    }),
    title,
    twitter: {
      card: "summary_large_image",
      description,
      images: ["/og-default.png"],
      title,
    },
  };
}

export default async function CollectionsPage() {
  const allCollections = await getCollectionsListing({});
  const featured = getFeaturedCollections(allCollections);
  const collections = featured.length > 0 ? featured : allCollections;
  const viewCollectionLabel = "View this collection";

  return (
    <Page className="pt-5 md:pt-10">
      <Container>
        <Sections className="gap-8">
          <header className="grid gap-2">
            <nav
              aria-label="Breadcrumb"
              className="flex items-center gap-1.5 text-xs text-muted-foreground"
            >
              <Link href="/" className="transition-colors hover:text-foreground">
                Home
              </Link>
              <ChevronRightIcon className="size-3.5 opacity-60" aria-hidden="true" />
              <span aria-current="page" className="font-medium text-foreground">
                Collections
              </span>
            </nav>
            <h1 className="font-serif text-3xl font-normal text-foreground sm:text-4xl md:text-5xl">
              Collections
            </h1>
            <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              Browse curated jewelry edits designed to layer effortlessly across every occasion.
            </p>
          </header>

          {collections.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-3.5 gap-y-6 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4">
              {collections.map((collection) => (
                <CollectionCard
                  key={collection.handle}
                  collection={collection}
                  viewCollectionLabel={viewCollectionLabel}
                />
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground">No collections found.</p>
          )}
        </Sections>
      </Container>
    </Page>
  );
}
