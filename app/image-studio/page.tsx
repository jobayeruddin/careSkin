import { ImageStudio, type StudioProduct } from "@/components/image-studio";
import { getSignedImageUrls } from "@/lib/images";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Image Studio" };

export default async function ImageStudioPage() {
  await requireProfile();

  const supabase = await createClient();

  const [productsRes, imagesRes] = await Promise.all([
    supabase
      .from("products")
      .select("id, name, brand, recommended_price, status")
      .eq("status", "active")
      .order("name"),
    supabase.from("product_images").select("*"),
  ]);

  const products = productsRes.data ?? [];
  const images = imagesRes.data ?? [];

  const primaryByProduct = new Map<string, string>();

  for (const product of products) {
    const productImages = images
      .filter((image) => image.product_id === product.id)
      .sort((a, b) => a.display_order - b.display_order);

    const primary =
      productImages.find((image) => image.is_primary) ?? productImages[0];

    if (primary) primaryByProduct.set(product.id, primary.storage_path);
  }

  const urls = await getSignedImageUrls([...primaryByProduct.values()]);

  const items: StudioProduct[] = products
    .map((product) => {
      const path = primaryByProduct.get(product.id);

      return {
        id: product.id,
        name: product.name,
        brand: product.brand,
        recommendedPrice: product.recommended_price,
        imageUrl: path ? (urls[path] ?? null) : null,
      };
    })
    .filter((product) => product.imageUrl !== null);

  return <ImageStudio products={items} />;
}
