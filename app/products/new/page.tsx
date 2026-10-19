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
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="reveal">
        <p className="eyebrow">Catalog / New</p>
        <h1 className="page-title mt-2">New product</h1>
        <p className="page-subtitle mt-2">Add a product to the catalog.</p>
      </div>

      <ProductForm categories={categories ?? []} />
    </div>
  );
}
