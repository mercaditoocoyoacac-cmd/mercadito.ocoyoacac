import { z } from "zod";
import { prisma } from "@/server/prisma";

const optionInputSchema = z.object({
  productId: z.string().min(1),
  variantId: z.string().min(1).nullable().optional(),
  extraCents: z.number().int().min(0).max(1000000).default(0),
});

const stepInputSchema = z.object({
  title: z.string().trim().min(3).max(120),
  required: z.boolean(),
  options: z.array(optionInputSchema).min(1).max(40),
});

export const comboInputSchema = z.object({
  storeId: z.string().min(1),
  name: z.string().trim().min(3).max(120),
  description: z.string().trim().max(300).nullable().optional(),
  priceCents: z.number().int().min(1).max(100000000),
  imageUrl: z.string().url().nullable().optional(),
  isActive: z.boolean(),
  steps: z.array(stepInputSchema).min(1).max(10),
});

export type ComboInput = z.infer<typeof comboInputSchema>;

export async function validateComboInput(input: ComboInput): Promise<string | null> {
  const productIds = Array.from(new Set(input.steps.flatMap((step) => step.options.map((o) => o.productId))));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: {
      id: true,
      name: true,
      storeId: true,
      isActive: true,
      isService: true,
      isCombo: true,
      sellByWeight: true,
      variants: { where: { isActive: true }, select: { id: true } },
    },
  });
  const byId = new Map(products.map((p) => [p.id, p]));

  for (const step of input.steps) {
    for (const option of step.options) {
      const product = byId.get(option.productId);
      if (!product) return "Una opción apunta a un producto que no existe.";
      if (product.storeId !== input.storeId) return `"${product.name}" no pertenece a esta tienda.`;
      if (!product.isActive) return `"${product.name}" está inactivo.`;
      if (product.isService || product.isCombo || product.sellByWeight) {
        return `"${product.name}" no puede usarse como opción de combo (servicio, combo o venta por peso).`;
      }
      if (product.variants.length > 0) {
        if (!option.variantId) return `Elige una variante de "${product.name}".`;
        if (!product.variants.some((v) => v.id === option.variantId)) {
          return `La variante elegida no pertenece a "${product.name}".`;
        }
      } else if (option.variantId) {
        return `"${product.name}" no tiene variantes.`;
      }
    }
  }
  return null;
}

export async function saveCombo(productId: string | null, input: ComboInput) {
  const data = {
    storeId: input.storeId,
    name: input.name,
    description: input.description || null,
    priceCents: input.priceCents,
    imageUrl: input.imageUrl || null,
    isActive: input.isActive,
    isCombo: true,
    currency: "MXN",
    stock: -1,
  };

  const stepsData = input.steps.map((step, stepIndex) => ({
    title: step.title,
    required: step.required,
    sortOrder: stepIndex,
    options: step.options.map((option, optionIndex) => ({
      productId: option.productId,
      variantId: option.variantId || null,
      extraCents: option.extraCents,
      sortOrder: optionIndex,
    })),
  }));

  return prisma.$transaction(async (tx) => {
    let id = productId;
    if (id) {
      await tx.product.update({ where: { id }, data });
      await tx.combo.upsert({ where: { productId: id }, create: { productId: id }, update: {}, select: { id: true } });
    } else {
      const product = await tx.product.create({ data: { ...data, combo: { create: {} } }, select: { id: true } });
      id = product.id;
    }

    const combo = await tx.combo.findUniqueOrThrow({ where: { productId: id }, select: { id: true } });
    await tx.comboStep.deleteMany({ where: { comboId: combo.id } });
    for (const step of stepsData) {
      await tx.comboStep.create({
        data: {
          comboId: combo.id,
          title: step.title,
          required: step.required,
          sortOrder: step.sortOrder,
          options: { create: step.options },
        },
      });
    }
    return id;
  });
}

export type ComboOptionRow = {
  id: string;
  extraCents: number;
  productId: string;
  variantId: string | null;
  product: {
    id: string;
    name: string;
    isActive: boolean;
    isUnavailable: boolean;
    isService: boolean;
    sellByWeight: boolean;
    stock: number;
    imageUrl: string | null;
  };
  variant: { id: string; name: string; isActive: boolean } | null;
};

export type ComboStepRow = {
  id: string;
  title: string;
  required: boolean;
  sortOrder: number;
  options: ComboOptionRow[];
};

export type ComboProductRow = {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  imageUrl: string | null;
  isActive: boolean;
  isUnavailable: boolean;
  stock: number;
  storeId: string;
  combo: { steps: ComboStepRow[] } | null;
};

const comboProductSelect = {
  id: true,
  name: true,
  description: true,
  priceCents: true,
  currency: true,
  imageUrl: true,
  isActive: true,
  isUnavailable: true,
  stock: true,
  storeId: true,
  combo: {
    select: {
      steps: {
        orderBy: { sortOrder: "asc" as const },
        select: {
          id: true,
          title: true,
          required: true,
          sortOrder: true,
          options: {
            orderBy: { sortOrder: "asc" as const },
            select: {
              id: true,
              extraCents: true,
              productId: true,
              variantId: true,
              product: {
                select: {
                  id: true,
                  name: true,
                  isActive: true,
                  isUnavailable: true,
                  isService: true,
                  sellByWeight: true,
                  stock: true,
                  imageUrl: true,
                },
              },
              variant: { select: { id: true, name: true, isActive: true } },
            },
          },
        },
      },
    },
  },
};

export function comboOptionAvailable(option: ComboOptionRow): boolean {
  const variantOk = !option.variantId || Boolean(option.variant?.isActive);
  return (
    variantOk &&
    option.product.isActive &&
    !option.product.isUnavailable &&
    !option.product.isService &&
    !option.product.sellByWeight &&
    option.product.stock !== 0
  );
}

export function comboOptionLabel(option: ComboOptionRow): string {
  return option.variant ? `${option.product.name} (${option.variant.name})` : option.product.name;
}

export async function loadStoreCombos(storeId: string, options: { activeOnly: boolean }): Promise<ComboProductRow[]> {
  const rows = (await prisma.product.findMany({
    where: { storeId, isCombo: true, ...(options.activeOnly ? { isActive: true } : {}) },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
    select: comboProductSelect,
  })) as ComboProductRow[];
  return rows.filter((row) => row.combo !== null);
}

export function toStorefrontCombo(row: ComboProductRow) {
  return {
    id: row.id,
    name: row.name,
    description: row.description,
    imageUrl: row.imageUrl,
    priceCents: row.priceCents,
    currency: row.currency,
    steps: (row.combo?.steps ?? []).map((step) => ({
      id: step.id,
      title: step.title,
      required: step.required,
      options: step.options.map((option) => ({
        id: option.id,
        label: comboOptionLabel(option),
        imageUrl: option.product.imageUrl,
        extraCents: option.extraCents,
        available: comboOptionAvailable(option),
      })),
    })),
  };
}
