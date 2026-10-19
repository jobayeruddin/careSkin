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

const selectClass =
  "h-10 w-full rounded-xl border border-separator bg-background px-3 text-sm outline-none focus:border-accent";

const numberInput =
  "h-10 w-full rounded-xl border border-separator bg-background px-3 text-sm outline-none focus:border-accent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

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
    <form action={formAction} className="flex flex-col gap-6">
      {product ? (
        <input name="product_id" type="hidden" value={product.id} />
      ) : null}

      <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
        <h2 className="font-semibold">Basics</h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <TextField isRequired name="name">
            <Label>Product name</Label>
            <Input defaultValue={product?.name} name="name" />
          </TextField>

          <TextField isRequired name="sku">
            <Label>SKU</Label>
            <Input defaultValue={product?.sku} name="sku" />
          </TextField>

          <TextField name="brand">
            <Label>Brand</Label>
            <Input defaultValue={product?.brand ?? ""} name="brand" />
          </TextField>

          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Category</span>
            <select
              className={selectClass}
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

        <TextField name="description">
          <Label>Description</Label>
          <TextArea
            defaultValue={product?.description ?? ""}
            name="description"
            rows={4}
          />
        </TextField>
      </section>

      <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-semibold">Pricing</h2>
          <span className="text-xs text-muted">
            Internal — shown in Admin Mode
          </span>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Buying cost *</span>
            <input
              required
              className={numberInput}
              defaultValue={product?.cost_price ?? ""}
              min={0}
              name="cost_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Minimum selling price *</span>
            <input
              required
              className={numberInput}
              defaultValue={product?.min_price ?? ""}
              min={0}
              name="min_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Maximum selling price *</span>
            <input
              required
              className={numberInput}
              defaultValue={product?.max_price ?? ""}
              min={0}
              name="max_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Recommended price *</span>
            <input
              required
              className={numberInput}
              defaultValue={product?.recommended_price ?? ""}
              min={0}
              name="recommended_price"
              step="0.01"
              type="number"
            />
          </label>

          <label className="flex flex-col gap-1 text-sm">
            <span className="text-muted">Promotional price (optional)</span>
            <input
              className={numberInput}
              defaultValue={product?.promo_price ?? ""}
              min={0}
              name="promo_price"
              step="0.01"
              type="number"
            />
          </label>

          {product ? (
            <label className="flex flex-col gap-1 text-sm">
              <span className="text-muted">Status</span>
              <select
                className={selectClass}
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
        <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
          <h2 className="font-semibold">Images</h2>
          <p className="text-sm text-muted">
            Select one or more photos. The first becomes the primary image; you
            can reorder later on the product page.
          </p>
          <input
            multiple
            accept="image/png,image/jpeg,image/webp,image/gif"
            className="block w-full text-sm file:mr-3 file:rounded-xl file:border-0 file:bg-surface file:px-4 file:py-2 file:text-sm"
            name="images"
            type="file"
          />
        </section>
      ) : null}

      {state.message ? (
        <p className="text-sm text-danger" role="alert">
          {state.message}
        </p>
      ) : null}
      {state.success ? (
        <p className="text-sm text-success" role="status">
          {state.success}
        </p>
      ) : null}

      <div className="flex items-center gap-3">
        <Button isDisabled={pending} type="submit">
          {pending ? (
            <Spinner size="sm" />
          ) : product ? (
            "Save changes"
          ) : (
            "Create product"
          )}
        </Button>
        <span className="text-xs text-muted">* required</span>
      </div>
    </form>
  );
}
