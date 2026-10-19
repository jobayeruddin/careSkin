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
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Team</h1>
        <p className="text-sm text-muted">
          Invite teammates and manage roles. Only supervisors see this page.
        </p>
      </div>

      <UsersManager currentUserId={current.id} profiles={profiles ?? []} />
    </div>
  );
}
