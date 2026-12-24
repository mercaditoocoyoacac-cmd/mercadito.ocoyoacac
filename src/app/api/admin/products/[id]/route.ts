import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { requireRole } from "@/server/requireUser";
import { productUpdateSchema as UpdateProductSchema } from "@/lib/schemas";
import { syncProductVariants } from "@/server/productVariants";

export async function PUT(
  req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole("ADMIN");
  if (!auth.ok) return auth.res;
  const { id } = await ctx.params;

  const json = await req.json().catch(() => null);
  const parsed = UpdateProductSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Datos inválidos." },
      { status: 400 },
    );
  }

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!product) return NextResponse.json({ ok: false }, { status: 404 });

  const variants = parsed.data.variants;

  await prisma.$transaction(async (tx) => {
    await tx.product.update({
      where: { id },
      data: {
        name: parsed.data.name?.trim(),
        description:
          parsed.data.description === undefined
            ? undefined
            : parsed.data.description?.trim() || null,
        priceCents: parsed.data.priceCents,
        imageUrl: parsed.data.imageUrl,
        isActive: parsed.data.isActive,
        sku: parsed.data.sku,
        stock: parsed.data.stock,
        sellByWeight: parsed.data.sellByWeight,
        minWeightGrams: parsed.data.minWeightGrams,
        maxWeightGrams: parsed.data.maxWeightGrams,
      },
    });

    if (variants !== undefined) {
      await syncProductVariants(tx, id, variants);
    }
  });

  return NextResponse.json({ ok: true });
}

export async function DELETE(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole("ADMIN");
  if (!auth.ok) return auth.res;
  const { id } = await ctx.params;

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!product) return NextResponse.json({ ok: false }, { status: 404 });

  await prisma.product.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}

export async function PATCH(
  _req: Request,
  ctx: { params: Promise<{ id: string }> },
) {
  const auth = await requireRole("ADMIN");
  if (!auth.ok) return auth.res;
  const { id } = await ctx.params;

  const product = await prisma.product.findUnique({
    where: { id },
    select: { id: true, isUnavailable: true },
  });
  if (!product) return NextResponse.json({ ok: false }, { status: 404 });

  const updated = await prisma.product.update({
    where: { id },
    data: { isUnavailable: !product.isUnavailable },
  });

  return NextResponse.json({ ok: true, isUnavailable: updated.isUnavailable });
}
