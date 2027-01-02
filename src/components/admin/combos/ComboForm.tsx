"use client";

import { useState } from "react";
import Image from "next/image";

export type ComboAdminProduct = {
  id: string;
  name: string;
  variants: Array<{ id: string; name: string; priceCents: number }>;
};

export type ComboAdminOption = {
  id?: string;
  productId: string;
  variantId: string | null;
  extraCents: number;
  label: string;
};

export type ComboAdminStep = {
  id?: string;
  title: string;
  required: boolean;
  options: ComboAdminOption[];
};

export type ComboAdminRecord = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  imageUrl: string | null;
  isActive: boolean;
  steps: ComboAdminStep[];
};

type DraftOption = { key: string; id?: string; productId: string; variantId: string; extraPesos: string };
type DraftStep = { key: string; id?: string; title: string; required: boolean; options: DraftOption[] };

type Draft = {
  name: string;
  description: string;
  pricePesos: string;
  imageUrl: string | null;
  isActive: boolean;
  steps: DraftStep[];
};

const field =
  "w-full rounded-xl border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2.5 text-sm text-[color:var(--foreground)] outline-none focus:border-[var(--accent)] focus-visible:ring-2 focus-visible:ring-[var(--accent)]/40";
const label = "mb-1 block text-sm font-medium";
const btn =
  "min-h-11 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] px-4 py-2 text-sm font-medium transition-colors hover:bg-[var(--accent-soft)] disabled:opacity-50";
const btnPrimary =
  "min-h-11 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)] disabled:opacity-50";

let keySeed = 0;
function nextKey() {
  keySeed += 1;
  return `k${Date.now().toString(36)}${keySeed}`;
}

function centsToPesos(cents: number) {
  return (cents / 100).toFixed(2);
}

function emptyOption(): DraftOption {
  return { key: nextKey(), productId: "", variantId: "", extraPesos: "0.00" };
}

function emptyStep(): DraftStep {
  return { key: nextKey(), title: "", required: true, options: [emptyOption()] };
}

export function draftFromRecord(combo: ComboAdminRecord | null): Draft {
  if (!combo) {
    return { name: "", description: "", pricePesos: "", imageUrl: null, isActive: true, steps: [emptyStep()] };
  }
  return {
    name: combo.name,
    description: combo.description ?? "",
    pricePesos: centsToPesos(combo.priceCents),
    imageUrl: combo.imageUrl,
    isActive: combo.isActive,
    steps: combo.steps.map((step) => ({
      key: nextKey(),
      id: step.id,
      title: step.title,
      required: step.required,
      options: step.options.map((option) => ({
        key: nextKey(),
        id: option.id,
        productId: option.productId,
        variantId: option.variantId ?? "",
        extraPesos: centsToPesos(option.extraCents),
      })),
    })),
  };
}

function toPayload(draft: Draft, storeId: string, products: ComboAdminProduct[]) {
  const priceCents = Math.round(Number(draft.pricePesos) * 100);
  return {
    storeId,
    name: draft.name.trim(),
    description: draft.description.trim() || null,
    priceCents,
    imageUrl: draft.imageUrl,
    isActive: draft.isActive,
    steps: draft.steps.map((step) => ({
      id: step.id,
      title: step.title.trim(),
      required: step.required,
      options: step.options.map((option) => {
        const product = products.find((p) => p.id === option.productId);
        const hasVariants = Boolean(product && product.variants.length > 0);
        return {
          id: option.id,
          productId: option.productId,
          variantId: hasVariants ? option.variantId || null : null,
          extraCents: Math.round(Math.max(0, Number(option.extraPesos) || 0) * 100),
        };
      }),
    })),
  };
}

function isDraftValid(draft: Draft) {
  if (draft.name.trim().length < 3) return false;
  if (!(Number(draft.pricePesos) > 0)) return false;
  if (draft.steps.length === 0) return false;
  return draft.steps.every(
    (step) =>
      step.title.trim().length >= 3 &&
      step.options.length > 0 &&
      step.options.every((option) => option.productId !== ""),
  );
}

