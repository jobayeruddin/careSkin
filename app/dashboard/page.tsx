import NextLink from "next/link";

import { requireProfile } from "@/lib/session";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Dashboard" };

export default async function DashboardPage() {
  const profile = await requireProfile();
  const supabase = await createClient();

  const [activeRes, archivedRes, categoriesRes, recentRes] = await Promise.all([
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "active"),
    supabase
      .from("products")
      .select("id", { count: "exact", head: true })
      .eq("status", "archived"),
    supabase.from("categories").select("id", { count: "exact", head: true }),
    supabase
      .from("products")
      .select("id, name, sku, status, updated_at")
      .order("updated_at", { ascending: false })
      .limit(5),
  ]);

  const stats = [
    { label: "Active products", value: activeRes.count ?? 0 },
    { label: "Archived products", value: archivedRes.count ?? 0 },
    { label: "Categories", value: categoriesRes.count ?? 0 },
  ];

  return (
    <div className="flex flex-col gap-8 py-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold">
            Hello, {profile.full_name || profile.email}
          </h1>
          <p className="text-muted">Here is your catalog today.</p>
        </div>
        <div className="flex gap-2">
          <NextLink
            className="rounded-xl bg-accent px-4 py-2 text-sm font-medium text-background transition-opacity hover:opacity-90"
            href="/products/new"
          >
            New product
          </NextLink>
          <NextLink
            className="rounded-xl border border-separator px-4 py-2 text-sm font-medium transition-colors hover:border-accent"
            href="/image-studio"
          >
            Image Studio
          </NextLink>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-separator p-5"
          >
            <p className="text-sm text-muted">{stat.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">
              {stat.value}
            </p>
          </div>
        ))}
      </div>

      <div className="rounded-2xl border border-separator">
        <div className="flex items-center justify-between border-b border-separator px-5 py-4">
          <h2 className="font-semibold">Recently updated</h2>
          <NextLink className="text-sm text-accent" href="/products">
            View all
          </NextLink>
        </div>
        {(recentRes.data ?? []).length === 0 ? (
          <p className="px-5 py-6 text-sm text-muted">
            No products yet. Create your first one.
          </p>
        ) : (
          <ul className="divide-y divide-separator">
            {(recentRes.data ?? []).map((product) => (
              <li key={product.id}>
                <NextLink
                  className="flex items-center justify-between gap-3 px-5 py-3 transition-colors hover:bg-surface"
                  href={`/products/${product.id}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium">
                      {product.name}
                    </span>
                    <span className="block truncate text-xs text-muted">
                      SKU {product.sku}
                    </span>
                  </span>
                  <span className="shrink-0 text-xs text-muted">
                    {product.status} ·{" "}
                    {new Date(product.updated_at).toLocaleDateString()}
                  </span>
                </NextLink>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
