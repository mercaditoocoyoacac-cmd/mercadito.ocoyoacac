import { NextResponse } from "next/server";
import { prisma } from "@/server/prisma";
import { requireUser } from "@/server/requireUser";
import { applyCouponSchema } from "@/lib/schemas";
import { computeCouponDiscountCents, effectiveUnitPriceCents, lineSubtotalCents } from "@/lib/pricing";

export async function POST(req: Request) {
  const auth = await requireUser();
  if (!auth.ok) return auth.res;

  const json = await req.json().catch(() => null);
  const parsed = applyCouponSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Código inválido." }, { status: 400 });
  }

  const code = parsed.data.code.toUpperCase().trim();

  const items = await prisma.cartItem.findMany({
    where: { userId: auth.userId },
    select: {
      quantity: true,
      weightGrams: true,
      variantId: true,
      variant: { select: { priceCents: true } },
      product: {
        select: {
          id: true,
          priceCents: true,
          sellByWeight: true,
          storeId: true,
          isPromotion: true,
          promotionPriceCents: true,
          promotionEndDate: true,
        },
      },
    },
  });

  if (items.length === 0) {
    return NextResponse.json({ ok: false, error: "Carrito vacío." }, { status: 400 });
  }

  const storeId = items[0]!.product.storeId;
  if (items.some((i) => i.product.storeId !== storeId)) {
    return NextResponse.json({ ok: false, error: "Carrito con múltiples tiendas." }, { status: 400 });
  }

  const coupon = await prisma.coupon.findUnique({
    where: { code },
    include: { stores: { select: { storeId: true } } },
  });

  if (!coupon) {
    return NextResponse.json({ ok: false, error: "Cupón no encontrado." }, { status: 404 });
  }

  if (!coupon.stores.some((s) => s.storeId === storeId)) {
    return NextResponse.json({ ok: false, error: "Este cupón no es válido para esta tienda." }, { status: 404 });
  }

  const couponUsers = await prisma.couponUser.findMany({ where: { couponId: coupon.id }, select: { userId: true } });
  if (couponUsers.length > 0 && !couponUsers.some((u) => u.userId === auth.userId)) {
    return NextResponse.json({ ok: false, error: "Este cupón no está disponible para tu cuenta." }, { status: 400 });
  }

  if (!coupon.isActive) {
    return NextResponse.json({ ok: false, error: "Este cupón ya no está activo." }, { status: 400 });
  }

  const now = new Date();
  if (coupon.startsAt && coupon.startsAt > now) {
    return NextResponse.json({ ok: false, error: "Este cupón aún no está vigente." }, { status: 400 });
  }
  if (coupon.expiresAt && coupon.expiresAt < now) {
    return NextResponse.json({ ok: false, error: "Este cupón ya expiró." }, { status: 400 });
  }

  if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
    return NextResponse.json({ ok: false, error: "Este cupón ya alcanzó su límite de usos." }, { status: 400 });
  }

  if (coupon.maxUsesPerUser) {
    const userUsage = await prisma.order.count({
      where: { userId: auth.userId, couponId: coupon.id },
    });
    if (userUsage >= coupon.maxUsesPerUser) {
      return NextResponse.json({ ok: false, error: "Ya usaste este cupón el máximo de veces permitido." }, { status: 400 });
    }
  }

  if (coupon.userRegisteredBefore || coupon.storeCreatedBefore) {
    const user = await prisma.user.findUnique({ where: { id: auth.userId }, select: { createdAt: true } });
    const storeRecord = await prisma.store.findUnique({ where: { id: storeId }, select: { createdAt: true } });
    if (coupon.userRegisteredBefore && user && user.createdAt >= coupon.userRegisteredBefore) {
      return NextResponse.json({ ok: false, error: "Este cupón es solo para usuarios registrados antes de " + coupon.userRegisteredBefore.toLocaleDateString("es-MX") + "." }, { status: 400 });
    }
    if (coupon.storeCreatedBefore && storeRecord && storeRecord.createdAt >= coupon.storeCreatedBefore) {
      return NextResponse.json({ ok: false, error: "Este cupón es solo para tiendas creadas antes de " + coupon.storeCreatedBefore.toLocaleDateString("es-MX") + "." }, { status: 400 });
    }
  }

  const activePromotions = await prisma.promotion.findMany({
    where: {
      storeId,
      isActive: true,
      OR: [{ startDate: null }, { startDate: { lte: now } }],
      AND: [{ OR: [{ endDate: null }, { endDate: { gte: now } }] }],
    },
    include: {
      products: { select: { productId: true, promoPriceCents: true } },
    },
  });

  const promoMap = new Map<string, { promoPriceCents: number | null; discountPercentage: number | null; requiresCoupon: boolean }>();
  for (const promo of activePromotions) {
    for (const pp of promo.products) {
      promoMap.set(pp.productId, { promoPriceCents: pp.promoPriceCents, discountPercentage: promo.discountPercentage, requiresCoupon: promo.requiresCoupon });
    }
  }

  const subtotalCents = items.reduce((sum, item) => {
    const unitPrice = effectiveUnitPriceCents({
      basePriceCents: item.variant?.priceCents ?? item.product.priceCents,
      promo: promoMap.get(item.product.id),
      product: item.product,
      hasCouponCode: true,
      now,
    });
    return sum + lineSubtotalCents({
      unitPriceCents: unitPrice,
      quantity: item.quantity,
      sellByWeight: item.product.sellByWeight,
      weightGrams: item.weightGrams,
    });
  }, 0);

  if (coupon.minPurchaseCents && subtotalCents < coupon.minPurchaseCents) {
    const minFormatted = `$${(coupon.minPurchaseCents / 100).toFixed(2)}`;
    return NextResponse.json({
      ok: false,
      error: `Compra mínima de ${minFormatted} para usar este cupón.`,
    }, { status: 400 });
  }

  const discountCents = computeCouponDiscountCents(subtotalCents, coupon);

  return NextResponse.json({
    ok: true,
    coupon: {
      id: coupon.id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discountCents,
    },
  });
}
