import { createClient } from "@/lib/supabase/server";

export const IMAGE_BUCKET =
  process.env.NEXT_PUBLIC_PRODUCT_IMAGE_BUCKET ?? "product-images";

const SIGNED_URL_TTL_SECONDS = 60 * 60;

export async function getSignedImageUrls(
  storagePaths: string[],
): Promise<Record<string, string>> {
  const unique = [...new Set(storagePaths)].filter(Boolean);

  if (unique.length === 0) return {};

  const supabase = await createClient();

  const { data, error } = await supabase.storage
    .from(IMAGE_BUCKET)
    .createSignedUrls(unique, SIGNED_URL_TTL_SECONDS);

  if (error || !data) return {};

  const map: Record<string, string> = {};

  for (const item of data) {
    if (item.signedUrl && item.path) {
      map[item.path] = item.signedUrl;
    }
  }

  return map;
}
