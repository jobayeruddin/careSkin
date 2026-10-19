"use client";

import type { Category } from "@/types/supabase";

import * as React from "react";
import { Input, Label, TextField } from "@heroui/react";

import { ProductCard, type CatalogItem } from "@/components/product-card";

interface ProductCatalogProps {
  items: CatalogItem[];
  categories: Category[];
}

const selectClass =
  "h-10 w-full rounded-xl border border-separator bg-background px-3 text-sm outline-none focus:border-accent";

export function ProductCatalog({ items, categories }: ProductCatalogProps) {
  const [query, setQuery] = React.useState("");
  const [categoryId, setCategoryId] = React.useState("all");
  const [status, setStatus] = React.useState("all");

  const filtered = React.useMemo(() => {
    const q = query.trim().toLowerCase();

    return items.filter(({ product }) => {
      if (categoryId !== "all" && product.category_id !== categoryId) {
        return false;
      }
      if (status !== "all" && product.status !== status) {
        return false;
      }
      if (!q) return true;

      return [product.name, product.sku, product.brand ?? ""].some((field) =>
        field.toLowerCase().includes(q),
      );
    });
  }, [items, query, categoryId, status]);

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end">
        <TextField className="flex-1" name="q">
          <Label>Search</Label>
          <Input
            placeholder="Name, SKU or brand"
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </TextField>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Category</span>
          <select
            className={selectClass}
            value={categoryId}
            onChange={(event) => setCategoryId(event.target.value)}
          >
            <option value="all">All categories</option>
            {categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1 text-sm">
          <span className="text-muted">Status</span>
          <select
            className={selectClass}
            value={status}
            onChange={(event) => setStatus(event.target.value)}
          >
            <option value="all">All</option>
            <option value="active">Active</option>
            <option value="archived">Archived</option>
          </select>
        </label>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-separator p-10 text-center text-muted">
          No products match your filters.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((item) => (
            <ProductCard key={item.product.id} item={item} />
          ))}
        </div>
      )}
    </div>
  );
}
