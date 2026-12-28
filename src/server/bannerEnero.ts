import { unstable_cache } from "next/cache";
import { prisma } from "@/server/prisma";
import {
  BANNER_ENERO,
  SERVICE_STORE_CATEGORY,
  selectBannerItems,
  type BannerItem,
  type BannerProductCandidate,
} from "@/lib/banner-enero";

async function loadBannerEneroItems(): Promise<BannerItem[]> {
  const windowMs = BANNER_ENERO.revalidateSeconds * 1000;
  const seed = Math.floor(Date.now() / windowMs);

  const [products, soldRows, storeRows] = await Promise.all([
    prisma.product.findMany({
      where: {
        isActive: true,
        isService: false,
        isCombo: false,
        isUnavailable: false,
        showPrice: true,
        imageUrl: { not: null },
        store: {
          isActive: true,
          isPublished: true,
          category: { not: SERVICE_STORE_CATEGORY },
        },
      },
      select: {
        id: true,
        name: true,
        imageUrl: true,
        priceCents: true,
        currency: true,
        sellByWeight: true,
        stock: true,
        isActive: true,
        isService: true,
        isUnavailable: true,
        showPrice: true,
        store: {
          select: { id: true, slug: true, name: true, category: true, isActive: true, isPublished: true },
        },
        variants: {
          where: { isActive: true },
          select: { priceCents: true },
        },
      },
    }),
    prisma.orderItem.groupBy({
      by: ["productId"],
      where: { productId: { not: null }, order: { status: "COMPLETED" } },
      _sum: { quantity: true },
    }),
    prisma.order.groupBy({
      by: ["storeId"],
      where: { status: "COMPLETED" },
      _count: { _all: true },
    }),
  ]);

  const soldByProduct = new Map<string, number>();
  for (const row of soldRows) {
    if (row.productId) soldByProduct.set(row.productId, row._sum.quantity ?? 0);
  }
  const ordersByStore = new Map(storeRows.map((row) => [row.storeId, row._count._all]));

  const candidates: BannerProductCandidate[] = products.map((p) => ({
    id: p.id,
    name: p.name,
    imageUrl: p.imageUrl,
    priceCents: p.priceCents,
    currency: p.currency,
    sellByWeight: p.sellByWeight,
    stock: p.stock,
    isActive: p.isActive,
    isService: p.isService,
    isUnavailable: p.isUnavailable,
    showPrice: p.showPrice,
    variantPricesCents: p.variants.map((v) => v.priceCents),
    soldUnits: soldByProduct.get(p.id) ?? 0,
    store: {
      ...p.store,
      completedOrders: ordersByStore.get(p.store.id) ?? 0,
    },
  }));

  return selectBannerItems(candidates, {
    seed,
    priorityProductIds: BANNER_ENERO.priorityProductIds,
  });
}

export const getBannerEneroItems = unstable_cache(
  loadBannerEneroItems,
  ["banner-enero-v1"],
  { revalidate: BANNER_ENERO.revalidateSeconds, tags: ["banner-enero"] },
);
