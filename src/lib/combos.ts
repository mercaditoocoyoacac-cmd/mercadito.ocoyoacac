export type ComboOptionDef = {
  id: string;
  label: string;
  extraCents: number;
  available: boolean;
};

export type ComboStepDef = {
  id: string;
  title: string;
  required: boolean;
  sortOrder: number;
  options: ComboOptionDef[];
};

export type ComboSelection = {
  stepId: string;
  stepTitle: string;
  optionId: string;
  label: string;
  extraCents: number;
};

export type ComboSelectionResult =
  | { ok: true; selections: ComboSelection[] }
  | { ok: false; error: string };

export function validateComboSelection(
  steps: ComboStepDef[],
  optionIds: string[],
): ComboSelectionResult {
  if (new Set(optionIds).size !== optionIds.length) {
    return { ok: false, error: "Hay opciones repetidas en el combo." };
  }

  const ordered = [...steps].sort((a, b) => a.sortOrder - b.sortOrder);
  const selections: ComboSelection[] = [];

  for (const step of ordered) {
    const chosen = step.options.filter((option) => optionIds.includes(option.id));
    if (chosen.length > 1) {
      return { ok: false, error: `Solo puedes elegir una opción en "${step.title}".` };
    }
    if (chosen.length === 0) {
      if (step.required) return { ok: false, error: `Falta elegir: ${step.title}.` };
      continue;
    }
    const option = chosen[0];
    if (!option.available) {
      return { ok: false, error: `La opción "${option.label}" ya no está disponible.` };
    }
    selections.push({
      stepId: step.id,
      stepTitle: step.title,
      optionId: option.id,
      label: option.label,
      extraCents: option.extraCents,
    });
  }

  const knownIds = new Set(ordered.flatMap((step) => step.options.map((option) => option.id)));
  const unknown = optionIds.find((id) => !knownIds.has(id));
  if (unknown) return { ok: false, error: "Una opción del combo no existe." };

  return { ok: true, selections };
}

export function comboKeyFor(selections: ComboSelection[]): string {
  return selections.map((selection) => selection.optionId).join("|");
}

export function comboExtraCents(selections: ComboSelection[]): number {
  return selections.reduce((sum, selection) => sum + selection.extraCents, 0);
}

export function comboSummary(selections: ComboSelection[]): string {
  return selections.map((selection) => selection.label).join(", ");
}

export type CurrentComboOption = {
  label: string;
  extraCents: number;
  available: boolean;
};

export type RepriceResult =
  | { ok: true; selections: ComboSelection[] }
  | { ok: false; error: string };

export function repriceComboSelections(
  saved: ComboSelection[],
  current: Map<string, CurrentComboOption>,
): RepriceResult {
  const selections: ComboSelection[] = [];
  for (const selection of saved) {
    const option = current.get(selection.optionId);
    if (!option) {
      return { ok: false, error: `La opción "${selection.label}" del combo ya no existe. Quítalo del carrito y vuelve a armarlo.` };
    }
    if (!option.available) {
      return { ok: false, error: `La opción "${option.label}" del combo ya no está disponible. Quítalo del carrito y vuelve a armarlo.` };
    }
    selections.push({ ...selection, label: option.label, extraCents: option.extraCents });
  }
  return { ok: true, selections };
}

export function parseComboSelections(value: unknown): ComboSelection[] {
  if (!Array.isArray(value)) return [];
  return value.filter(
    (entry): entry is ComboSelection =>
      typeof entry === "object" &&
      entry !== null &&
      typeof (entry as ComboSelection).optionId === "string" &&
      typeof (entry as ComboSelection).label === "string" &&
      typeof (entry as ComboSelection).extraCents === "number",
  );
}
