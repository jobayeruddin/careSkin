"use client";

import type { Category } from "@/types/supabase";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Input, TextField } from "@heroui/react";

import {
  createCategory,
  type CategoryFormState,
} from "@/lib/actions/categories";

const initialState: CategoryFormState = {
  message: null,
  success: null,
  category: null,
};

interface CategorySelectProps {
  categories: Category[];
  defaultValue?: string;
}

export function CategorySelect({
  categories,
  defaultValue = "",
}: CategorySelectProps) {
  const router = useRouter();
  const [value, setValue] = useState(defaultValue);
  const [created, setCreated] = useState<Category[]>([]);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const options = [
    ...categories,
    ...created.filter(
      (category) => !categories.some((item) => item.id === category.id),
    ),
  ];

  const addCategory = () => {
    const trimmed = name.trim();

    if (!trimmed) {
      setError("Enter a category name.");

      return;
    }

    const formData = new FormData();

    formData.set("name", trimmed);

    startTransition(async () => {
      const result = await createCategory(initialState, formData);

      if (result.message || !result.category) {
        setError(result.message ?? "Could not create category.");

        return;
      }

      const category = result.category;

      setCreated((current) => [...current, category]);
      setValue(category.id);
      setName("");
      setAdding(false);
      setError(null);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-center justify-between gap-2">
        <span className="mono-label">Category</span>
        <button
          className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-accent-strong transition-opacity hover:opacity-70"
          type="button"
          onClick={() => {
            setAdding((current) => !current);
            setError(null);
          }}
        >
          {adding ? "Cancel" : "+ New"}
        </button>
      </div>

      <select
        className="select-base"
        name="category_id"
        value={value}
        onChange={(event) => setValue(event.target.value)}
      >
        <option value="">Uncategorized</option>
        {options.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </select>

      {adding ? (
        <div className="flex items-end gap-2">
          <TextField
            aria-label="New category name"
            className="flex flex-1 flex-col"
          >
            <Input
              placeholder="New category"
              value={name}
              onChange={(event) => setName(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  addCategory();
                }
              }}
            />
          </TextField>
          <Button
            isDisabled={pending}
            size="sm"
            type="button"
            onPress={addCategory}
          >
            {pending ? "Adding…" : "Add"}
          </Button>
        </div>
      ) : null}

      {error ? (
        <p className="text-xs text-danger" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
