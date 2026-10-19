"use client";

import type { Category } from "@/types/supabase";

import {
  useActionState,
  useEffect,
  useRef,
  useState,
  useTransition,
} from "react";
import { useRouter } from "next/navigation";
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Input,
  Label,
  Spinner,
  TextField,
} from "@heroui/react";

import {
  createCategory,
  deleteCategory,
  renameCategory,
  type CategoryFormState,
} from "@/lib/actions/categories";

const initialState: CategoryFormState = {
  message: null,
  success: null,
  category: null,
};

interface CategoriesManagerProps {
  categories: Category[];
}

export function CategoriesManager({ categories }: CategoriesManagerProps) {
  const router = useRouter();
  const formRef = useRef<HTMLFormElement>(null);
  const [createState, createAction, createPending] = useActionState(
    createCategory,
    initialState,
  );
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draft, setDraft] = useState("");
  const [rowMessage, setRowMessage] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    if (createState.category) {
      formRef.current?.reset();
      router.refresh();
    }
  }, [createState.category, router]);

  const startEdit = (category: Category) => {
    setEditingId(category.id);
    setDraft(category.name);
    setRowMessage(null);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setDraft("");
  };

  const saveEdit = (categoryId: string) => {
    const name = draft.trim();

    if (!name) {
      setRowMessage("Category name is required.");

      return;
    }

    const formData = new FormData();

    formData.set("category_id", categoryId);
    formData.set("name", name);

    setPendingId(categoryId);
    startTransition(async () => {
      const result = await renameCategory(initialState, formData);

      setPendingId(null);

      if (result.message) {
        setRowMessage(result.message);

        return;
      }

      setEditingId(null);
      setDraft("");
      setRowMessage(null);
      router.refresh();
    });
  };

  const removeCategory = (category: Category) => {
    if (
      !window.confirm(
        `Delete "${category.name}"? Its products will become uncategorized.`,
      )
    ) {
      return;
    }

    const formData = new FormData();

    formData.set("category_id", category.id);

    setPendingId(category.id);
    startTransition(async () => {
      await deleteCategory(formData);
      setPendingId(null);
      router.refresh();
    });
  };

  return (
    <div className="flex flex-col gap-6">
      <Card className="reveal reveal-delay-1">
        <CardHeader>
          <p className="eyebrow">Catalog</p>
          <CardTitle className="mt-1 text-base">Add category</CardTitle>
        </CardHeader>
        <CardContent>
          <form
            ref={formRef}
            action={createAction}
            className="flex flex-col gap-4"
          >
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end">
              <TextField
                isRequired
                className="flex flex-1 flex-col gap-2"
                name="name"
              >
                <Label className="mono-label">Name</Label>
                <Input placeholder="e.g. Eye care" />
              </TextField>
              <Button isDisabled={createPending} type="submit">
                {createPending ? <Spinner size="sm" /> : "Add category"}
              </Button>
            </div>

            {createState.message ? (
              <p
                className="rounded-lg border border-danger/40 bg-danger-soft px-3 py-2 text-sm text-danger"
                role="alert"
              >
                {createState.message}
              </p>
            ) : null}
            {createState.success ? (
              <p
                className="rounded-lg border border-success/40 bg-success-soft px-3 py-2 text-sm text-success-soft-foreground"
                role="status"
              >
                {createState.success}
              </p>
            ) : null}
          </form>
        </CardContent>
      </Card>

      <Card className="reveal reveal-delay-2">
        <CardHeader>
          <p className="eyebrow">Catalog</p>
          <CardTitle className="mt-1 text-base">
            Categories ({categories.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          {rowMessage ? (
            <p className="pb-3 text-sm text-danger" role="alert">
              {rowMessage}
            </p>
          ) : null}

          {categories.length === 0 ? (
            <p className="text-sm text-muted">No categories yet.</p>
          ) : (
            <ul className="flex flex-col divide-y divide-separator">
              {categories.map((category) => (
                <li
                  key={category.id}
                  className="flex flex-wrap items-center justify-between gap-3 py-3"
                >
                  <div className="min-w-0 flex-1">
                    {editingId === category.id ? (
                      <div className="flex max-w-md items-center gap-2">
                        <TextField
                          aria-label={`Name for ${category.name}`}
                          className="flex flex-1 flex-col"
                        >
                          <Input
                            value={draft}
                            onChange={(event) => setDraft(event.target.value)}
                          />
                        </TextField>
                        <Button
                          isDisabled={isPending}
                          size="sm"
                          onPress={() => saveEdit(category.id)}
                        >
                          {pendingId === category.id ? (
                            <Spinner size="sm" />
                          ) : (
                            "Save"
                          )}
                        </Button>
                        <Button
                          isDisabled={isPending}
                          size="sm"
                          variant="ghost"
                          onPress={cancelEdit}
                        >
                          Cancel
                        </Button>
                      </div>
                    ) : (
                      <>
                        <p className="truncate font-medium">{category.name}</p>
                        <p className="truncate font-mono text-[10px] uppercase tracking-[0.1em] text-muted">
                          {category.slug}
                        </p>
                      </>
                    )}
                  </div>

                  {editingId === category.id ? null : (
                    <div className="flex items-center gap-2">
                      <Button
                        isDisabled={isPending}
                        size="sm"
                        variant="tertiary"
                        onPress={() => startEdit(category)}
                      >
                        Rename
                      </Button>
                      <Button
                        isDisabled={isPending}
                        size="sm"
                        variant="danger-soft"
                        onPress={() => removeCategory(category)}
                      >
                        {pendingId === category.id ? (
                          <Spinner size="sm" />
                        ) : (
                          "Delete"
                        )}
                      </Button>
                    </div>
                  )}
                </li>
              ))}
            </ul>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
