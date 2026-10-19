import { requireSupervisor } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";
import { UsersManager } from "@/components/users-manager";

export default async function UsersPage() {
  const current = await requireSupervisor();

  const supabase = await createClient();

  const { data: profiles } = await supabase
    .from("profiles")
    .select("*")
    .order("created_at", { ascending: true });

  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="reveal">
        <p className="eyebrow">Settings / Team</p>
        <h1 className="page-title mt-2">Team</h1>
        <p className="page-subtitle mt-2">
          Invite teammates and manage roles. Only supervisors see this page.
        </p>
      </div>

      <UsersManager currentUserId={current.id} profiles={profiles ?? []} />
    </div>
  );
}
