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
    <div className="ambient-glow flex flex-col gap-8 py-10 lg:py-12">
      <header className="reveal flex flex-wrap items-end justify-between gap-5">
        <div className="min-w-0">
          <p className="eyebrow">Dashboard / Overview</p>
          <h1 className="page-title mt-2">
            Hello, {profile.full_name || profile.email}
          </h1>
          <p className="page-subtitle mt-2">Here is your catalog today.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <NextLink className="btn-primary" href="/products/new">
            New product
          </NextLink>
          <NextLink className="btn-secondary" href="/image-studio">
            Image Studio
          </NextLink>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className="panel hover-lift reveal p-5"
            style={{ animationDelay: `${70 + index * 60}ms` }}
          >
            <div className="flex items-center justify-between gap-3">
              <p className="mono-label">{stat.label}</p>
              <span className="font-mono text-[10px] text-muted">
                0{index + 1}
              </span>
            </div>
            <p className="mt-4 text-4xl font-medium tracking-[-0.045em] tabular-nums">
              {stat.value}
            </p>
            <div className="mt-5 h-1 overflow-hidden rounded-full bg-surface-tertiary">
              <span className="block h-full w-2/3 rounded-full bg-accent" />
            </div>
          </div>
        ))}
      </div>

      <div className="panel reveal reveal-delay-1 overflow-hidden">
        <div className="flex items-center justify-between gap-3 border-b border-separator px-5 py-4">
          <div>
            <p className="eyebrow">Recently updated</p>
            <h2 className="mt-1 font-medium">Latest catalog activity</h2>
          </div>
          <NextLink
            className="font-mono text-[11px] font-semibold uppercase tracking-[0.12em] text-accent-strong transition-colors hover:text-foreground"
            href="/products"
          >
            View all
          </NextLink>
        </div>
        {(recentRes.data ?? []).length === 0 ? (
          <p className="px-5 py-10 text-sm text-muted">
            No products yet. Create your first one.
          </p>
        ) : (
          <ul className="divide-y divide-separator">
            {(recentRes.data ?? []).map((product) => (
              <li key={product.id}>
                <NextLink
                  className="group flex items-center justify-between gap-3 px-5 py-3.5 transition-colors hover:bg-surface-secondary"
                  href={`/products/${product.id}`}
                >
                  <span className="min-w-0">
                    <span className="block truncate font-medium transition-colors group-hover:text-accent-strong">
                      {product.name}
                    </span>
                    <span className="mt-0.5 block truncate font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      SKU {product.sku}
                    </span>
                  </span>
                  <span className="shrink-0 text-right">
                    <span className="block font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
                      {product.status}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">
                      {new Date(product.updated_at).toLocaleDateString()}
                    </span>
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
