import type { CatalogItem } from "@/components/product-card";
import type { ProductImage } from "@/types/supabase";

import NextLink from "next/link";

import { ProductCatalog } from "@/components/product-catalog";
import { getSignedImageUrls } from "@/lib/images";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Products" };

export default async function ProductsPage() {
  await requireProfile();

  const supabase = await createClient();

  const [productsRes, imagesRes, categoriesRes] = await Promise.all([
    supabase.from("products").select("*").order("created_at", {
      ascending: false,
    }),
    supabase.from("product_images").select("*"),
    supabase.from("categories").select("*").order("name"),
  ]);

  const products = productsRes.data ?? [];
  const images = imagesRes.data ?? [];
  const categories = categoriesRes.data ?? [];

  const primaryByProduct = new Map<string, ProductImage>();

  for (const product of products) {
    const productImages = images
      .filter((image) => image.product_id === product.id)
      .sort((a, b) => a.display_order - b.display_order);

    const primary =
      productImages.find((image) => image.is_primary) ?? productImages[0];

    if (primary) primaryByProduct.set(product.id, primary);
  }

  const urls = await getSignedImageUrls(
    [...primaryByProduct.values()].map((image) => image.storage_path),
  );

  const categoryNameById = new Map(
    categories.map((category) => [category.id, category.name]),
  );

  const items: CatalogItem[] = products.map((product) => {
    const primary = primaryByProduct.get(product.id);

    return {
      product,
      imageUrl: primary ? (urls[primary.storage_path] ?? null) : null,
      categoryName: product.category_id
        ? (categoryNameById.get(product.category_id) ?? null)
        : null,
    };
  });

  return (
    <div className="flex flex-col gap-6 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">Products</h1>
          <p className="text-muted">{items.length} in catalog</p>
        </div>
        <NextLink
          className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
          href="/products/new"
        >
          New product
        </NextLink>
      </div>

      <ProductCatalog categories={categories} items={items} />
    </div>
  );
}
