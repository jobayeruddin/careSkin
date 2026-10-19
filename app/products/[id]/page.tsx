import { notFound } from "next/navigation";

import { ProductDetail } from "@/components/product-detail";
import { getSignedImageUrls } from "@/lib/images";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Product" };

interface ProductPageProps {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ notice?: string }>;
}

export default async function ProductPage({
  params,
  searchParams,
}: ProductPageProps) {
  const { id } = await params;
  const { notice } = await searchParams;

  await requireProfile();

  const supabase = await createClient();

  const [{ data: product }, { data: images }] = await Promise.all([
    supabase.from("products").select("*").eq("id", id).maybeSingle(),
    supabase
      .from("product_images")
      .select("*")
      .eq("product_id", id)
      .order("display_order", { ascending: true }),
  ]);

  if (!product) notFound();

  const category = product.category_id
    ? (
        await supabase
          .from("categories")
          .select("*")
          .eq("id", product.category_id)
          .maybeSingle()
      ).data
    : null;

  const sortedImages = images ?? [];

  const urls = await getSignedImageUrls(
    sortedImages.map((image) => image.storage_path),
  );

  return (
    <ProductDetail
      category={category}
      images={sortedImages.map((image) => ({
        image,
        url: urls[image.storage_path] ?? null,
      }))}
      notice={notice ?? null}
      product={product}
    />
  );
}
