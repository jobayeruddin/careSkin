"use server";

import type { Category } from "@/types/supabase";

import { revalidatePath } from "next/cache";

import { requireProfile } from "@/lib/session";
import { slugify } from "@/lib/slug";
import { createClient } from "@/lib/supabase/server";

type SupabaseServer = Awaited<ReturnType<typeof createClient>>;

export interface CategoryFormState {
  message: string | null;
  success: string | null;
  category: Category | null;
}

const initialState: CategoryFormState = {
  message: null,
  success: null,
  category: null,
};

function revalidateCategories(): void {
  revalidatePath("/products");
  revalidatePath("/products/new");
  revalidatePath("/settings/categories");
  revalidatePath("/dashboard");
}

async function availableSlug(
  supabase: SupabaseServer,
  name: string,
  excludeId?: string,
): Promise<string> {
  const base = slugify(name);

  for (let attempt = 1; attempt <= 50; attempt += 1) {
    const candidate = attempt === 1 ? base : `${base}-${attempt}`;
    let query = supabase.from("categories").select("id").eq("slug", candidate);

    if (excludeId) query = query.neq("id", excludeId);

    const { data } = await query.maybeSingle();

    if (!data) return candidate;
  }

  return `${base}-${Date.now()}`;
}

export async function createCategory(
  _prevState: CategoryFormState = initialState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireProfile();

  const name = String(formData.get("name") ?? "").trim();

  if (!name) {
    return { ...initialState, message: "Category name is required." };
  }

  const supabase = await createClient();
  const slug = await availableSlug(supabase, name);

  const { data, error } = await supabase
    .from("categories")
    .insert({ name, slug })
    .select("*")
    .single();

  if (error || !data) {
    return {
      ...initialState,
      message: error?.message ?? "Could not create category.",
    };
  }

  revalidateCategories();

  return {
    message: null,
    success: `"${name}" added.`,
    category: data,
  };
}

export async function renameCategory(
  _prevState: CategoryFormState,
  formData: FormData,
): Promise<CategoryFormState> {
  await requireProfile();

  const id = String(formData.get("category_id") ?? "");
  const name = String(formData.get("name") ?? "").trim();

  if (!id) return { ...initialState, message: "Missing category id." };
  if (!name) {
    return { ...initialState, message: "Category name is required." };
  }

  const supabase = await createClient();
  const slug = await availableSlug(supabase, name, id);

  const { data, error } = await supabase
    .from("categories")
    .update({ name, slug })
    .eq("id", id)
    .select("*")
    .single();

  if (error || !data) {
    return {
      ...initialState,
      message: error?.message ?? "Could not rename category.",
    };
  }

  revalidateCategories();

  return {
    message: null,
    success: "Category renamed.",
    category: data,
  };
}

export async function deleteCategory(formData: FormData): Promise<void> {
  await requireProfile();

  const id = String(formData.get("category_id") ?? "");

  if (!id) return;

  const supabase = await createClient();

  await supabase.from("categories").delete().eq("id", id);

  revalidateCategories();
}
