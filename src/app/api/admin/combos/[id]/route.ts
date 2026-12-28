import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { requireRole } from "@/server/requireUser";
import { comboInputSchema, saveCombo, validateComboInput } from "@/server/combos";

export async function PUT(req: Request, ctx: { params: Promise<{ id: string }> }) {
  const auth = await requireRole("ADMIN");
  if (!auth.ok) return auth.res;
  const { id } = await ctx.params;

  const existing = await prisma.product.findUnique({ where: { id }, select: { isCombo: true, storeId: true } });
  if (!existing?.isCombo) return NextResponse.json({ ok: false, error: "Combo no encontrado." }, { status: 404 });

  const json = await req.json().catch(() => null);
  const parsed = comboInputSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Datos inválidos. Revisa el nombre, el precio y los pasos." }, { status: 400 });
  }
  if (parsed.data.storeId !== existing.storeId) {
    return NextResponse.json({ ok: false, error: "El combo no se puede mover a otra tienda." }, { status: 400 });
  }

  const problem = await validateComboInput(parsed.data);
  if (problem) return NextResponse.json({ ok: false, error: problem }, { status: 400 });

  await saveCombo(id, parsed.data);
  return NextResponse.json({ ok: true });
}
