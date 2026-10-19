"use client";

import Image from "next/image";
import * as React from "react";
import { toPng } from "html-to-image";
import { Button, Input, Label, TextField } from "@heroui/react";

import { formatMoney } from "@/lib/format";

export interface StudioProduct {
  id: string;
  name: string;
  brand: string | null;
  recommendedPrice: number;
  imageUrl: string | null;
}

/**
 * Privacy allowlist for exports. Only these fields may ever reach the
 * export canvas — never cost, price limits, profit, margin or notes.
 * See mds/init.md §6 (Export Privacy Rules).
 */
interface ExportItem {
  id: string;
  name: string;
  brand: string | null;
  imageUrl: string;
  price: number;
}

type Layout = "single" | "collage";
type Format = "square" | "portrait";

const CANVAS_W = 1080;
const SQUARE_H = 1080;
const PORTRAIT_H = 1350;
const DISPLAY_W = 300;
const SCALE = DISPLAY_W / CANVAS_W;
const COLLAGE_MAX = 4;
// (canvas − 2×96 padding − 64 gap) ÷ 2 columns
const SQUARE_CELL = (CANVAS_W - 192 - 64) / 2;

const inputClass =
  "h-10 w-full rounded-xl border border-separator bg-background px-3 text-sm outline-none focus:border-accent [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none";

const selectClass =
  "h-10 rounded-xl border border-separator bg-background px-3 text-sm outline-none focus:border-accent";

interface ImageStudioProps {
  products: StudioProduct[];
}

