"use client";

import type { Product } from "@/types/supabase";

import Image from "next/image";
import NextLink from "next/link";
import { Card, CardContent, CardHeader, Chip, ChipLabel } from "@heroui/react";

import { useAdminMode } from "@/components/admin-mode";
import { formatMoney, formatPercent, marginOf, profitOf } from "@/lib/format";

export interface CatalogItem {
  product: Product;
  imageUrl: string | null;
  categoryName: string | null;
}

function FinancialRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-2">
      <span className="text-muted">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

export function ProductCard({ item }: { item: CatalogItem }) {
  const { adminMode } = useAdminMode();
  const { product, imageUrl, categoryName } = item;
  const money = (value: number | null | undefined) =>
    value == null ? "Not set" : formatMoney(value);
  const hasRange = product.min_price != null && product.max_price != null;
  const profit = profitOf(product.cost_price, product.recommended_price);
  const margin = marginOf(product.cost_price, product.recommended_price);

  return (
    <Card className="hover-lift group w-full overflow-hidden p-0">
      <NextLink
        className="relative block aspect-square w-full overflow-hidden bg-surface-secondary"
        href={`/products/${product.id}`}
      >
        {imageUrl ? (
          <Image
            fill
            alt={product.name}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.035]"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            src={imageUrl}
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-muted">
            <span className="font-mono text-[10px] uppercase tracking-[0.16em]">
              No image
            </span>
          </div>
        )}
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-transparent opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
        {product.status === "archived" ? (
          <div className="absolute left-3 top-3">
            <Chip color="warning">
              <ChipLabel>Archived</ChipLabel>
            </Chip>
          </div>
        ) : (
          <div className="absolute right-3 top-3 flex items-center gap-1.5 rounded-full border border-white/15 bg-black/45 px-2 py-1 backdrop-blur">
            <span className="size-1.5 rounded-full bg-accent" />
            <span className="font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-white">
              Active
            </span>
          </div>
        )}
      </NextLink>

      <CardHeader className="flex-col items-start gap-1 px-5 pb-0 pt-4">
        <NextLink href={`/products/${product.id}`}>
          <h3 className="text-base font-semibold tracking-[-0.02em] transition-colors group-hover:text-accent-strong">
            {product.name}
          </h3>
        </NextLink>
        <p className="text-sm text-muted">
          {product.brand ?? "Unbranded"}
          {categoryName ? ` · ${categoryName}` : ""}
        </p>
      </CardHeader>

      <CardContent className="flex flex-col gap-3 px-5 pb-5">
        <p className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-muted">
          SKU {product.sku}
        </p>

        <div className="flex flex-col gap-1.5 border-t border-separator pt-3 text-sm">
          <FinancialRow
            label="Sell range"
            value={
              hasRange
                ? `${formatMoney(product.min_price)} – ${formatMoney(product.max_price)}`
                : "Not set"
            }
          />
          <FinancialRow
            label="Recommended"
            value={money(product.recommended_price)}
          />
          <FinancialRow label="Promo" value={money(product.promo_price)} />
          {adminMode ? (
            <>
              <FinancialRow label="Cost" value={money(product.cost_price)} />
              <FinancialRow
                label="Est. profit"
                value={profit == null ? "Not set" : formatMoney(profit)}
              />
              <FinancialRow
                label="Margin"
                value={margin == null ? "Not set" : formatPercent(margin)}
              />
            </>
          ) : null}
        </div>
      </CardContent>
    </Card>
  );
}
