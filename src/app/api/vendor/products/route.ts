import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/requireUser";
import { productCreateSchemaBase as CreateProductSchema } from "@/lib/schemas";
import { broadcastPromotion } from "@/server/push";

export async function GET(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const { searchParams } = new URL(req.url);
  const sort = searchParams.get("sort") || "date";
  const dir = searchParams.get("dir") || "desc";

  const store = await prisma.store.findFirst({
    where: { ownerId: auth.userId },
    select: { id: true },
  });
  if (!store) return NextResponse.json({ ok: true, products: [] });

  function getOrderBy(s: string, d: "asc" | "desc"): Record<string, "asc" | "desc"> {
    if (s === "name") return { name: d };
    if (s === "manual") return { sortOrder: d };
    return { createdAt: d };
  }

  const products = await prisma.product.findMany({
    where: { storeId: store.id, isCombo: false },
    orderBy: getOrderBy(sort, dir === "asc" ? "asc" : "desc"),
    select: {
      id: true,
      name: true,
      description: true,
      priceCents: true,
      currency: true,
      isActive: true,
      imageUrl: true,
      sku: true,
      stock: true,
      sellByWeight: true,
      minWeightGrams: true,
      maxWeightGrams: true,
      isService: true,
      showPrice: true,
      isPromotion: true,
      promotionPriceCents: true,
      discountPercentage: true,
      promotionStartDate: true,
      promotionEndDate: true,
      soldCount: true,
      variants: {
        select: { id: true, name: true, priceCents: true, sortOrder: true },
        orderBy: { sortOrder: "asc" },
      },
    },
  });

  return NextResponse.json({ ok: true, products });
}

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const store = await prisma.store.findFirst({
    where: { ownerId: auth.userId },
    select: { id: true, name: true },
  });
  if (!store) {
    return NextResponse.json(
      { ok: false, error: "Primero crea tu tienda." },
      { status: 400 },
    );
  }

  const json = await req.json().catch(() => null);
  const parsed = CreateProductSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: "Datos inválidos." },
      { status: 400 },
    );
  }

  const product = await prisma.product.create({
    data: {
      storeId: store.id,
      name: parsed.data.name.trim(),
      description: parsed.data.description?.trim() || null,
      priceCents: parsed.data.priceCents,
      imageUrl: parsed.data.imageUrl ?? null,
      isActive: parsed.data.isActive ?? true,
      sku: parsed.data.sku?.trim() || null,
      stock: parsed.data.stock ?? -1,
      sellByWeight: parsed.data.sellByWeight ?? false,
      minWeightGrams: parsed.data.minWeightGrams,
      maxWeightGrams: parsed.data.maxWeightGrams,
      isService: parsed.data.isService ?? false,
      showPrice: parsed.data.showPrice ?? true,
      variants: parsed.data.variants?.length
        ? { create: parsed.data.variants }
        : undefined,
      isPromotion: parsed.data.isPromotion ?? false,
      promotionPriceCents: parsed.data.promotionPriceCents ?? null,
      discountPercentage: parsed.data.discountPercentage ?? null,
      promotionStartDate: parsed.data.promotionStartDate ?? null,
      promotionEndDate: parsed.data.promotionEndDate ?? null,
    },
    select: { id: true, name: true },
  });

  if (parsed.data.isPromotion) {
    broadcastPromotion({
      storeName: store.name || "Mercadito Ocoyoacac",
      productName: product.name,
      discountPercentage: parsed.data.discountPercentage ?? null,
    });
  }

  return NextResponse.json({ ok: true, product });
}
