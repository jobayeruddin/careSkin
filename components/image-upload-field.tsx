"use client";

import type { ChangeEvent } from "react";

import clsx from "clsx";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";

const DEFAULT_ACCEPT = "image/png,image/jpeg,image/webp,image/gif";

interface SelectedImage {
  id: string;
  file: File;
  preview: string;
}

interface ImageUploadFieldProps {
  accept?: string;
  className?: string;
  multiple?: boolean;
  name?: string;
}

function formatFileSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;

  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function ImageUploadField({
  accept = DEFAULT_ACCEPT,
  className,
  multiple = true,
  name = "images",
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const previewsRef = useRef<string[]>([]);
  const [selected, setSelected] = useState<SelectedImage[]>([]);

  useEffect(() => {
    return () => {
      for (const preview of previewsRef.current) {
        URL.revokeObjectURL(preview);
      }
    };
  }, []);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files ?? []);

    for (const preview of previewsRef.current) {
      URL.revokeObjectURL(preview);
    }

    const next = files.map((file, index) => ({
      id: `${file.name}-${file.lastModified}-${index}`,
      file,
      preview: URL.createObjectURL(file),
    }));

    previewsRef.current = next.map((item) => item.preview);
    setSelected(next);
  };

  const removeAt = (index: number) => {
    const target = selected[index];

    if (!target) return;

    if (typeof DataTransfer === "undefined") return;

    const remaining = selected.filter((_, itemIndex) => itemIndex !== index);
    const transfer = new DataTransfer();

    for (const item of remaining) {
      transfer.items.add(item.file);
    }

    if (inputRef.current) {
      inputRef.current.files = transfer.files;
    }

    URL.revokeObjectURL(target.preview);
    previewsRef.current = previewsRef.current.filter(
      (preview) => preview !== target.preview,
    );
    setSelected(remaining);
  };

  return (
    <div className={clsx("flex flex-col gap-3", className)}>
      <input
        ref={inputRef}
        accept={accept}
        className="file-input"
        multiple={multiple}
        name={name}
        type="file"
        onChange={handleChange}
      />

      {selected.length > 0 ? (
        <div className="flex flex-col gap-2">
          <p className="mono-label">
            {selected.length === 1
              ? "1 photo selected"
              : `${selected.length} photos selected`}
          </p>
          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
            {selected.map((item, index) => (
              <li
                key={item.id}
                className="overflow-hidden rounded-lg border border-separator bg-surface-secondary/60"
              >
                <div className="relative aspect-square bg-surface">
                  <Image
                    fill
                    unoptimized
                    alt={item.file.name}
                    className="object-cover"
                    sizes="(max-width: 640px) 45vw, 180px"
                    src={item.preview}
                  />
                  <span className="absolute left-1.5 top-1.5 rounded-full border border-separator bg-background/90 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-foreground shadow-surface backdrop-blur">
                    {index + 1}
                  </span>
                  <button
                    aria-label={`Remove ${item.file.name}`}
                    className="absolute right-1.5 top-1.5 inline-flex h-6 w-6 items-center justify-center rounded-full border border-separator bg-background/90 text-xs font-semibold text-foreground shadow-surface backdrop-blur transition-colors hover:border-danger hover:bg-danger-soft hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-focus"
                    type="button"
                    onClick={() => removeAt(index)}
                  >
                    ✕
                  </button>
                </div>
                <div className="flex flex-col gap-0.5 p-2">
                  <p
                    className="truncate text-[11px] font-medium"
                    title={item.file.name}
                  >
                    {item.file.name}
                  </p>
                  <p className="text-[10px] text-muted">
                    {formatFileSize(item.file.size)}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
