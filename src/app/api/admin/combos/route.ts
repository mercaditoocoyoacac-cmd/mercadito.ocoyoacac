import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { requireRole } from "@/server/requireUser";
import { comboInputSchema, loadStoreCombos, saveCombo, validateComboInput, comboOptionLabel } from "@/server/combos";

export async function GET(req: Request) {
  const auth = await requireRole("ADMIN");
  if (!auth.ok) return auth.res;

  const storeId = new URL(req.url).searchParams.get("storeId");
  if (!storeId) return NextResponse.json({ ok: false, error: "Falta la tienda." }, { status: 400 });

  const [rows, products] = await Promise.all([
    loadStoreCombos(storeId, { activeOnly: false }),
    prisma.product.findMany({
      where: { storeId, isActive: true, isService: false, isCombo: false, sellByWeight: false },
      orderBy: { name: "asc" },
      select: {
        id: true,
        name: true,
        priceCents: true,
        variants: { where: { isActive: true }, orderBy: { sortOrder: "asc" }, select: { id: true, name: true, priceCents: true } },
      },
    }),
  ]);

  const combos = rows.map((row) => ({
    id: row.id,
    name: row.name,
    description: row.description,
    priceCents: row.priceCents,
    imageUrl: row.imageUrl,
    isActive: row.isActive,
    steps: (row.combo?.steps ?? []).map((step) => ({
      id: step.id,
      title: step.title,
      required: step.required,
      options: step.options.map((option) => ({
        id: option.id,
        productId: option.productId,
        variantId: option.variantId,
        extraCents: option.extraCents,
        label: comboOptionLabel(option),
      })),
    })),
  }));

  return NextResponse.json({ ok: true, combos, products });
}

export async function POST(req: Request) {
  const auth = await requireRole("ADMIN");
  if (!auth.ok) return auth.res;

  const json = await req.json().catch(() => null);
  const parsed = comboInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Datos inválidos. Revisa el nombre, el precio y los pasos." }, { status: 400 });
  }

  const problem = await validateComboInput(parsed.data);
  if (problem) return NextResponse.json({ ok: false, error: problem }, { status: 400 });

  const id = await saveCombo(null, parsed.data);
  return NextResponse.json({ ok: true, id });
}
