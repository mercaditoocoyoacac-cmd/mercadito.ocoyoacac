import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/requireUser";
import { isStoreOpen } from "@/lib/schedule";
import { isStorePremium } from "@/lib/membership";
import {
  comboExtraCents,
  comboKeyFor,
  comboSummary,
  parseComboSelections,
  repriceComboSelections,
  validateComboSelection,
  type ComboStepDef,
} from "@/lib/combos";
import { loadCurrentComboOptions } from "@/server/combos";

const AddSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(1).max(99).default(1),
  variantId: z.string().optional(),
  weightGrams: z.number().int().min(1).optional(),
  comboOptionIds: z.array(z.string().min(1)).max(30).optional(),
});

const UpdateSchema = z.object({
  productId: z.string().min(1),
  quantity: z.number().int().min(0).max(99),
  variantId: z.string().optional(),
  weightGrams: z.number().int().min(1).optional(),
  comboKey: z.string().max(500).optional(),
});

export async function GET() {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const items = await prisma.cartItem.findMany({
    where: { userId: auth.userId },
    orderBy: { createdAt: "asc" },
    select: {
      id: true,
      quantity: true,
      weightGrams: true,
      variantId: true,
      comboKey: true,
      comboSelections: true,
      variant: {
        select: { id: true, name: true, priceCents: true },
      },
      product: {
        select: {
          id: true,
          name: true,
          priceCents: true,
          currency: true,
          imageUrl: true,
          sellByWeight: true,
          isUnavailable: true,
          isCombo: true,
          isPromotion: true,
          promotionPriceCents: true,
          promotionEndDate: true,
           store: {
            select: {
              id: true,
              name: true,
              slug: true,
              acceptsMercadoPago: true,
              acceptsTransferencia: true,
              transferBankName: true,
              transferAccountHolder: true,
              transferClabe: true,
              latitude: true,
              longitude: true,
              plan: true,
              subscription: { select: { status: true, endDate: true } },
              paymentMethods: {
                where: { isActive: true, status: "APPROVED" },
                select: { processor: true, label: true },
              },
            },
          },
        },
      },
    },
  });

  const hasOnlinePayment = items.some((item) =>
    item.product.store.paymentMethods.length > 0,
  );

  const hasTransferencia = items.some((item) => item.product.store.acceptsTransferencia);

  const savedByItem = items.map((item) => parseComboSelections(item.comboSelections));
  const currentOptions = await loadCurrentComboOptions(
    savedByItem.flatMap((selections) => selections.map((s) => s.optionId)),
  );

  const result = items.map((item, index) => {
    const saved = savedByItem[index];
    const repriced = saved.length > 0 ? repriceComboSelections(saved, currentOptions) : null;
    const selections = repriced && repriced.ok ? repriced.selections : saved;
    return {
      ...item,
      comboSelections: selections,
      comboError: repriced && !repriced.ok ? repriced.error : null,
      comboExtraCents: comboExtraCents(selections),
      comboSummary: selections.length > 0 ? comboSummary(selections) : null,
      product: {
        ...item.product,
        store: {
          ...item.product.store,
          paymentMethods: undefined,
          hasOnlinePayment,
          hasTransferencia,
          isPremium: isStorePremium(item.product.store),
        },
      },
    };
  });

  return NextResponse.json({ ok: true, items: result });
}

