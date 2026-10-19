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
  recommendedPrice: number | null;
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
  price: number | null;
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

const inputClass = "number-input";

const selectClass = "select-base";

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
  const manualLayout = React.useRef(false);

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
    if (!product.imageUrl) return;

    setStatus(null);

    if (selectedIds.includes(product.id)) {
      setSelectedIds((current) => current.filter((id) => id !== product.id));

      if (!manualLayout.current && selectedIds.length - 1 <= 1) {
        setLayout("single");
      }

      return;
    }

    setPrices((current) =>
      current[product.id] != null
        ? current
        : {
            ...current,
            [product.id]:
              product.recommendedPrice == null
                ? ""
                : String(product.recommendedPrice),
          },
    );
    setSelectedIds((current) => [...current, product.id]);

    if (!manualLayout.current && selectedIds.length + 1 >= 2) {
      setLayout("collage");
    }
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
    <div className="ambient-glow flex flex-col gap-7 py-10 lg:py-12">
      <div className="reveal">
        <p className="eyebrow">Studio / Export</p>
        <h1 className="page-title mt-2">Image Studio</h1>
        <p className="page-subtitle mt-2">
          Pick products, set the customer price, preview and export.
        </p>
      </div>

      <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_22rem]">
        <div className="flex flex-col gap-5">
          <section className="panel panel-pad reveal reveal-delay-1 flex flex-col gap-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow">01 / Select</p>
                <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
                  Choose products
                </h2>
              </div>
              {selectedIds.length > 0 ? (
                <Button
                  size="sm"
                  variant="ghost"
                  onPress={() => {
                    setSelectedIds([]);
                    setPrices({});
                    manualLayout.current = false;
                    setLayout("single");
                  }}
                >
                  Clear
                </Button>
              ) : null}
            </div>

            <TextField className="flex flex-col gap-2" name="studio-search">
              <Label className="mono-label">Search</Label>
              <Input
                placeholder="Product or brand"
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
            </TextField>

            <ul className="grid max-h-72 grid-cols-1 gap-2 overflow-y-auto pr-1 sm:grid-cols-2">
              {visibleProducts.map((product) => {
                const selectedIndex = selectedIds.indexOf(product.id);
                const selectable = Boolean(product.imageUrl);

                return (
                  <li key={product.id}>
                    <button
                      className={`flex w-full items-center gap-3 rounded-lg border p-2 text-left transition-colors ${
                        selectedIndex >= 0
                          ? "border-accent bg-accent-soft"
                          : "border-separator hover:border-accent-strong hover:bg-surface-secondary"
                      } ${selectable ? "" : "cursor-not-allowed opacity-50 hover:border-separator hover:bg-transparent"}`}
                      disabled={!selectable}
                      type="button"
                      onClick={() => toggleProduct(product)}
                    >
                      <span className="relative h-10 w-10 shrink-0 overflow-hidden rounded-md bg-surface-secondary">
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
                        <span className="block truncate font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                          {product.brand ?? "Unbranded"}
                        </span>
                      </span>
                      {selectable && selectedIndex >= 0 ? (
                        <span className="shrink-0 rounded-full bg-accent px-2 py-0.5 font-mono text-xs font-semibold text-accent-foreground">
                          {selectedIndex + 1}
                        </span>
                      ) : null}
                      {selectable ? null : (
                        <span className="shrink-0 font-mono text-[9px] font-semibold uppercase tracking-[0.1em] text-muted">
                          No image
                        </span>
                      )}
                    </button>
                  </li>
                );
              })}
              {visibleProducts.length === 0 ? (
                <li className="text-sm text-muted">No products found.</li>
              ) : null}
            </ul>
          </section>

          <section className="panel panel-pad reveal reveal-delay-2 flex flex-col gap-4">
            <div>
              <p className="eyebrow">02 / Price</p>
              <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
                Customer price
              </h2>
            </div>
            <p className="text-sm leading-6 text-muted">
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
                      <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        rec. {formatMoney(product.recommendedPrice)}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className="panel panel-pad reveal reveal-delay-3 flex flex-col gap-4">
            <div>
              <p className="eyebrow">03 / Layout</p>
              <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
                Composition
              </h2>
            </div>

            <div className="flex flex-wrap gap-4">
              <label className="flex min-w-40 flex-1 flex-col gap-2">
                <span className="mono-label">Composition</span>
                <select
                  className={selectClass}
                  value={layout}
                  onChange={(event) => {
                    manualLayout.current = true;
                    setLayout(event.target.value as Layout);
                  }}
                >
                  <option value="single">Single product</option>
                  <option value="collage">Collage</option>
                </select>
              </label>

              <label className="flex min-w-40 flex-1 flex-col gap-2">
                <span className="mono-label">Format</span>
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

            <TextField className="flex flex-col gap-2" name="studio-footer">
              <Label className="mono-label">
                Footer text (store name / promo, optional)
              </Label>
              <Input
                placeholder="e.g. Order on 01XXXXXXXXX"
                value={footer}
                onChange={(event) => setFooter(event.target.value)}
              />
            </TextField>
          </section>
        </div>

        <section className="panel panel-pad flex flex-col gap-4 self-start lg:sticky lg:top-24">
          <div>
            <p className="eyebrow">Output</p>
            <h2 className="mt-1 text-lg font-medium tracking-[-0.02em]">
              Preview
            </h2>
          </div>

          <div
            className="overflow-hidden rounded-lg border border-separator bg-surface"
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

          {layout === "single" && selectedItems.length > 1 ? (
            <p className="text-xs text-muted">
              Single layout shows the first product only. Switch Composition to
              Collage to show all selected products.
            </p>
          ) : null}

          <div className="flex flex-wrap gap-2">
            <Button
              className="rounded-full"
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
            <p
              className="rounded-lg border border-separator bg-surface-secondary px-3 py-2 text-xs text-muted"
              role="status"
            >
              {status}
            </p>
          ) : null}

          <p className="rounded-lg border border-accent/30 bg-accent-soft px-3 py-2 font-mono text-[10px] font-semibold uppercase leading-5 tracking-[0.08em] text-accent-soft-foreground">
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
        {item.price != null ? (
          <p className="mt-8 text-7xl font-bold tabular-nums">
            {formatMoney(item.price)}
          </p>
        ) : null}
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
                {item.price != null ? (
                  <p className="mt-4 text-5xl font-bold tabular-nums">
                    {formatMoney(item.price)}
                  </p>
                ) : null}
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
                {item.price != null ? (
                  <p className="mt-2 text-5xl font-bold tabular-nums">
                    {formatMoney(item.price)}
                  </p>
                ) : null}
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
