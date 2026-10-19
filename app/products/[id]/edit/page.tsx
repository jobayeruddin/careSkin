import { notFound } from "next/navigation";

import { ProductForm } from "@/components/product-form";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Edit product" };

interface EditProductPageProps {
  params: Promise<{ id: string }>;
}

export default async function EditProductPage({
  params,
}: EditProductPageProps) {
  const { id } = await params;

  await requireProfile();

  const supabase = await createClient();

  const [{ data: product }, { data: categories }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase.from("categories").select("*").order("name"),
  ]);

  if (!product) notFound();

  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="reveal">
        <p className="eyebrow">Catalog / Edit</p>
        <h1 className="page-title mt-2">Edit product</h1>
        <p className="page-subtitle mt-2">{product.name}</p>
      </div>

      <ProductForm categories={categories ?? []} product={product} />
    </div>
  );
}
