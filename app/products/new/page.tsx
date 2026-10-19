import { ProductForm } from "@/components/product-form";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "New product" };

export default async function NewProductPage() {
  await requireProfile();

  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("name");

  return (
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold">New product</h1>
        <p className="text-muted">Add a product to the catalog.</p>
      </div>

      <ProductForm categories={categories ?? []} />
    </div>
  );
}
