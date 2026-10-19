import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { CategoriesManager } from "@/components/categories-manager";

export default async function CategoriesPage() {
  await requireProfile();

  const supabase = await createClient();

  const { data: categories } = await supabase
    .from("categories")
    .select("*")
    .order("name", { ascending: true });

  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="reveal">
        <p className="eyebrow">Settings / Catalog</p>
        <h1 className="page-title mt-2">Categories</h1>
        <p className="page-subtitle mt-2">
          Organize the catalog. Renaming a category updates every product that
          uses it; deleting one leaves its products uncategorized.
        </p>
      </div>

      <CategoriesManager categories={categories ?? []} />
    </div>
  );
}
