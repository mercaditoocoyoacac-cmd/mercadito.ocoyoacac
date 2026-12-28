import { notFound } from "next/navigation";
import { prisma } from "@/server/prisma";
import { isStoreOpen, getTodayScheduleLabel } from "@/lib/schedule";
import { isStorePremium } from "@/lib/membership";
import { StorefrontClient } from "@/components/storefront/StorefrontClient";
import { loadStoreCombos, toStorefrontCombo } from "@/server/combos";

export const dynamic = "force-dynamic";

export default async function StorefrontPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ producto?: string }>;
}) {
  const { slug } = await params;
  const { producto } = await searchParams;
  const store = await prisma.store.findUnique({
    where: { slug },
    select: {
      id: true,
      slug: true,
      name: true,
      category: true,
      description: true,
      phone: true,
      address: true,
      imageUrl: true,
      isActive: true,
      openTime: true,
      closeTime: true,
      scheduleDays: true,
      scheduleDetails: true,
      plan: true,
      subscription: { select: { status: true, endDate: true } },
    },
  });
  if (!store || !store.isActive) return notFound();

  const open = store.category === "SERVICIOS" ? true : isStoreOpen(store);
  const isPremium = isStorePremium(store);

  const [ratingAgg, products] = await Promise.all([
    prisma.orderRating.aggregate({
      where: { order: { storeId: store.id } },
      _avg: { storeScore: true },
      _count: { _all: true },
    }),
    prisma.product.findMany({
      where: { storeId: store.id, isActive: true, isCombo: false },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "desc" }],
      select: {
        id: true,
        name: true,
        description: true,
        priceCents: true,
        currency: true,
        imageUrl: true,
        isUnavailable: true,
        sellByWeight: true,
        minWeightGrams: true,
        maxWeightGrams: true,
        isService: true,
        showPrice: true,
        soldCount: true,
        isPromotion: true,
        promotionPriceCents: true,
        discountPercentage: true,
        store: { select: { category: true } },
        variants: {
          where: { isActive: true },
          select: { id: true, name: true, priceCents: true },
          orderBy: { sortOrder: "asc" },
        },
      },
    }),
  ]);

  const reviewCount = ratingAgg._count._all;
  const rating = ratingAgg._avg.storeScore ?? null;
  const scheduleLabel = store.category === "SERVICIOS" ? null : getTodayScheduleLabel(store);

  const storePromotions = isStorePremium(store) ? await prisma.promotion.findMany({
    where: {
      storeId: store.id,
      isActive: true,
      OR: [
        { endDate: null },
        { endDate: { gte: new Date() } },
      ],
    },
    select: {
      id: true,
      title: true,
      description: true,
      discountPercentage: true,
      requiresCoupon: true,
      products: {
        select: {
          promoPriceCents: true,
          quantity: true,
          product: {
            select: {
              id: true,
              name: true,
              imageUrl: true,
              priceCents: true,
            },
          },
        },
      },
    },
    orderBy: { createdAt: "desc" },
  }) : [];

  const combos = (await loadStoreCombos(store.id, { activeOnly: true })).map(toStorefrontCombo);

  return (
    <StorefrontClient
      openProductId={producto ?? null}
      combos={JSON.parse(JSON.stringify(combos))}
      store={JSON.parse(JSON.stringify(store))}
      products={JSON.parse(JSON.stringify(products))}
      storePromotions={JSON.parse(JSON.stringify(storePromotions))}
      open={open}
      isPremium={isPremium}
      rating={rating}
      reviewCount={reviewCount}
      scheduleLabel={scheduleLabel}
    />
  );
}
