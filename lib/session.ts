import type { Profile } from "@/types/supabase";

import { redirect } from "next/navigation";

import { createClient } from "@/lib/supabase/server";

export async function getCurrentProfile(): Promise<Profile | null> {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) return null;

  const { data } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle();

  return data;
}

export async function requireProfile(): Promise<Profile> {
  const profile = await getCurrentProfile();

  if (!profile) redirect("/login");

  return profile;
}

export async function requireSupervisor(): Promise<Profile> {
  const profile = await requireProfile();

  if (profile.role !== "supervisor") redirect("/dashboard");

  return profile;
}
