"use server";

import type { Role } from "@/types/supabase";

import { revalidatePath } from "next/cache";

import { createAdminClient } from "@/lib/supabase/admin";
import { requireSupervisor } from "@/lib/session";

export interface UserFormState {
  message: string | null;
  success: string | null;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function inviteUser(
  _prevState: UserFormState,
  formData: FormData,
): Promise<UserFormState> {
  await requireSupervisor();

  const email = String(formData.get("email") ?? "").trim();
  const fullName = String(formData.get("full_name") ?? "").trim();
  const role: Role =
    formData.get("role") === "supervisor" ? "supervisor" : "user";

  if (!EMAIL_RE.test(email)) {
    return { message: "Enter a valid email address.", success: null };
  }

  const admin = createAdminClient();

  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, {
    data: { full_name: fullName },
  });

  if (error) {
    return { message: error.message, success: null };
  }

  if (data.user) {
    const { error: profileError } = await admin
      .from("profiles")
      .update({ role, full_name: fullName || null })
      .eq("id", data.user.id);

    if (profileError) {
      return { message: profileError.message, success: null };
    }
  }

  revalidatePath("/settings/users");

  return { message: null, success: `Invitation sent to ${email}.` };
}

export async function updateUserRole(
  formData: FormData,
): Promise<UserFormState> {
  await requireSupervisor();

  const userId = String(formData.get("user_id") ?? "");
  const role: Role =
    formData.get("role") === "supervisor" ? "supervisor" : "user";

  if (!userId) return { message: "Missing user id.", success: null };

  const admin = createAdminClient();

  const { error } = await admin
    .from("profiles")
    .update({ role })
    .eq("id", userId);

  if (error) return { message: error.message, success: null };

  revalidatePath("/settings/users");

  return { message: null, success: "Role updated." };
}

export async function deleteUser(formData: FormData): Promise<UserFormState> {
  const caller = await requireSupervisor();

  const userId = String(formData.get("user_id") ?? "");

  if (!userId) return { message: "Missing user id.", success: null };
  if (userId === caller.id) {
    return { message: "You cannot remove your own account.", success: null };
  }

  const admin = createAdminClient();

  const { error } = await admin.auth.admin.deleteUser(userId);

  if (error) return { message: error.message, success: null };

  revalidatePath("/settings/users");

  return { message: null, success: "User removed." };
}
