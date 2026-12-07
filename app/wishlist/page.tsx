import { Container } from "@/components/ui/container";
import { Page } from "@/components/ui/page";
import { WishlistList } from "@/components/wishlist/list";

export const metadata = { title: "Wishlist", robots: { index: false } };
export default function WishlistPage() {
  return (
    <Page>
      <Container>
        <WishlistList />
      </Container>
    </Page>
  );
}
