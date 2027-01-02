import { describe, expect, it } from "vitest";
import {
  comboExtraCents,
  comboKeyFor,
  comboSummary,
  parseComboSelections,
  repriceComboSelections,
  validateComboSelection,
  type ComboStepDef,
} from "@/lib/combos";

const steps: ComboStepDef[] = [
  {
    id: "s2",
    title: "Paso 2: Elige tu snack",
    required: false,
    sortOrder: 2,
    options: [{ id: "o-papas", label: "Papas de gajo", extraCents: 1000, available: true }],
  },
  {
    id: "s1",
    title: "Paso 1: Elige tu banderilla",
    required: true,
    sortOrder: 1,
    options: [
      { id: "o-chessy", label: "Banderilla Chessy", extraCents: 0, available: true },
      { id: "o-flaming", label: "Banderilla Flaming", extraCents: 500, available: true },
      { id: "o-agotada", label: "Banderilla Agotada", extraCents: 0, available: false },
    ],
  },
];

describe("validación de selecciones de combo", () => {
  it("acepta una selección completa y la devuelve en orden de pasos", () => {
    const result = validateComboSelection(steps, ["o-papas", "o-flaming"]);
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.selections.map((s) => s.stepId)).toEqual(["s1", "s2"]);
    expect(comboExtraCents(result.selections)).toBe(1500);
  });

  it("exige los pasos obligatorios", () => {
    const result = validateComboSelection(steps, ["o-papas"]);
    expect(result).toEqual({ ok: false, error: "Falta elegir: Paso 1: Elige tu banderilla." });
  });

  it("permite omitir pasos opcionales", () => {
    const result = validateComboSelection(steps, ["o-chessy"]);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.selections).toHaveLength(1);
  });

  it("rechaza dos opciones del mismo paso", () => {
    const result = validateComboSelection(steps, ["o-chessy", "o-flaming"]);
    expect(result.ok).toBe(false);
  });

  it("rechaza opciones no disponibles o inexistentes", () => {
    expect(validateComboSelection(steps, ["o-agotada"]).ok).toBe(false);
    expect(validateComboSelection(steps, ["o-chessy", "o-inventada"]).ok).toBe(false);
  });

  it("rechaza opciones repetidas", () => {
    expect(validateComboSelection(steps, ["o-chessy", "o-chessy"]).ok).toBe(false);
  });
});

describe("recálculo con precios vigentes", () => {
  const saved = [
    { stepId: "s1", stepTitle: "Banderilla", optionId: "o-flaming", label: "Banderilla Flaming", extraCents: 500 },
  ];

  it("usa el extra actual del admin, no el guardado en el carrito", () => {
    const current = new Map([["o-flaming", { label: "Banderilla Flaming", extraCents: 1200, available: true }]]);
    const result = repriceComboSelections(saved, current);
    expect(result.ok).toBe(true);
    if (result.ok) expect(result.selections[0].extraCents).toBe(1200);
  });

  it("actualiza la etiqueta si el producto cambió de nombre", () => {
    const current = new Map([["o-flaming", { label: "Banderilla Flaming XL", extraCents: 500, available: true }]]);
    const result = repriceComboSelections(saved, current);
    if (result.ok) expect(result.selections[0].label).toBe("Banderilla Flaming XL");
  });

  it("bloquea si la opción ya no existe", () => {
    expect(repriceComboSelections(saved, new Map()).ok).toBe(false);
  });

  it("bloquea si la opción ya no está disponible", () => {
    const current = new Map([["o-flaming", { label: "Banderilla Flaming", extraCents: 500, available: false }]]);
    expect(repriceComboSelections(saved, current).ok).toBe(false);
  });
});

describe("resumen, clave y extras", () => {
  it("genera un resumen legible en orden de pasos", () => {
    const result = validateComboSelection(steps, ["o-papas", "o-chessy"]);
    if (!result.ok) throw new Error("selección inválida");
    expect(comboSummary(result.selections)).toBe("Banderilla Chessy, Papas de gajo");
  });

  it("la clave cambia según la selección", () => {
    const a = validateComboSelection(steps, ["o-chessy"]);
    const b = validateComboSelection(steps, ["o-flaming"]);
    if (!a.ok || !b.ok) throw new Error("selección inválida");
    expect(comboKeyFor(a.selections)).not.toBe(comboKeyFor(b.selections));
  });

  it("lee selecciones guardadas y descarta entradas corruptas", () => {
    const parsed = parseComboSelections([
      { stepId: "s1", stepTitle: "x", optionId: "o1", label: "Chessy", extraCents: 0 },
      { optionId: 5 },
      null,
    ]);
    expect(parsed).toHaveLength(1);
    expect(parseComboSelections(null)).toEqual([]);
  });
});
