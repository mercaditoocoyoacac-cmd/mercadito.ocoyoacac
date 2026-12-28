"use client";

import Image from "next/image";
import { formatMoney } from "@/lib/format";
import { shimmerBlur } from "@/lib/images";
import type { StorefrontCombo } from "@/components/storefront/ComboBuilderModal";

export function ComboSection({
  combos,
  onOpen,
}: {
  combos: StorefrontCombo[];
  onOpen: (combo: StorefrontCombo) => void;
}) {
  return (
    <section aria-labelledby="tienda-combos" className="mt-8">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 id="tienda-combos" className="text-base font-semibold">
          Combos
          <span className="ml-2 text-sm font-normal text-[color:var(--muted)]">{combos.length}</span>
        </h2>
      </div>
      <ul className="grid gap-4 sm:grid-cols-2">
        {combos.map((combo) => (
          <li key={combo.id}>
            <article className="flex gap-4 rounded-2xl border border-[var(--border)] bg-[var(--card-bg)] p-3 shadow-sm">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-xl bg-[var(--accent-soft)]">
                {combo.imageUrl ? (
                  <Image
                    src={combo.imageUrl}
                    alt=""
                    fill
                    sizes="96px"
                    className="object-cover"
                    placeholder="blur"
                    blurDataURL={shimmerBlur}
                  />
                ) : null}
              </div>
              <div className="flex min-w-0 flex-1 flex-col">
                <span className="w-fit rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-strong)]">
                  Combo
                </span>
                <h3 className="mt-1 line-clamp-1 text-sm font-semibold">{combo.name}</h3>
                {combo.description ? (
                  <p className="line-clamp-2 text-xs text-[color:var(--muted)]">{combo.description}</p>
                ) : null}
                <div className="mt-auto flex items-center justify-between gap-2 pt-2">
                  <span className="font-bold text-[var(--accent-strong)]">{formatMoney(combo.priceCents, combo.currency)}</span>
                  <button
                    type="button"
                    onClick={() => onOpen(combo)}
                    aria-label={`Armar combo ${combo.name}`}
                    className="min-h-11 rounded-xl bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)]"
                  >
                    Armar combo
                  </button>
                </div>
              </div>
            </article>
          </li>
        ))}
      </ul>
    </section>
  );
}
