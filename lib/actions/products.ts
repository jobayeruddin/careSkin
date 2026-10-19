"use server";

import type { ProductStatus } from "@/types/supabase";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { IMAGE_BUCKET } from "@/lib/images";
import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

type SupabaseServer = Awaited<ReturnType<typeof createClient>>;

export interface ProductFormState {
  message: string | null;
  success: string | null;
}

interface ProductValues {
  name: string;
  sku: string;
  brand: string | null;
  category_id: string | null;
  description: string | null;
  cost_price: number;
  min_price: number;
  max_price: number;
  recommended_price: number;
  promo_price: number | null;
  status: ProductStatus;
}

function readNumber(formData: FormData, key: string): number | null {
  const raw =
    typeof formData.get(key) === "string"
      ? String(formData.get(key)).trim()
      : "";

  if (!raw) return null;

  const value = Number(raw);

  return Number.isFinite(value) ? value : Number.NaN;
}

function parseProductForm(
  formData: FormData,
): { ok: true; values: ProductValues } | { ok: false; message: string } {
  const name = String(formData.get("name") ?? "").trim();
  const sku = String(formData.get("sku") ?? "").trim();

  if (!name) return { ok: false, message: "Product name is required." };
  if (!sku) return { ok: false, message: "SKU is required." };

  const cost = readNumber(formData, "cost_price");
  const min = readNumber(formData, "min_price");
  const max = readNumber(formData, "max_price");
  const recommended = readNumber(formData, "recommended_price");
  const promoRaw = String(formData.get("promo_price") ?? "").trim();

  if (cost === null) return { ok: false, message: "Buying cost is required." };
  if (min === null)
    return { ok: false, message: "Minimum selling price is required." };
  if (max === null)
    return { ok: false, message: "Maximum selling price is required." };
  if (recommended === null)
    return { ok: false, message: "Recommended selling price is required." };

  if ([cost, min, max, recommended].some((v) => Number.isNaN(v))) {
    return { ok: false, message: "Prices must be valid numbers." };
  }

  let promo: number | null = null;

  if (promoRaw) {
    promo = Number(promoRaw);
    if (!Number.isFinite(promo)) {
      return {
        ok: false,
        message: "Promotional price must be a valid number.",
      };
    }
  }

  if (max < min) {
    return {
      ok: false,
      message: "Maximum selling price cannot be lower than minimum.",
    };
  }

  const categoryRaw = String(formData.get("category_id") ?? "").trim();
  const brand = String(formData.get("brand") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();
  const status = formData.get("status") === "archived" ? "archived" : "active";

  return {
    ok: true,
    values: {
      name,
      sku,
      brand: brand || null,
      category_id: categoryRaw || null,
      description: description || null,
      cost_price: cost,
      min_price: min,
      max_price: max,
      recommended_price: recommended,
      promo_price: promo,
      status,
    },
  };
}

async function ensurePrimary(
  supabase: SupabaseServer,
  productId: string,
): Promise<void> {
  const { data: current } = await supabase
    .from("product_images")
    .select("id")
    .eq("product_id", productId)
    .eq("is_primary", true)
    .limit(1);

  if (current && current.length > 0) return;

  const { data: first } = await supabase
    .from("product_images")
    .select("id")
    .eq("product_id", productId)
    .order("display_order", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (first) {
    await supabase
      .from("product_images")
      .update({ is_primary: true })
      .eq("id", first.id);
  }
}

async function uploadProductImages(
  supabase: SupabaseServer,
  productId: string,
  files: File[],
  orderOffset: number,
): Promise<string[]> {
  if (files.length === 0) return [];

  const rows: {
    product_id: string;
    storage_path: string;
    is_primary: boolean;
    display_order: number;
  }[] = [];
  const failed: string[] = [];
  const uploadedNames: string[] = [];

  let offset = orderOffset;

  for (const file of files) {
    const ext =
      (file.name.split(".").pop() ?? "jpg")
        .toLowerCase()
        .replace(/[^a-z0-9]/g, "") || "jpg";
    const path = `${productId}/${crypto.randomUUID()}.${ext}`;

    const { error } = await supabase.storage
      .from(IMAGE_BUCKET)
      .upload(path, file, {
        contentType: file.type || "image/jpeg",
        upsert: false,
      });

    if (error) {
      failed.push(file.name);
      continue;
    }

    rows.push({
      product_id: productId,
      storage_path: path,
      is_primary: false,
      display_order: offset,
    });
    uploadedNames.push(file.name);

    offset += 1;
  }

  if (rows.length === 0) return failed;

  const { error: insertError } = await supabase
    .from("product_images")
    .insert(rows);

  if (insertError) {
    // storage objects already uploaded — clean them up to avoid orphans
    await supabase.storage
      .from(IMAGE_BUCKET)
      .remove(rows.map((row) => row.storage_path));

    return [...failed, ...uploadedNames];
  }

  await ensurePrimary(supabase, productId);

  return failed;
}

function collectFiles(formData: FormData): File[] {
  return formData
    .getAll("images")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);
}

export async function createProduct(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireProfile();

  const parsed = parseProductForm(formData);

  if (!parsed.ok) return { message: parsed.message, success: null };

  const supabase = await createClient();

  const { data: product, error } = await supabase
    .from("products")
    .insert(parsed.values)
    .select("id")
    .single();

  if (error || !product) {
    return {
      message: error?.message ?? "Could not create product.",
      success: null,
    };
  }

  const failed = await uploadProductImages(
    supabase,
    product.id,
    collectFiles(formData),
    0,
  );

  revalidatePath("/products");
  revalidatePath("/dashboard");

  if (failed.length > 0) {
    const notice = `Product created, but ${failed.length} image upload(s) failed (max 50MB, png/jpeg/webp/gif): ${failed.join(", ")}`;

    redirect(`/products/${product.id}?notice=${encodeURIComponent(notice)}`);
  }

  redirect(`/products/${product.id}`);
}

export async function updateProduct(
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireProfile();

  const productId = String(formData.get("product_id") ?? "");

  if (!productId) return { message: "Missing product id.", success: null };

  const parsed = parseProductForm(formData);

  if (!parsed.ok) return { message: parsed.message, success: null };

  const supabase = await createClient();

  const { error } = await supabase
    .from("products")
    .update(parsed.values)
    .eq("id", productId);

  if (error) return { message: error.message, success: null };

  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
  revalidatePath("/dashboard");

  return { message: null, success: "Product saved." };
}

export async function addProductImages(
  productId: string,
  _prevState: ProductFormState,
  formData: FormData,
): Promise<ProductFormState> {
  await requireProfile();

  const files = collectFiles(formData);

  if (files.length === 0) return { message: null, success: null };

  const supabase = await createClient();

  const { data: last } = await supabase
    .from("product_images")
    .select("display_order")
    .eq("product_id", productId)
    .order("display_order", { ascending: false })
    .limit(1)
    .maybeSingle();

  const failed = await uploadProductImages(
    supabase,
    productId,
    files,
    (last?.display_order ?? -1) + 1,
  );

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");

  if (failed.length > 0) {
    return {
      message: `Upload failed for: ${failed.join(", ")} (max 50MB, png/jpeg/webp/gif).`,
      success: null,
    };
  }

  return { message: null, success: "Images added." };
}

export async function setProductImagePrimary(
  formData: FormData,
): Promise<void> {
  await requireProfile();

  const productId = String(formData.get("product_id") ?? "");
  const imageId = String(formData.get("image_id") ?? "");

  if (!productId || !imageId) return;

  const supabase = await createClient();

  await supabase
    .from("product_images")
    .update({ is_primary: false })
    .eq("product_id", productId);

  await supabase
    .from("product_images")
    .update({ is_primary: true })
    .eq("id", imageId);

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
}

export async function deleteProductImage(formData: FormData): Promise<void> {
  await requireProfile();

  const productId = String(formData.get("product_id") ?? "");
  const imageId = String(formData.get("image_id") ?? "");

  if (!productId || !imageId) return;

  const supabase = await createClient();

  const { data: image } = await supabase
    .from("product_images")
    .select("storage_path, is_primary")
    .eq("id", imageId)
    .maybeSingle();

  if (!image) return;

  await supabase.from("product_images").delete().eq("id", imageId);
  await supabase.storage.from(IMAGE_BUCKET).remove([image.storage_path]);

  if (image.is_primary) {
    await ensurePrimary(supabase, productId);
  }

  revalidatePath(`/products/${productId}`);
  revalidatePath("/products");
}

export async function moveProductImage(formData: FormData): Promise<void> {
  await requireProfile();

  const productId = String(formData.get("product_id") ?? "");
  const imageId = String(formData.get("image_id") ?? "");
  const direction = formData.get("direction") === "up" ? -1 : 1;

  if (!productId || !imageId) return;

  const supabase = await createClient();

  const { data: images } = await supabase
    .from("product_images")
    .select("id, display_order")
    .eq("product_id", productId)
    .order("display_order", { ascending: true });

  if (!images || images.length === 0) return;

  const index = images.findIndex((item) => item.id === imageId);
  const targetIndex = index + direction;

  if (index < 0 || targetIndex < 0 || targetIndex >= images.length) return;

  const current = images[index];
  const target = images[targetIndex];

  await supabase
    .from("product_images")
    .update({ display_order: target.display_order })
    .eq("id", current.id);

  await supabase
    .from("product_images")
    .update({ display_order: current.display_order })
    .eq("id", target.id);

  revalidatePath(`/products/${productId}`);
}

export async function setProductStatus(formData: FormData): Promise<void> {
  await requireProfile();

  const productId = String(formData.get("product_id") ?? "");
  const status = formData.get("status") === "archived" ? "archived" : "active";

  if (!productId) return;

  const supabase = await createClient();

  await supabase.from("products").update({ status }).eq("id", productId);

  revalidatePath("/products");
  revalidatePath(`/products/${productId}`);
}

export async function deleteProduct(formData: FormData): Promise<void> {
  await requireProfile();

  const productId = String(formData.get("product_id") ?? "");

  if (!productId) return;

  const supabase = await createClient();

  const { data: images } = await supabase
    .from("product_images")
    .select("storage_path")
    .eq("product_id", productId);

  if (images && images.length > 0) {
    await supabase.storage
      .from(IMAGE_BUCKET)
      .remove(images.map((image) => image.storage_path));
  }

  await supabase.from("products").delete().eq("id", productId);

  revalidatePath("/products");
  revalidatePath("/dashboard");
  redirect("/products");
}
