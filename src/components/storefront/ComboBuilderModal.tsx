"use client";

import { useEffect, useId, useMemo, useRef, useState } from "react";
import Image from "next/image";
import { formatMoney } from "@/lib/format";

export type StorefrontComboOption = {
  id: string;
  label: string;
  imageUrl: string | null;
  extraCents: number;
  available: boolean;
};

export type StorefrontComboStep = {
  id: string;
  title: string;
  required: boolean;
  options: StorefrontComboOption[];
};

export type StorefrontCombo = {
  id: string;
  name: string;
  description: string | null;
  imageUrl: string | null;
  priceCents: number;
  currency: string;
  steps: StorefrontComboStep[];
};

const FOCUSABLE = 'button:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex="0"]';

export function ComboBuilderModal({
  combo,
  onClose,
  onConfirm,
}: {
  combo: StorefrontCombo;
  onClose: () => void;
  onConfirm: (optionIds: string[]) => Promise<string | null>;
}) {
  const [picked, setPicked] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.focus();
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab" || !dialog) return;
      const nodes = Array.from(dialog.querySelectorAll<HTMLElement>(FOCUSABLE));
      if (nodes.length === 0) return;
      const first = nodes[0];
      const last = nodes[nodes.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  const selected = useMemo(
    () =>
      combo.steps.flatMap((step) => {
        const option = step.options.find((o) => o.id === picked[step.id]);
        return option ? [option] : [];
      }),
    [combo.steps, picked],
  );

  const extraCents = selected.reduce((sum, option) => sum + option.extraCents, 0);
  const totalCents = combo.priceCents + extraCents;
  const missing = combo.steps.filter((step) => step.required && !picked[step.id]);
  const canAdd = missing.length === 0 && combo.steps.length > 0 && !submitting;

  function choose(stepId: string, optionId: string, required: boolean) {
    setError(null);
    setPicked((prev) => {
      const next = { ...prev };
      if (prev[stepId] === optionId && !required) {
        delete next[stepId];
      } else {
        next[stepId] = optionId;
      }
      return next;
    });
  }

  async function confirm() {
    if (!canAdd) return;
    setSubmitting(true);
    setError(null);
    const problem = await onConfirm(selected.map((o) => o.id));
    setSubmitting(false);
    if (problem) setError(problem);
  }

  return (
    <div className="fixed inset-0 z-[120] flex items-end justify-center sm:items-center sm:p-6">
      <div aria-hidden="true" className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="relative flex max-h-[92dvh] w-full flex-col overflow-hidden rounded-t-3xl bg-[var(--card-bg)] shadow-2xl outline-none sm:max-w-lg sm:rounded-3xl"
      >
        <header className="flex items-start gap-4 border-b border-[var(--border)] px-5 pb-4 pt-5">
          <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[var(--accent-soft)]">
            {combo.imageUrl ? (
              <Image src={combo.imageUrl} alt="" fill sizes="64px" className="object-cover" />
            ) : null}
          </div>
          <div className="min-w-0 flex-1">
            <span className="inline-block rounded-full bg-[var(--accent-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--accent-strong)]">
              Combo
            </span>
            <h2 id={titleId} className="mt-1 text-lg font-bold leading-snug">{combo.name}</h2>
            {combo.description ? (
              <p className="mt-0.5 text-sm text-[color:var(--muted)]">{combo.description}</p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Cerrar"
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[color:var(--muted)] hover:bg-[var(--surface)] focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
          >
            <svg aria-hidden="true" className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </header>

        <div className="flex-1 space-y-6 overflow-y-auto overscroll-contain px-5 py-5">
          {combo.steps.map((step, index) => (
            <StepBlock
              key={step.id}
              step={step}
              index={index}
              chosenId={picked[step.id]}
              onChoose={(optionId) => choose(step.id, optionId, step.required)}
            />
          ))}
        </div>

        <footer className="space-y-2 border-t border-[var(--border)] bg-[var(--card-bg)] px-5 pb-[max(1rem,env(safe-area-inset-bottom))] pt-4">
          {error ? (
            <p role="alert" className="text-sm text-red-700">{error}</p>
          ) : missing.length > 0 ? (
            <p className="text-sm text-[color:var(--muted)]">Falta elegir: {missing[0].title}</p>
          ) : null}
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-[color:var(--muted)]">Total del combo</span>
            <span className="text-lg font-bold text-[var(--accent-strong)]">{formatMoney(totalCents, combo.currency)}</span>
          </div>
          <button
            type="button"
            onClick={confirm}
            disabled={!canAdd}
            className="min-h-11 w-full rounded-xl bg-[var(--accent)] px-5 py-3 font-semibold text-[var(--on-accent)] transition-colors hover:bg-[var(--accent-hover)] disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? "Agregando..." : `Agregar al carrito (${formatMoney(totalCents, combo.currency)})`}
          </button>
        </footer>
      </div>
    </div>
  );
}

function StepBlock({
  step,
  index,
  chosenId,
  onChoose,
}: {
  step: StorefrontComboStep;
  index: number;
  chosenId: string | undefined;
  onChoose: (optionId: string) => void;
}) {
  const legendId = useId();
  const done = Boolean(chosenId);
  return (
    <section aria-labelledby={legendId} className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        {done ? (
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full bg-green-600 text-white">
            <svg className="h-4 w-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
            </svg>
          </span>
        ) : (
          <span aria-hidden="true" className="flex h-6 w-6 items-center justify-center rounded-full border border-[var(--border)] text-xs font-semibold text-[color:var(--muted)]">
            {index + 1}
          </span>
        )}
        <h3 id={legendId} className="font-semibold">{step.title}</h3>
        <span className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${step.required ? "bg-[var(--surface)] text-[color:var(--foreground)]" : "text-[color:var(--muted)]"}`}>
          {step.required ? "Obligatorio" : "Opcional"}
        </span>
      </div>
      <div role="radiogroup" aria-labelledby={legendId} className="grid gap-2">
        {step.options.map((option) => {
          const checked = chosenId === option.id;
          return (
            <button
              key={option.id}
              type="button"
              role="radio"
              aria-checked={checked}
              disabled={!option.available}
              onClick={() => onChoose(option.id)}
              className={`flex min-h-11 w-full items-center gap-3 rounded-xl border px-3 py-2 text-left text-sm transition-colors disabled:cursor-not-allowed disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--accent)] ${
                checked
                  ? "border-[var(--accent)] bg-[var(--accent-soft)]"
                  : "border-[var(--border)] bg-[var(--card-bg)] hover:border-[var(--accent)]/40"
              }`}
            >
              <span aria-hidden="true" className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${checked ? "border-[var(--accent)] bg-[var(--accent)]" : "border-[var(--border)]"}`}>
                {checked ? <span className="h-2 w-2 rounded-full bg-white" /> : null}
              </span>
              <span className="min-w-0 flex-1 font-medium">{option.label}</span>
              <span className="shrink-0 text-xs text-[color:var(--muted)]">
                {!option.available ? "Agotado" : option.extraCents > 0 ? `+${formatMoney(option.extraCents)}` : "Incluido"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
