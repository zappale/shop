import { ProductCard } from "@/components/product-card/product-card";
import { getProductRecommendations } from "@/lib/product/server";

export async function ComplementaryProducts({
  handle,
  limit,
  title,
}: {
  handle: string;
  limit: number;
  title: string;
}) {
  const complementary = await getProductRecommendations({ handle, intent: "COMPLEMENTARY" });
  if (complementary.length === 0) return null;
  return (
    <section data-slot="complementary-products" className="grid min-w-0 gap-4">
      <h2 className="font-serif text-2xl">{title}</h2>
      <ul className="grid snap-x snap-proximity auto-cols-[minmax(9rem,44%)] grid-flow-col gap-3 overflow-x-auto pb-2">
        {complementary.slice(0, limit).map((product) => (
          <li key={product.id} className="min-w-0 snap-start">
            <ProductCard product={product} outOfStockText="Sold out" />
          </li>
        ))}
      </ul>
    </section>
  );
}
