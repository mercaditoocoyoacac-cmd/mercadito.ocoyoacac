"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { formatMoney } from "@/lib/format";
import {
  ComboForm,
  type ComboAdminProduct,
  type ComboAdminRecord,
} from "@/components/admin/combos/ComboForm";

type Store = { id: string; name: string };

export default function AdminCombosPage() {
  const [stores, setStores] = useState<Store[]>([]);
  const [storeId, setStoreId] = useState("");
  const [combos, setCombos] = useState<ComboAdminRecord[]>([]);
  const [products, setProducts] = useState<ComboAdminProduct[]>([]);
  const [loading, setLoading] = useState(false);
  const [editing, setEditing] = useState<ComboAdminRecord | "new" | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/stores")
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) setStores(data.stores);
      })
      .catch(() => {});
  }, []);

  function load(id: string) {
    if (!id) {
      setCombos([]);
      setProducts([]);
      return;
    }
    setLoading(true);
    fetch(`/api/admin/combos?storeId=${encodeURIComponent(id)}`)
      .then((r) => r.json())
      .then((data) => {
        if (data.ok) {
          setCombos(data.combos);
          setProducts(data.products);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }

  function selectStore(id: string) {
    setStoreId(id);
    setEditing(null);
    setMessage(null);
    load(id);
  }

  async function toggleActive(combo: ComboAdminRecord) {
    setTogglingId(combo.id);
    setMessage(null);
    const res = await fetch(`/api/admin/combos/${combo.id}`, {
      method: "PUT",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({
        storeId,
        name: combo.name,
        description: combo.description,
        priceCents: combo.priceCents,
        imageUrl: combo.imageUrl,
        isActive: !combo.isActive,
        steps: combo.steps.map((step) => ({
          id: step.id,
          title: step.title,
          required: step.required,
          options: step.options.map((o) => ({ id: o.id, productId: o.productId, variantId: o.variantId, extraCents: o.extraCents })),
        })),
      }),
    });
    const data = await res.json().catch(() => null);
    setTogglingId(null);
    if (!res.ok || !data?.ok) {
      setMessage(data?.error ?? "No se pudo cambiar el estado del combo.");
      return;
    }
    load(storeId);
  }

  return (
    <div className="mx-auto w-full max-w-5xl px-4 py-8 space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Combos</h1>
          <p className="mt-1 text-sm text-[color:var(--muted)]">
            Arma combos con pasos y opciones de los productos de cada tienda.
          </p>
        </div>
        <div className="w-full sm:w-72">
          <label htmlFor="combo-store" className="mb-1 block text-sm font-medium">Tienda</label>
          <select
            id="combo-store"
            className="w-full min-h-11 rounded-xl border border-[var(--border)] bg-[var(--card-bg)] px-3 py-2.5 text-sm outline-none focus:border-[var(--accent)]"
            value={storeId}
            onChange={(e) => selectStore(e.target.value)}
          >
            <option value="">Elige una tienda</option>
            {stores.map((s) => (
              <option key={s.id} value={s.id}>{s.name}</option>
            ))}
          </select>
        </div>
      </header>

      {message ? (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{message}</p>
      ) : null}

      {!storeId ? (
        <p className="rounded-2xl border border-dashed border-[var(--border)] p-8 text-center text-sm text-[color:var(--muted)]">
          Elige una tienda para ver y crear sus combos.
        </p>
      ) : editing ? (
        <section aria-labelledby="combo-form-title" className="rounded-3xl border border-[var(--border)] bg-[var(--card-bg)] p-6">
          <h2 id="combo-form-title" className="mb-6 text-lg font-semibold">
            {editing === "new" ? "Nuevo combo" : `Editar: ${editing.name}`}
          </h2>
          <ComboForm
            key={editing === "new" ? "new" : editing.id}
            storeId={storeId}
            products={products}
            initial={editing === "new" ? null : editing}
            onCancel={() => setEditing(null)}
            onSaved={() => {
              setEditing(null);
              setMessage("Combo guardado.");
              load(storeId);
            }}
          />
        </section>
      ) : (
        <section aria-labelledby="combo-list-title" className="space-y-4">
          <div className="flex items-center justify-between gap-3">
            <h2 id="combo-list-title" className="text-base font-semibold">
              {loading ? "Cargando combos..." : `${combos.length} ${combos.length === 1 ? "combo" : "combos"}`}
            </h2>
            <button
              type="button"
              className="min-h-11 rounded-xl bg-[var(--accent)] px-5 py-2 text-sm font-semibold text-[var(--on-accent)] hover:bg-[var(--accent-hover)] disabled:opacity-50"
              disabled={products.length === 0}
              onClick={() => setEditing("new")}
            >
              Nuevo combo
            </button>
          </div>
          {products.length === 0 && !loading ? (
            <p className="text-sm text-[color:var(--muted)]">
              Esta tienda no tiene productos activos para usar como opciones. Agrega productos primero.
            </p>
          ) : null}

          <ul className="space-y-3">
            {combos.map((combo) => (
              <li key={combo.id} className="flex flex-wrap items-center gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-4">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--surface)]">
                  {combo.imageUrl ? (
                    <Image src={combo.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                  ) : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{combo.name}</p>
                  <p className="text-sm text-[color:var(--muted)]">
                    {formatMoney(combo.priceCents)} · {combo.steps.length} {combo.steps.length === 1 ? "paso" : "pasos"}
                  </p>
                </div>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${combo.isActive ? "bg-[var(--accent-soft)] text-[var(--accent-strong)]" : "bg-[var(--surface)] text-[color:var(--muted)]"}`}>
                  {combo.isActive ? "Activo" : "Inactivo"}
                </span>
                <div className="flex gap-2">
                  <button type="button" className="min-h-11 rounded-xl border border-[var(--border)] px-4 text-sm font-medium hover:bg-[var(--accent-soft)]" onClick={() => setEditing(combo)}>
                    Editar
                  </button>
                  <button type="button" className="min-h-11 rounded-xl border border-[var(--border)] px-4 text-sm font-medium hover:bg-[var(--accent-soft)] disabled:opacity-50" disabled={togglingId === combo.id} onClick={() => toggleActive(combo)}>
                    {combo.isActive ? "Desactivar" : "Activar"}
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
