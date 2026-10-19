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
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="reveal flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="eyebrow">Catalog / Products</p>
          <h1 className="page-title mt-2">Products</h1>
          <p className="page-subtitle mt-2">
            {items.length} product{items.length === 1 ? "" : "s"} in the
            workspace catalog.
          </p>
        </div>
        <NextLink className="btn-primary" href="/products/new">
          New product
        </NextLink>
      </div>

      <ProductCatalog categories={categories} items={items} />
    </div>
  );
}