async function resolveComboSelection(comboProductId: string, optionIds: string[]) {
  const combo = await prisma.combo.findUnique({
    where: { productId: comboProductId },
    select: {
      steps: {
        orderBy: { sortOrder: "asc" },
        select: {
          id: true,
          title: true,
          required: true,
          sortOrder: true,
          options: {
            orderBy: { sortOrder: "asc" },
            select: {
              id: true,
              variantId: true,
              extraCents: true,
              variant: { select: { name: true, isActive: true } },
              product: {
                select: {
                  name: true,
                  isActive: true,
                  isUnavailable: true,
                  isService: true,
                  sellByWeight: true,
                  stock: true,
                },
              },
            },
          },
        },
      },
    },
  });
  if (!combo) return { ok: false as const, error: "Este combo no tiene configuración disponible." };

  const steps: ComboStepDef[] = combo.steps.map((step) => ({
    id: step.id,
    title: step.title,
    required: step.required,
    sortOrder: step.sortOrder,
    options: step.options.map((option) => {
      const variantOk = !option.variantId || (option.variant?.isActive ?? false);
      const productOk =
        option.product.isActive &&
        !option.product.isUnavailable &&
        !option.product.isService &&
        !option.product.sellByWeight &&
        option.product.stock !== 0;
      const label = option.variant ? `${option.product.name} (${option.variant.name})` : option.product.name;
      return {
        id: option.id,
        label,
        extraCents: option.extraCents,
        available: variantOk && productOk,
      };
    }),
  }));

  return validateComboSelection(steps, optionIds);
}

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const json = await req.json().catch(() => null);
  const parsed = AddSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Datos invǭlidos." },
      { status: 400 },
    );
  }

  const product = await prisma.product.findUnique({
    where: { id: parsed.data.productId },
    select: {
      id: true,
      isActive: true,
      isUnavailable: true,
      isService: true,
      isCombo: true,
      storeId: true,
      store: { select: { isActive: true, openTime: true, closeTime: true, scheduleDays: true, category: true, plan: true } },
    },
  });
  if (!product || !product.isActive || !product.store.isActive || product.isUnavailable) {
    return NextResponse.json(
      { ok: false, error: "Producto no disponible." },
      { status: 404 },
    );
  }

  if (product.isService || product.store.category === "SERVICIOS") {
    return NextResponse.json(
      { ok: false, error: "Los servicios no se pueden agregar al carrito. Contacta al negocio para agendar una cita." },
      { status: 400 },
    );
  }

  if (!isStoreOpen(product.store)) {
    return NextResponse.json(
      { ok: false, error: "La tienda estǭ cerrada en este momento." },
      { status: 400 },
    );
  }

  const existing = await prisma.cartItem.findFirst({
    where: { userId: auth.userId },
    select: { product: { select: { storeId: true } } },
  });

  if (existing && existing.product.storeId !== product.storeId) {
    await prisma.cartItem.deleteMany({ where: { userId: auth.userId } });
  }

  const variantId = parsed.data.variantId || null;
  const weightGrams = parsed.data.weightGrams || null;

  let comboKey = "";
  let comboSelections: ReturnType<typeof parseComboSelections> | null = null;

  if (product.isCombo) {
    const resolved = await resolveComboSelection(product.id, parsed.data.comboOptionIds ?? []);
    if (!resolved.ok) {
      return NextResponse.json({ ok: false, error: resolved.error }, { status: 400 });
    }
    comboSelections = resolved.selections;
    comboKey = comboKeyFor(resolved.selections);
  } else if (parsed.data.comboOptionIds?.length) {
    return NextResponse.json({ ok: false, error: "Este producto no es un combo." }, { status: 400 });
  }

  const existingItem = await prisma.cartItem.findFirst({
    where: { userId: auth.userId, productId: product.id, variantId, weightGrams, comboKey },
  });

  if (existingItem) {
    await prisma.cartItem.update({
      where: { id: existingItem.id },
      data: { quantity: { increment: parsed.data.quantity } },
    });
  } else {
    await prisma.cartItem.create({
      data: {
        userId: auth.userId,
        productId: product.id,
        variantId,
        weightGrams,
        quantity: parsed.data.quantity,
        comboKey,
        comboSelections: comboSelections ?? undefined,
      },
    });
  }

  return NextResponse.json({ ok: true });
}

export async function PUT(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const json = await req.json().catch(() => null);
  const parsed = UpdateSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Datos invǭlidos." },
      { status: 400 },
    );
  }

  const variantId = parsed.data.variantId || null;
  const weightGrams = parsed.data.weightGrams || null;
  const comboKey = parsed.data.comboKey ?? "";

  if (parsed.data.quantity === 0) {
    await prisma.cartItem.deleteMany({
      where: { userId: auth.userId, productId: parsed.data.productId, variantId, weightGrams, comboKey },
    });
    return NextResponse.json({ ok: true });
  }

  await prisma.cartItem.updateMany({
    where: { userId: auth.userId, productId: parsed.data.productId, variantId, weightGrams, comboKey },
    data: { quantity: parsed.data.quantity },
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const json = await req.json().catch(() => null);
  const parsed = z
    .object({
      productId: z.string().min(1),
      variantId: z.string().optional(),
      weightGrams: z.number().int().min(1).optional(),
      comboKey: z.string().max(500).optional(),
    })
    .safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Datos invǭlidos." },
      { status: 400 },
    );
  }

  const variantId = parsed.data.variantId || null;
  const weightGrams = parsed.data.weightGrams || null;
  await prisma.cartItem.deleteMany({
    where: {
      userId: auth.userId,
      productId: parsed.data.productId,
      variantId,
      weightGrams,
      comboKey: parsed.data.comboKey ?? "",
    },
  });

  return NextResponse.json({ ok: true });
}
