export type PromoRule = {
  promoPriceCents: number | null;
  discountPercentage: number | null;
  requiresCoupon: boolean;
};

export type ProductPromotion = {
  isPromotion: boolean;
  promotionPriceCents: number | null;
  promotionEndDate: Date | string | null;
};

export type UnitPriceInput = {
  basePriceCents: number;
  promo: PromoRule | null | undefined;
  product: ProductPromotion;
  hasCouponCode: boolean;
  now: Date;
};

export function effectiveUnitPriceCents({ basePriceCents, promo, product, hasCouponCode, now }: UnitPriceInput): number {
  let price = basePriceCents;

  if (promo && (!promo.requiresCoupon || hasCouponCode)) {
    if (promo.promoPriceCents != null) {
      price = promo.promoPriceCents;
    } else if (promo.discountPercentage && promo.discountPercentage > 0) {
      price = Math.round(price * (1 - promo.discountPercentage / 100));
    }
  } else if (product.isPromotion && product.promotionPriceCents != null) {
    if (!product.promotionEndDate || new Date(product.promotionEndDate) >= now) {
      price = product.promotionPriceCents;
    }
  }

  return price;
}

export function lineSubtotalCents(input: {
  unitPriceCents: number;
  quantity: number;
  sellByWeight: boolean;
  weightGrams: number | null | undefined;
}): number {
  const { unitPriceCents, quantity, sellByWeight, weightGrams } = input;
  if (sellByWeight && weightGrams) {
    return Math.round((weightGrams / 1000) * unitPriceCents) * quantity;
  }
  return quantity * unitPriceCents;
}

export function computeCouponDiscountCents(
  subtotalCents: number,
  coupon: { discountType: string; discountValue: number },
): number {
  const raw =
    coupon.discountType === "PERCENTAGE"
      ? Math.round((subtotalCents * coupon.discountValue) / 100)
      : coupon.discountValue;
  return Math.min(raw, subtotalCents);
}
