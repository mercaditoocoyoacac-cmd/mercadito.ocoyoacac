
import { useRef, useState } from "react";







export interface Store {
  id: string;
  name: string;
  slug: string;
}

export interface Variant {
  id?: string;
  name: string;
  priceCents: number;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  isActive: boolean;
  imageUrl: string | null;
  sku: string | null;
  stock: number;
  isUnavailable: boolean;
  sellByWeight: boolean;
  minWeightGrams?: number | null;
  maxWeightGrams?: number | null;
  sortOrder: number;
  variants: Variant[];
}

export interface ProductFormData {
  name: string;
  price: string;
  description: string;
  imageUrl: string;
  sku: string;
  stock: string;
  isActive: boolean;
  sellByWeight: boolean;
  minWeightGrams: string;
  maxWeightGrams: string;
  variants?: { id?: string; name: string; price: string }[];
}

export function ProductForm({
  initial,
  onSave,
  onCancel,
}: {
  initial: ProductFormData | null;
  onSave: (data: ProductFormData & { variants: { id?: string; name: string; price: string }[] }) => Promise<void>;
  onCancel: () => void;
}) {
  const [name, setName] = useState(initial?.name ?? "");
  const [price, setPrice] = useState(initial?.price ?? "0");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl ?? "");
  const [sku, setSku] = useState(initial?.sku ?? "");
  const [stock, setStock] = useState(initial?.stock ?? "");
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [sellByWeight, setSellByWeight] = useState(initial?.sellByWeight ?? false);
  const [minWeightGrams, setMinWeightGrams] = useState(initial?.minWeightGrams ?? "100");
  const [maxWeightGrams, setMaxWeightGrams] = useState(initial?.maxWeightGrams ?? "5000");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showAdvanced, setShowAdvanced] = useState(() => (initial?.variants?.length ?? 0) > 0);
  const [variants, setVariants] = useState<{ key: string; id?: string; name: string; price: string }[]>(() =>
    (initial?.variants ?? []).map((v) => ({ key: v.id ?? crypto.randomUUID(), id: v.id, name: v.name, price: v.price })),
  );
  const fileInputRef = useRef<HTMLInputElement>(null);

  function addVariant() {
    setVariants([...variants, { key: crypto.randomUUID(), name: "", price: "0" }]);
  }
  function updateVariant(key: string, field: "name" | "price", value: string) {
    setVariants(variants.map((v) => (v.key === key ? { ...v, [field]: value } : v)));
  }
  function removeVariant(key: string) {
    setVariants(variants.filter((v) => v.key !== key));
  }

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = "";
    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json();
    setUploading(false);
    if (!res.ok || !data.ok) {
      setError(data.error ?? "Error al subir imagen.");
      return;
    }
    setImageUrl(data.url);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const priceNumber = Number(price);
    if (!Number.isFinite(priceNumber) || priceNumber <= 0) {
      setError("El precio debe ser mayor a 0.");
      return;
    }
    setSaving(true);
    setError(null);
    const variantsPayload = variants
      .filter((v) => v.name.trim())
      .map((v, i) => ({ id: v.id, name: v.name.trim(), price: v.price, sortOrder: i }));
    // Map back with key removed for the parent
    await onSave({
      name, price, description, imageUrl, sku, stock, isActive,
      sellByWeight, minWeightGrams, maxWeightGrams,
      variants: variantsPayload,
    });
    setSaving(false);
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <label className="block">
        <div className="text-sm font-medium">Nombre del producto</div>
        <input value={name} onChange={(e) => setName(e.target.value)} required
          className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          placeholder="Ej: Concha de vainilla" />
      </label>

      <label className="block">
        <div className="text-sm font-medium">Precio {sellByWeight ? "por kg (MXN)" : "(MXN)"}</div>
        <input value={price} onChange={(e) => setPrice(e.target.value)} required inputMode="decimal"
          className="mt-1 w-full rounded-md border border-[var(--border)] bg-transparent px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
          placeholder={sellByWeight ? "Ej: 150.00 (precio por kg)" : "Ej: 25.00"} />
      </label>

      <div className="flex items-center gap-2">
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={isActive} onChange={(e) => setIsActive(e.target.checked)}
            className="rounded border-[var(--border)]" />
          <span className="text-sm">Producto activo</span>
        </label>
      </div>

      <div className="flex items-center gap-2">
        <input type="checkbox" id="sellByWeight" checked={sellByWeight}
          onChange={(e) => setSellByWeight(e.target.checked)}
          className="rounded border-[var(--border)]" />
        <label htmlFor="sellByWeight" className="text-sm cursor-pointer">
          Venta por peso / gramo
        </label>
      </div>

      {sellByWeight && (
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block">
            <div className="text-sm font-medium">Peso mínimo (gramos)</div>
            <input value={minWeightGrams} onChange={(e) => setMinWeightGrams(e.target.value)} inputMode="numeric"
              className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
              placeholder="Ej: 100" />
          </label>
          <label className="block">
            <div className="text-sm font-medium">Peso máximo (gramos)</div>
            <input value={maxWeightGrams} onChange={(e) => setMaxWeightGrams(e.target.value)} inputMode="numeric"
              className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
              placeholder="Ej: 5000" />
          </label>
        </div>
      )}

      <button type="button" onClick={() => setShowAdvanced(!showAdvanced)}
        className="flex w-full items-center justify-center gap-2 rounded-md border border-dashed border-[var(--border)] px-4 py-2 text-sm text-[color:var(--muted)] hover:border-[var(--accent)] hover:text-[var(--accent-strong)]">
        <svg aria-hidden="true" className={`h-4 w-4 transition-transform ${showAdvanced ? "rotate-90" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
        </svg>
        {showAdvanced ? "Ocultar opciones avanzadas" : "Mostrar más opciones (imagen, código, inventario, variantes)"}
      </button>

      {showAdvanced && (
        <div className="space-y-4 rounded-lg border border-[var(--border)] bg-[var(--accent-soft)]/30 p-4">
          <div className="space-y-2">
            <div className="text-sm font-medium">Imagen del producto</div>
            <div className="flex items-center gap-4">
              <input aria-label="Imagen del producto" ref={fileInputRef} type="file" accept="image/jpeg,image/png,image/webp,image/gif"
                onChange={handleFileChange} className="hidden" />
              <button type="button" onClick={() => fileInputRef.current?.click()}
                disabled={uploading}
                className="rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-medium hover:bg-[var(--accent-soft)] disabled:opacity-60">
                {uploading ? "Subiendo..." : "Elegir imagen"}
              </button>
              {imageUrl && (
                <div className="relative h-16 w-16 overflow-hidden rounded-md border border-[var(--border)]">
                  <img src={imageUrl} alt="Vista previa" className="h-full w-full object-cover" />
                  <button type="button" onClick={() => setImageUrl("")}
                    className="absolute inset-0 flex items-center justify-center bg-black/50 text-white opacity-0 hover:opacity-100">×</button>
                </div>
              )}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block">
              <div className="text-sm font-medium">SKU / Código (opcional)</div>
              <input value={sku} onChange={(e) => setSku(e.target.value)}
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2 text-sm font-mono outline-none focus:border-[var(--accent)]"
                placeholder="Ej: CON-001" />
            </label>
            <label className="block">
              <div className="text-sm font-medium">Existencias</div>
              <input value={stock} onChange={(e) => setStock(e.target.value)} inputMode="numeric"
                className="mt-1 w-full rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
                placeholder="Vacío = sin control" />
            </label>
          </div>

          <label className="block">
            <div className="text-sm font-medium">Descripción (opcional)</div>
            <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={3}
              className="mt-1 w-full resize-none rounded-md border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2 text-sm outline-none focus:border-[var(--accent)]"
              placeholder="Ej: Concha de vainilla espolvoreada con azúcar, 80g" />
          </label>

          <div className="border-t border-[var(--border)] pt-4">
            <div className="flex items-center justify-between">
              <div className="text-sm font-medium">Variantes</div>
              <button type="button" onClick={addVariant}
                className="text-xs text-[var(--accent-strong)] hover:underline">+ Agregar variante</button>
            </div>
            {variants.length === 0 && (
              <p className="mt-2 text-xs text-[color:var(--muted)]">Sin variantes. El producto se venderá tal cual.</p>
            )}
            <div className="mt-2 space-y-2">
              {variants.map((v) => (
                <div key={v.key} className="flex items-start gap-2 rounded-md border border-[var(--border)] bg-[var(--card-bg)] p-2">
                  <div className="flex-1">
                    <input aria-label="Ej: Clásica" value={v.name} onChange={(e) => updateVariant(v.key, "name", e.target.value)}
                      placeholder="Ej: Clásica"
                      className="w-full border-b border-transparent bg-transparent px-1 py-1 text-sm outline-none focus:border-[var(--accent)]" />
                  </div>
                  <div className="w-24">
                    <input aria-label="Precio" value={v.price} onChange={(e) => updateVariant(v.key, "price", e.target.value)} inputMode="decimal"
                      placeholder="Precio"
                      className="w-full border-b border-transparent bg-transparent px-1 py-1 text-sm outline-none focus:border-[var(--accent)]" />
                  </div>
                  <button type="button" onClick={() => removeVariant(v.key)}
                    className="shrink-0 rounded p-1 text-xs text-red-500 hover:bg-red-50">×</button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-sm text-red-700">{error}</div>
      )}

      <div className="flex gap-3">
        <button type="button" onClick={onCancel}
          className="flex-1 rounded-md border border-[var(--border)] px-4 py-2 text-sm font-medium hover:bg-[var(--accent-soft)]">
          Cancelar
        </button>
        <button type="submit" disabled={saving || uploading}
          className="flex-1 rounded-md bg-[var(--accent)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--accent-hover)] disabled:opacity-60">
          {saving ? "Guardando..." : "Guardar"}
        </button>
      </div>
    </form>
  );
}


