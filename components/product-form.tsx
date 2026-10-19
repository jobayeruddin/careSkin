"use client";

import type { Category, Product } from "@/types/supabase";

import { useActionState } from "react";
import {
  Button,
  Input,
  Label,
  Spinner,
  TextArea,
  TextField,
} from "@heroui/react";

import {
  createProduct,
  updateProduct,
  type ProductFormState,
} from "@/lib/actions/products";

const initialState: ProductFormState = { message: null, success: null };

interface ProductFormProps {
  categories: Category[];
  product?: Product;
}

export function ProductForm({ categories, product }: ProductFormProps) {
  const [state, formAction, pending] = useActionState(
    product ? updateProduct : createProduct,
    initialState,
  );

  return (
    <form action={formAction} className="flex flex-col gap-5">
      {product ? (
        <input name="product_id" type="hidden" value={product.id} />
      ) : null}

      <section className="panel panel-pad reveal reveal-delay-1 flex flex-col gap-5">
        <div>
          <p className="eyebrow">01 / Basics</p>
          <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
            Product identity
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField
            isRequired
            className="flex flex-col gap-2"
            defaultValue={product?.name}
            name="name"
          >
            <Label className="mono-label">Product name</Label>
            <Input />
          </TextField>

          <TextField
            isRequired
            className="flex flex-col gap-2"
            defaultValue={product?.sku}
            name="sku"
          >
            <Label className="mono-label">SKU</Label>
            <Input />
          </TextField>

          <TextField
            className="flex flex-col gap-2"
            defaultValue={product?.brand ?? ""}
            name="brand"
          >
            <Label className="mono-label">Brand</Label>
            <Input />
          </TextField>

          <label className="flex flex-col gap-2">
            <span className="mono-label">Category</span>
            <select
              className="select-base"
              defaultValue={product?.category_id ?? ""}
              name="category_id"
            >
              <option value="">Uncategorized</option>
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        </div>

        <TextField
          className="flex flex-col gap-2"
          defaultValue={product?.description ?? ""}
          name="description"
        >
          <Label className="mono-label">Description</Label>
          <TextArea rows={4} />
        </TextField>
      </section>

      <section className="panel panel-pad reveal reveal-delay-2 flex flex-col gap-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <p className="eyebrow">02 / Pricing</p>
            <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
              Commercials
            </h2>
          </div>
          <span className="rounded-full border border-separator px-2.5 py-1 font-mono text-[9px] font-semibold uppercase tracking-[0.12em] text-muted">
            Admin Mode only
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-2">
            <span className="mono-label">Buying cost *</span>
            <input
              required
              className="number-input"
              defaultValue={product?.cost_price ?? ""}
              min={0}
              name="cost_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="mono-label">Minimum selling price *</span>
            <input
              required
              className="number-input"
              defaultValue={product?.min_price ?? ""}
              min={0}
              name="min_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="mono-label">Maximum selling price *</span>
            <input
              required
              className="number-input"
              defaultValue={product?.max_price ?? ""}
              min={0}
              name="max_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="mono-label">Recommended price *</span>
            <input
              required
              className="number-input"
              defaultValue={product?.recommended_price ?? ""}
              min={0}
              name="recommended_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="mono-label">Promotional price (optional)</span>
            <input
              className="number-input"
              defaultValue={product?.promo_price ?? ""}
              min={0}
              name="promo_price"
              step="0.01"
              type="number"
            />
          </label>

          {product ? (
            <label className="flex flex-col gap-2">
              <span className="mono-label">Status</span>
              <select
                className="select-base"
                defaultValue={product.status}
                name="status"
              >
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </label>
          ) : null}
        </div>
      </section>

      {!product ? (
        <section className="panel panel-pad reveal reveal-delay-3 flex flex-col gap-4">
          <div>
            <p className="eyebrow">03 / Images</p>
            <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
              Product photography
            </h2>
          </div>
          <p className="text-sm leading-6 text-muted">
            Select one or more photos. The first becomes the primary image; you
            can reorder later on the product page.
          </p>
          <input
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="file-input"
            name="images"
            type="file"
          />
        </section>
      ) : null}

      {state.message ? (
        <p
          className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger"
          role="alert"
        >
          {state.message}
        </p>
      ) : null}
      {state.success ? (
        <p
          className="rounded-lg border border-success/40 bg-success-soft px-3 py-2 text-sm text-success-soft-foreground"
          role="status"
        >
          {state.success}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button isDisabled={pending} type="submit">
          {pending ? (
            <Spinner size="sm" />
          ) : product ? (
            "Save changes"
          ) : (
            "Create product"
          )}
        </Button>
        <span className="font-mono text-[10px] uppercase tracking-[0.12em] text-muted">
          * required
        </span>
      </div>
    </form>
  );
}
