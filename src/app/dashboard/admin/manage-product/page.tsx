import ProductTable from "@/components/dashboard/ProductTable";
import { getAdminProducts } from "@/lib/api/product";
import { unstable_noStore as noStore } from "next/cache";

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Promise<{ notice?: string }>;
}) {
  noStore();
  const { notice } = await searchParams;
  // includeArchived: archived (isAvailable=false) products-o list-e thakbe,
  // jate Archived badge + Restore button dekhano jay.
  const products = await getAdminProducts().catch(() => []);

  return (
    <main className="min-h-screen bg-gray-50/50 py-8">
      <ProductTable initialProducts={products ?? []} notice={notice} />
    </main>
  );
}
