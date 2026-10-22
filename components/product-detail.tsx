"use client";

import type { Category, Product, ProductImage } from "@/types/supabase";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useActionState } from "react";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Chip,
  ChipLabel,
} from "@heroui/react";

import { useAdminMode } from "@/components/admin-mode";
import { ImageUploadField } from "@/components/image-upload-field";
import { SubmitButton } from "@/components/submit-button";
import {
  addProductImages,
  deleteProduct,
  deleteProductImage,
  moveProductImage,
  setProductImagePrimary,
  setProductStatus,
  type ProductFormState,
} from "@/lib/actions/products";
import { formatMoney, formatPercent, marginOf, profitOf } from "@/lib/format";

export interface ProductImageItem {
  image: ProductImage;
  url: string | null;
  downloadUrl: string | null;
}

interface ProductDetailProps {
  product: Product;
  images: ProductImageItem[];
  category: Category | null;
  notice?: string | null;
}

function FinancialRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <span className="mono-label">{label}</span>
      <span className="font-medium tabular-nums">{value}</span>
    </div>
  );
}

export function ProductDetail({
  product,
  images,
  category,
  notice = null,
}: ProductDetailProps) {
  const { adminMode } = useAdminMode();
  const router = useRouter();
  const money = (value: number | null | undefined) =>
    value == null ? "Not set" : formatMoney(value);
  const profit = profitOf(product.cost_price, product.recommended_price);
  const margin = marginOf(product.cost_price, product.recommended_price);

  const [uploadState, uploadAction, uploadPending] = useActionState(
    addProductImages.bind(null, product.id),
    { message: null, success: null } satisfies ProductFormState,
  );

  return (
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      {notice ? (
        <p
          className="rounded-lg border border-danger/40 bg-danger-soft px-4 py-3 text-sm text-danger"
          role="alert"
        >
          {notice}
        </p>
      ) : null}

      <div className="reveal flex flex-wrap items-start justify-between gap-5">
        <div className="flex flex-col gap-3">
          <p className="eyebrow">Catalog / Product detail</p>
          <div className="flex flex-wrap items-center gap-2">
            <Chip color={product.status === "active" ? "success" : "warning"}>
              <ChipLabel>{product.status}</ChipLabel>
            </Chip>
            {category ? (
              <Chip>
                <ChipLabel>{category.name}</ChipLabel>
              </Chip>
            ) : null}
          </div>
          <h1 className="page-title">{product.name}</h1>
          <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-muted">
            {product.brand ?? "Unbranded"} · SKU {product.sku}
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <Button
            variant="tertiary"
            onPress={() => router.push(`/products/${product.id}/edit`)}
          >
            Edit
          </Button>
          <form action={setProductStatus}>
            <input name="product_id" type="hidden" value={product.id} />
            <input
              name="status"
              type="hidden"
              value={product.status === "active" ? "archived" : "active"}
            />
            <SubmitButton variant="secondary">
              {product.status === "active" ? "Archive" : "Restore"}
            </SubmitButton>
          </form>
          <form
            action={deleteProduct}
            onSubmit={(event) => {
              if (
                !window.confirm("Delete this product and all of its images?")
              ) {
                event.preventDefault();
              }
            }}
          >
            <input name="product_id" type="hidden" value={product.id} />
            <SubmitButton variant="danger-soft">Delete</SubmitButton>
          </form>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <p className="eyebrow">Media</p>
            <CardTitle className="mt-1 text-base">Images</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-4">
            {images.length === 0 ? (
              <div className="rounded-lg border border-dashed border-separator p-8 text-center text-sm text-muted">
                No images yet.
              </div>
            ) : (
              <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                {images.map(({ image, url, downloadUrl }, index) => (
                  <li
                    key={image.id}
                    className="flex flex-col gap-2 rounded-lg border border-separator bg-surface-secondary/50 p-2"
                  >
                    <div className="relative aspect-square overflow-hidden rounded-md bg-surface">
                      {url ? (
                        <Image
                          fill
                          alt={`Image ${index + 1}`}
                          className="object-cover"
                          sizes="200px"
                          src={url}
                        />
                      ) : (
                        <div className="flex h-full items-center justify-center text-xs text-muted">
                          Missing
                        </div>
                      )}

                      {downloadUrl ? (
                        <a
                          className="absolute right-2 top-2 rounded-full border border-separator bg-background/90 px-2.5 py-1 text-[11px] font-semibold text-foreground shadow-surface backdrop-blur transition-colors hover:border-accent-strong hover:bg-surface-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                          href={downloadUrl}
                          title="Download image"
                        >
                          Download
                        </a>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-1">
                      {image.is_primary ? (
                        <Chip color="accent" size="sm">
                          <ChipLabel>Primary</ChipLabel>
                        </Chip>
                      ) : (
                        <form action={setProductImagePrimary}>
                          <input
                            name="product_id"
                            type="hidden"
                            value={product.id}
                          />
                          <input
                            name="image_id"
                            type="hidden"
                            value={image.id}
                          />
                          <SubmitButton size="sm" variant="tertiary">
                            Make primary
                          </SubmitButton>
                        </form>
                      )}

                      <form action={moveProductImage}>
                        <input
                          name="product_id"
                          type="hidden"
                          value={product.id}
                        />
                        <input name="image_id" type="hidden" value={image.id} />
                        <input name="direction" type="hidden" value="up" />
                        <SubmitButton
                          aria-label="Move image up"
                          isDisabled={index === 0}
                          size="sm"
                          variant="ghost"
                        >
                          ↑
                        </SubmitButton>
                      </form>

                      <form action={moveProductImage}>
                        <input
                          name="product_id"
                          type="hidden"
                          value={product.id}
                        />
                        <input name="image_id" type="hidden" value={image.id} />
                        <input name="direction" type="hidden" value="down" />
                        <SubmitButton
                          aria-label="Move image down"
                          isDisabled={index === images.length - 1}
                          size="sm"
                          variant="ghost"
                        >
                          ↓
                        </SubmitButton>
                      </form>

                      <form
                        action={deleteProductImage}
                        onSubmit={(event) => {
                          if (!window.confirm("Delete this image?")) {
                            event.preventDefault();
                          }
                        }}
                      >
                        <input
                          name="product_id"
                          type="hidden"
                          value={product.id}
                        />
                        <input name="image_id" type="hidden" value={image.id} />
                        <SubmitButton
                          aria-label="Delete image"
                          size="sm"
                          variant="danger-soft"
                        >
                          ✕
                        </SubmitButton>
                      </form>
                    </div>
                  </li>
                ))}
              </ul>
            )}

            <form
              action={uploadAction}
              className="flex flex-col gap-3 border-t border-separator pt-4"
            >
              <ImageUploadField key={images.length} />
              <Button
                className="self-start"
                isDisabled={uploadPending}
                type="submit"
                variant="secondary"
              >
                {uploadPending ? "Adding…" : "Add images"}
              </Button>
              {uploadState.message ? (
                <p className="text-sm text-danger" role="alert">
                  {uploadState.message}
                </p>
              ) : null}
              {uploadState.success ? (
                <p className="text-sm text-success" role="status">
                  {uploadState.success}
                </p>
              ) : null}
            </form>
          </CardContent>
        </Card>

        <div className="flex flex-col gap-6">
          <Card>
            <CardHeader>
              <p className="eyebrow">Commercials</p>
              <CardTitle className="mt-1 text-base">
                Financial details
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-col divide-y divide-separator text-sm">
                <FinancialRow
                  label="Minimum selling price"
                  value={money(product.min_price)}
                />
                <FinancialRow
                  label="Maximum selling price"
                  value={money(product.max_price)}
                />
                <FinancialRow
                  label="Recommended price"
                  value={money(product.recommended_price)}
                />
                <FinancialRow
                  label="Promotional price"
                  value={money(product.promo_price)}
                />
                {adminMode ? (
                  <>
                    <FinancialRow
                      label="Buying cost"
                      value={money(product.cost_price)}
                    />
                    <FinancialRow
                      label="Est. profit (recommended)"
                      value={profit == null ? "Not set" : formatMoney(profit)}
                    />
                    <FinancialRow
                      label="Gross margin (recommended)"
                      value={margin == null ? "Not set" : formatPercent(margin)}
                    />
                  </>
                ) : null}
              </div>
              {adminMode ? null : (
                <p className="mt-3 text-xs leading-5 text-muted">
                  Buying cost, estimated profit and gross margin are hidden.
                  Enable Admin Mode from the account menu to see them.
                </p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <p className="eyebrow">Record</p>
              <CardTitle className="mt-1 text-base">About</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-4 text-sm">
              <p className="whitespace-pre-wrap leading-6 text-foreground">
                {product.description || "No description."}
              </p>
              <div className="flex flex-col gap-1.5 border-t border-separator pt-3 font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                <span>
                  Created {new Date(product.created_at).toLocaleString()}
                </span>
                <span>
                  Updated {new Date(product.updated_at).toLocaleString()}
                </span>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
