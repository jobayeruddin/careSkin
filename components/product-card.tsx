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

  return (
    <Card className="w-full">
      <NextLink className="group block" href={`/products/${product.id}`}>
        <div className="relative aspect-square w-full overflow-hidden rounded-t-2xl bg-surface">
          {imageUrl ? (
            <Image
              fill
              alt={product.name}
              className="object-cover transition-transform group-hover:scale-[1.02]"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
              src={imageUrl}
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-sm text-muted">
              No image
            </div>
          )}
          {product.status === "archived" ? (
            <div className="absolute left-2 top-2">
              <Chip color="warning">
                <ChipLabel>Archived</ChipLabel>
              </Chip>
            </div>
          ) : null}
        </div>
      </NextLink>

      <CardHeader className="flex-col items-start gap-1">
        <NextLink href={`/products/${product.id}`}>
          <h3 className="text-base font-semibold hover:text-accent">
            {product.name}
          </h3>
        </NextLink>
        <p className="text-sm text-muted">
          {product.brand ?? "Unbranded"}
          {categoryName ? ` · ${categoryName}` : ""}
        </p>
      </CardHeader>

      <CardContent className="flex flex-col gap-2">
        <p className="text-xs text-muted">SKU {product.sku}</p>

        {adminMode ? (
          <div className="flex flex-col gap-1.5 border-t border-separator pt-2 text-sm">
            <FinancialRow
              label="Cost"
              value={formatMoney(product.cost_price)}
            />
            <FinancialRow
              label="Sell range"
              value={`${formatMoney(product.min_price)} – ${formatMoney(product.max_price)}`}
            />
            <FinancialRow
              label="Recommended"
              value={formatMoney(product.recommended_price)}
            />
            {product.promo_price != null ? (
              <FinancialRow
                label="Promo"
                value={formatMoney(product.promo_price)}
              />
            ) : null}
            <FinancialRow
              label="Est. profit"
              value={formatMoney(
                profitOf(product.cost_price, product.recommended_price),
              )}
            />
            <FinancialRow
              label="Margin"
              value={formatPercent(
                marginOf(product.cost_price, product.recommended_price),
              )}
            />
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}
