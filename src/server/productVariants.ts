export type VariantInput = {
  id?: string;
  name: string;
  priceCents: number;
  sortOrder: number;
};

export type VariantDb = {
  productVariant: {
    findMany(args: { where: { productId: string }; select: { id: true } }): Promise<{ id: string }[]>;
    deleteMany(args: { where: { id: { in: string[] } } }): Promise<unknown>;
    update(args: {
      where: { id: string };
      data: { name: string; priceCents: number; sortOrder: number };
    }): Promise<unknown>;
    create(args: {
      data: { productId: string; name: string; priceCents: number; sortOrder: number };
    }): Promise<unknown>;
  };
};

export async function syncProductVariants(db: VariantDb, productId: string, variants: VariantInput[]): Promise<void> {
  const existing = await db.productVariant.findMany({
    where: { productId },
    select: { id: true },
  });
  const existingIds = new Set(existing.map((v) => v.id));
  const incomingIds = new Set(variants.filter((v) => v.id).map((v) => v.id!));

  const toDelete = existing.filter((v) => !incomingIds.has(v.id));
  if (toDelete.length > 0) {
    await db.productVariant.deleteMany({
      where: { id: { in: toDelete.map((v) => v.id) } },
    });
  }

  for (const variant of variants) {
    if (variant.id && existingIds.has(variant.id)) {
      await db.productVariant.update({
        where: { id: variant.id },
        data: { name: variant.name, priceCents: variant.priceCents, sortOrder: variant.sortOrder },
      });
    } else {
      await db.productVariant.create({
        data: {
          productId,
          name: variant.name,
          priceCents: variant.priceCents,
          sortOrder: variant.sortOrder,
        },
      });
    }
  }
}