export function ImageStudio({ products }: ImageStudioProps) {
  const [query, setQuery] = React.useState("");
  const [selectedIds, setSelectedIds] = React.useState<string[]>([]);
  const [prices, setPrices] = React.useState<Record<string, string>>({});
  const [layout, setLayout] = React.useState<Layout>("single");
  const [format, setFormat] = React.useState<Format>("square");
  const [footer, setFooter] = React.useState("");
  const [status, setStatus] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);

  const previewRef = React.useRef<HTMLDivElement>(null);

  const byId = React.useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products],
  );

  const visibleProducts = React.useMemo(() => {
    const q = query.trim().toLowerCase();

    if (!q) return products;

    return products.filter((product) =>
      [product.name, product.brand ?? ""].some((field) =>
        field.toLowerCase().includes(q),
      ),
    );
  }, [products, query]);

  const resolvePrice = React.useCallback(
    (product: StudioProduct) => {
      const raw = prices[product.id];

      if (raw == null || raw.trim() === "") return product.recommendedPrice;
      const value = Number(raw);

      return Number.isFinite(value) && value >= 0
        ? value
        : product.recommendedPrice;
    },
    [prices],
  );

  const selectedItems: ExportItem[] = React.useMemo(() => {
    const items: ExportItem[] = [];

    for (const id of selectedIds) {
      const product = byId.get(id);

      if (!product || !product.imageUrl) continue;
      items.push({
        id: product.id,
        name: product.name,
        brand: product.brand,
        imageUrl: product.imageUrl,
        price: resolvePrice(product),
      });
    }

    return items;
  }, [selectedIds, byId, resolvePrice]);

  const canvasHeight = format === "square" ? SQUARE_H : PORTRAIT_H;
  const collageItems =
    layout === "collage" ? selectedItems.slice(0, COLLAGE_MAX) : selectedItems;
  const singleItem = selectedItems[0] ?? null;

  const toggleProduct = (product: StudioProduct) => {
    setStatus(null);

    if (selectedIds.includes(product.id)) {
      setSelectedIds((current) => current.filter((id) => id !== product.id));

      return;
    }

    setPrices((current) =>
      current[product.id] != null
        ? current
        : { ...current, [product.id]: String(product.recommendedPrice) },
    );
    setSelectedIds((current) => [...current, product.id]);
  };

  const exportImage = async (mode: "download" | "share") => {
    const node = previewRef.current;

    if (!node || selectedItems.length === 0) {
      setStatus("Select at least one product first.");

      return;
    }

    setBusy(true);
    setStatus("Rendering image…");

    try {
      const previousTransform = node.style.transform;

      node.style.transform = "none";

      let dataUrl: string;

      try {
        dataUrl = await toPng(node, {
          pixelRatio: 1,
          cacheBust: true,
          backgroundColor: "#ffffff",
        });
      } finally {
        node.style.transform = previousTransform;
      }

      const filename = `careskin-${layout}-${format}-${Date.now()}.png`;

      if (mode === "download") {
        const link = document.createElement("a");

        link.download = filename;
        link.href = dataUrl;
        link.click();
        setStatus("Image saved.");
      } else {
        const blob = await (await fetch(dataUrl)).blob();
        const file = new File([blob], filename, { type: "image/png" });

        if (
          typeof navigator !== "undefined" &&
          navigator.canShare &&
          navigator.canShare({ files: [file] })
        ) {
          await navigator.share({ files: [file], title: "Product image" });
          setStatus("Shared.");
        } else {
          const link = document.createElement("a");

          link.download = filename;
          link.href = dataUrl;
          link.click();
          setStatus("Sharing not supported here — image downloaded instead.");
        }
      }
    } catch (error) {
      setStatus(
        `Export failed: ${error instanceof Error ? error.message : "unknown error"}`,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-col gap-6 py-8">
      <div>
        <h1 className="text-2xl font-semibold">Image Studio</h1>
        <p className="text-muted">
          Pick products, set the customer price, preview and export.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[1fr_auto]">
        <div className="flex flex-col gap-6">
          <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-semibold">1. Select products</h2>
              {selectedIds.length > 0 ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => {
                    setSelectedIds([]);
                    setPrices({});
                  }}
                >
                  Clear
                </Button>
              ) : null}
            </div>

            <TextField name="studio-search">
              <Label>Search</Label>
              <Input
                placeholder="Product or brand"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </TextField>

            <ul className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto sm:grid-cols-2">
              {visibleProducts.map((product) => {
                const selectedIndex = selectedIds.indexOf(product.id);

                return (
                  <li key={product.id}>
                    <button
                      className={`flex w-full items-center gap-3 rounded-xl border p-2 text-left transition-colors ${
                        selectedIndex >= 0
                          ? "border-accent bg-accent/10"
                          : "border-separator hover:border-accent/50"
                      }`}
                      type="button"
                      onClick={() => toggleProduct(product)}
                    >
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-lg bg-surface">
                        {product.imageUrl ? (
                          <Image
                            fill
                            unoptimized
                            alt=""
                            className="object-cover"
                            crossOrigin="anonymous"
                            sizes="40px"
                            src={product.imageUrl}
                          />
                        ) : null}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-medium">
                          {product.name}
                        </span>
                        <span className="block truncate text-xs text-muted">
                          {product.brand ?? "Unbranded"}
                        </span>
                      </span>
                      {selectedIndex >= 0 ? (
                        <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 text-xs font-semibold text-background">
                          {selectedIndex + 1}
                        </span>
                      ) : null}
                    </button>
                  </li>
                );
              })}
              {visibleProducts.length === 0 ? (
                <li className="text-sm text-muted">No products found.</li>
              ) : null}
            </ul>
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
            <h2 className="font-semibold">2. Customer price</h2>
            <p className="text-sm text-muted">
              Defaults to the recommended price. Overrides apply to this export
              only — stored prices are never changed.
            </p>

            {selectedItems.length === 0 ? (
              <p className="text-sm text-muted">Nothing selected yet.</p>
            ) : (
              <ul className="flex flex-col gap-3">
                {selectedIds.map((id) => {
                  const product = byId.get(id);

                  if (!product) return null;

                  return (
                    <li
                      key={id}
                      className="flex flex-wrap items-center justify-between gap-3"
                    >
                      <span className="min-w-0 flex-1 truncate text-sm">
                        {product.name}
                      </span>
                      <input
                        aria-label={`Price for ${product.name}`}
                        className={`${inputClass} w-36`}
                        min={0}
                        step="0.01"
                        type="number"
                        value={prices[id] ?? ""}
                        onChange={(event) =>
                          setPrices((current) => ({
                            ...current,
                            [id]: event.target.value,
                          }))
                        }
                      />
                      <span className="text-xs text-muted">
                        rec. {formatMoney(product.recommendedPrice)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
            <h2 className="font-semibold">3. Layout</h2>

            <div className="flex flex-wrap gap-6">
              <label className="flex flex-col gap-1 text-sm">
                <span className="text-muted">Composition</span>
                <select
                  className={selectClass}
                  value={layout}
                  onChange={(event) => setLayout(event.target.value as Layout)}
                >
                  <option value="single">Single product</option>
                  <option value="collage">Collage</option>
                </select>
              </label>

              <label className="flex flex-col gap-1 text-sm">
                <span className="text-muted">Format</span>
                <select
                  className={selectClass}
                  value={format}
                  onChange={(event) => setFormat(event.target.value as Format)}
                >
                  <option value="square">Square (1080 × 1080)</option>
                  <option value="portrait">Portrait (1080 × 1350)</option>
                </select>
              </label>
            </div>

            <TextField name="studio-footer">
              <Label>Footer text (store name / promo, optional)</Label>
              <Input
                placeholder="e.g. Order on 01XXXXXXXXX"
                value={footer}
                onChange={(event) => setFooter(event.target.value)}
              />
            </TextField>
          </section>
        </div>

        <section className="flex flex-col gap-4 rounded-2xl border border-separator p-4 sm:p-6">
          <h2 className="font-semibold">Preview</h2>

          <div
            className="overflow-hidden rounded-xl border border-separator bg-surface"
            style={{ width: DISPLAY_W, height: canvasHeight * SCALE }}
          >
            <div
              ref={previewRef}
              className="relative flex flex-col overflow-hidden bg-white font-sans text-black"
              style={{
                width: CANVAS_W,
                height: canvasHeight,
                transform: `scale(${SCALE})`,
                transformOrigin: "top left",
              }}
            >
              {selectedItems.length === 0 ? (
                <div className="flex h-full w-full flex-col items-center justify-center gap-6 px-24 text-center text-neutral-400">
                  <p className="text-4xl">careSkin</p>
                  <p className="text-2xl">Select products to preview</p>
                </div>
              ) : layout === "single" && singleItem ? (
                <SinglePreview footer={footer} item={singleItem} />
              ) : (
                <CollagePreview
                  footer={footer}
                  format={format}
                  items={collageItems}
                />
              )}
            </div>
          </div>

          {layout === "collage" && selectedItems.length > COLLAGE_MAX ? (
            <p className="text-xs text-muted">
              Collage shows the first {COLLAGE_MAX} selected products.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              isDisabled={busy || selectedItems.length === 0}
              onPress={() => void exportImage("download")}
            >
              {busy ? "Working…" : "Download PNG"}
            </Button>
            <Button
              isDisabled={busy || selectedItems.length === 0}
              variant="secondary"
              onPress={() => void exportImage("share")}
            >
              Share
            </Button>
          </div>

          {status ? (
            <p className="text-sm text-muted" role="status">
              {status}
            </p>
          ) : null}

          <p className="text-xs text-muted">
            Exports never include buying cost, price limits, profit or margins.
          </p>
        </section>
      </div>
    </div>
  );
}

function SinglePreview({ item, footer }: { item: ExportItem; footer: string }) {
  return (
    <>
      <div className="relative flex-1">
        <Image
          fill
          unoptimized
          alt=""
          className="object-contain"
          crossOrigin="anonymous"
          sizes="1080px"
          src={item.imageUrl}
        />
      </div>
      <div className="px-24 pb-28 text-center">
        {item.brand ? (
          <p className="mb-4 text-3xl uppercase tracking-[0.2em] text-neutral-500">
            {item.brand}
          </p>
        ) : null}
        <p className="text-5xl font-semibold leading-tight">{item.name}</p>
        <p className="mt-8 text-7xl font-bold tabular-nums">
          {formatMoney(item.price)}
        </p>
        {footer ? (
          <p className="mt-8 text-2xl text-neutral-500">{footer}</p>
        ) : null}
      </div>
    </>
  );
}

function CollagePreview({
  items,
  format,
  footer,
}: {
  items: ExportItem[];
  format: Format;
  footer: string;
}) {
  const portrait = format === "portrait";

  return (
    <div className="flex h-full w-full flex-col p-24">
      {portrait ? (
        <div className="flex min-h-0 flex-1 flex-col gap-16">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex min-h-0 flex-1 items-center gap-12"
            >
              <div className="relative h-full w-[300px] shrink-0 overflow-hidden rounded-2xl bg-neutral-100">
                <Image
                  fill
                  unoptimized
                  alt=""
                  className="object-cover"
                  crossOrigin="anonymous"
                  sizes="300px"
                  src={item.imageUrl}
                />
              </div>
              <div className="min-w-0 flex-1 text-left">
                {item.brand ? (
                  <p className="text-2xl uppercase tracking-[0.15em] text-neutral-500">
                    {item.brand}
                  </p>
                ) : null}
                <p className="text-4xl font-semibold leading-tight">
                  {item.name}
                </p>
                <p className="mt-4 text-5xl font-bold tabular-nums">
                  {formatMoney(item.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-16">
          {items.map((item) => (
            <div
              key={item.id}
              className="flex min-h-0 flex-col"
              style={{ height: SQUARE_CELL }}
            >
              <div className="relative min-h-0 flex-1 overflow-hidden rounded-2xl bg-neutral-100">
                <Image
                  fill
                  unoptimized
                  alt=""
                  className="object-cover"
                  crossOrigin="anonymous"
                  sizes="500px"
                  src={item.imageUrl}
                />
              </div>
              <div className="mt-6 text-center">
                <p className="truncate text-4xl font-semibold">
                  {item.brand ? `${item.brand} · ` : ""}
                  {item.name}
                </p>
                <p className="mt-2 text-5xl font-bold tabular-nums">
                  {formatMoney(item.price)}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
      {footer ? (
        <p className="mt-16 shrink-0 text-center text-2xl text-neutral-500">
          {footer}
        </p>
      ) : null}
    </div>
  );
}