export function ComboForm({
  storeId,
  products,
  initial,
  onSaved,
  onCancel,
}: {
  storeId: string;
  products: ComboAdminProduct[];
  initial: ComboAdminRecord | null;
  onSaved: () => void;
  onCancel: () => void;
}) {
  const [draft, setDraft] = useState<Draft>(() => draftFromRecord(initial));
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const update = (patch: Partial<Draft>) => setDraft((prev) => ({ ...prev, ...patch }));

  function updateStep(key: string, patch: Partial<DraftStep>) {
    setDraft((prev) => ({ ...prev, steps: prev.steps.map((s) => (s.key === key ? { ...s, ...patch } : s)) }));
  }

  function moveStep(index: number, delta: number) {
    setDraft((prev) => {
      const target = index + delta;
      if (target < 0 || target >= prev.steps.length) return prev;
      const steps = [...prev.steps];
      [steps[index], steps[target]] = [steps[target], steps[index]];
      return { ...prev, steps };
    });
  }

  function updateOption(stepKey: string, optionKey: string, patch: Partial<DraftOption>) {
    setDraft((prev) => ({
      ...prev,
      steps: prev.steps.map((s) =>
        s.key !== stepKey
          ? s
          : { ...s, options: s.options.map((o) => (o.key === optionKey ? { ...o, ...patch } : o)) },
      ),
    }));
  }

  async function uploadImage(file: File) {
    setUploading(true);
    setError(null);
    const formData = new FormData();
    formData.append("file", file);
    const res = await fetch("/api/upload", { method: "POST", body: formData });
    const data = await res.json().catch(() => null);
    setUploading(false);
    if (!res.ok || !data?.ok) {
      setError(data?.error ?? "No se pudo subir la imagen.");
      return;
    }
    update({ imageUrl: data.url });
  }

  async function save() {
    setSaving(true);
    setError(null);
    const url = initial ? `/api/admin/combos/${initial.id}` : "/api/admin/combos";
    const res = await fetch(url, {
      method: initial ? "PUT" : "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify(toPayload(draft, storeId, products)),
    });
    const data = await res.json().catch(() => null);
    setSaving(false);
    if (!res.ok || !data?.ok) {
      setError(data?.error ?? "No se pudo guardar el combo.");
      return;
    }
    onSaved();
  }

  const valid = isDraftValid(draft);

  return (
    <form
      className="space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        if (valid && !saving) save();
      }}
    >
      <fieldset className="grid gap-4 sm:grid-cols-2">
        <legend className="mb-3 text-base font-semibold">Datos del combo</legend>
        <div className="sm:col-span-2">
          <label htmlFor="combo-name" className={label}>Nombre</label>
          <input id="combo-name" className={field} value={draft.name} onChange={(e) => update({ name: e.target.value })} placeholder="Combo Dúo" maxLength={120} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="combo-description" className={label}>Descripción corta</label>
          <input id="combo-description" className={field} value={draft.description} onChange={(e) => update({ description: e.target.value })} placeholder="Dos banderillas y un snack" maxLength={300} />
        </div>
        <div>
          <label htmlFor="combo-price" className={label}>Precio base (MXN)</label>
          <input id="combo-price" type="number" min={1} step="0.01" inputMode="decimal" className={field} value={draft.pricePesos} onChange={(e) => update({ pricePesos: e.target.value })} placeholder="149.00" />
        </div>
        <div>
          <span className={label}>Estado</span>
          <label className="flex min-h-11 items-center gap-3 text-sm">
            <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={draft.isActive} onChange={(e) => update({ isActive: e.target.checked })} />
            {draft.isActive ? "Activo (visible en la tienda)" : "Inactivo (oculto)"}
          </label>
        </div>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
          {draft.imageUrl ? (
            <div className="relative h-24 w-24 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)]">
              <Image src={draft.imageUrl} alt="Imagen del combo" fill sizes="96px" className="object-cover" />
            </div>
          ) : null}
          <label className={`${btn} cursor-pointer ${uploading ? "pointer-events-none opacity-60" : ""}`}>
            {uploading ? "Subiendo..." : draft.imageUrl ? "Cambiar imagen" : "Elegir imagen"}
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              disabled={uploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (file) uploadImage(file);
              }}
            />
          </label>
          {draft.imageUrl ? (
            <button type="button" className={btn} onClick={() => update({ imageUrl: null })}>
              Quitar imagen
            </button>
          ) : null}
        </div>
      </fieldset>

      <section aria-labelledby="combo-steps-title" className="space-y-4">
        <div className="flex items-center justify-between gap-3">
          <h3 id="combo-steps-title" className="text-base font-semibold">Pasos del combo</h3>
          <button type="button" className={btn} onClick={() => update({ steps: [...draft.steps, emptyStep()] })}>
            Agregar paso
          </button>
        </div>

        {draft.steps.map((step, stepIndex) => (
          <div key={step.key} className="rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-4 space-y-4">
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[200px] flex-1">
                <label htmlFor={`step-title-${step.key}`} className={label}>Título del paso {stepIndex + 1}</label>
                <input id={`step-title-${step.key}`} className={field} value={step.title} onChange={(e) => updateStep(step.key, { title: e.target.value })} placeholder="Paso 1: Elige tu banderilla" maxLength={120} />
              </div>
              <label className="flex min-h-11 items-center gap-2 text-sm">
                <input type="checkbox" className="h-5 w-5 accent-[var(--accent)]" checked={step.required} onChange={(e) => updateStep(step.key, { required: e.target.checked })} />
                Obligatorio
              </label>
              <div className="flex gap-2">
                <button type="button" className={btn} onClick={() => moveStep(stepIndex, -1)} disabled={stepIndex === 0} aria-label={`Subir paso ${stepIndex + 1}`}>Subir</button>
                <button type="button" className={btn} onClick={() => moveStep(stepIndex, 1)} disabled={stepIndex === draft.steps.length - 1} aria-label={`Bajar paso ${stepIndex + 1}`}>Bajar</button>
                <button type="button" className={btn} onClick={() => update({ steps: draft.steps.filter((s) => s.key !== step.key) })} disabled={draft.steps.length === 1} aria-label={`Eliminar paso ${stepIndex + 1}`}>Eliminar</button>
              </div>
            </div>

            <ul className="space-y-3">
              {step.options.map((option, optionIndex) => {
                const product = products.find((p) => p.id === option.productId);
                return (
                  <li key={option.key} className="grid gap-3 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] p-3 sm:grid-cols-[1fr_1fr_140px_auto] sm:items-end">
                    <div>
                      <label htmlFor={`opt-prod-${option.key}`} className={label}>Producto de la tienda</label>
                      <select id={`opt-prod-${option.key}`} className={field} value={option.productId} onChange={(e) => updateOption(step.key, option.key, { productId: e.target.value, variantId: "" })}>
                        <option value="">Elige un producto</option>
                        {products.map((p) => (
                          <option key={p.id} value={p.id}>{p.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`opt-var-${option.key}`} className={label}>Variante</label>
                      <select id={`opt-var-${option.key}`} className={field} value={option.variantId} disabled={!product || product.variants.length === 0} onChange={(e) => updateOption(step.key, option.key, { variantId: e.target.value })}>
                        <option value="">{product && product.variants.length > 0 ? "Elige una variante" : "Sin variantes"}</option>
                        {product?.variants.map((v) => (
                          <option key={v.id} value={v.id}>{v.name}</option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label htmlFor={`opt-extra-${option.key}`} className={label}>Precio extra (MXN)</label>
                      <input id={`opt-extra-${option.key}`} type="number" min={0} step="0.01" inputMode="decimal" className={field} value={option.extraPesos} onChange={(e) => updateOption(step.key, option.key, { extraPesos: e.target.value })} />
                    </div>
                    <button type="button" className={btn} disabled={step.options.length === 1} onClick={() => updateStep(step.key, { options: step.options.filter((o) => o.key !== option.key) })} aria-label={`Quitar opción ${optionIndex + 1} del paso ${stepIndex + 1}`}>
                      Quitar
                    </button>
                  </li>
                );
              })}
            </ul>

            <button type="button" className={btn} onClick={() => updateStep(step.key, { options: [...step.options, emptyOption()] })}>
              Agregar opción
            </button>
          </div>
        ))}
      </section>

      {error ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
      ) : null}

      <div className="flex flex-wrap items-center justify-end gap-3">
        <button type="button" className={btn} onClick={onCancel}>Cancelar</button>
        <button type="submit" className={btnPrimary} disabled={!valid || saving || uploading}>
          {saving ? "Guardando..." : initial ? "Guardar cambios" : "Crear combo"}
        </button>
      </div>
      {!valid ? (
        <p className="text-right text-xs text-[color:var(--muted)]">
          Completa el nombre, el precio, el título de cada paso y un producto en cada opción.
        </p>
      ) : null}
    </form>
  );
}
