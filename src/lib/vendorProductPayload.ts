export type VendorVariantInput = {
  id?: string;
  name: string;
  price: string;
};

export type VendorProductValues = {
  name: string;
  description: string;
  price: string;
  imageUrl: string;
  sku: string;
  stock: string;
  sellByWeight: boolean;
  minWeightGrams: string;
  maxWeightGrams: string;
  isService: boolean;
  showPrice: boolean;
  variants: VendorVariantInput[];
  isPromotion: boolean;
  promotionPrice: string;
  discountPercentage: string;
  promotionStartDate: string;
  promotionEndDate: string;
};

export type VendorProductMode = "create" | "edit" | "duplicate";

function variantsFor(values: VendorProductValues, mode: VendorProductMode) {
  const mapped = values.variants
    .filter((v) => v.name.trim())
    .map((v, i) => ({
      ...(mode === "create" ? {} : { id: v.id }),
      name: v.name.trim(),
      priceCents: Math.round(Number(v.price) * 100) || 0,
      sortOrder: i,
    }));
  if (mode === "create") return mapped.length > 0 ? mapped : undefined;
  return mapped;
}

export function buildVendorProductPayload(values: VendorProductValues, mode: VendorProductMode) {
  const clear = mode === "edit" ? null : undefined;
  const promoOn = values.isPromotion;
  const priceNumber = Number(values.price);
  const stock = values.stock.trim() === "" ? -1 : parseInt(values.stock) || 0;
  const weights = values.sellByWeight
    ? {
        minWeightGrams: parseInt(values.minWeightGrams) || 100,
        maxWeightGrams: parseInt(values.maxWeightGrams) || 5000,
      }
    : { minWeightGrams: undefined, maxWeightGrams: undefined };

  const skuTrim = values.sku.trim();
  const sku =
    mode === "duplicate"
      ? skuTrim ? `${skuTrim}-COPIA` : undefined
      : skuTrim || clear;

  return {
    name: mode === "duplicate" ? `${values.name} (copia)` : values.name,
    description: values.description.trim() || undefined,
    priceCents: Math.round(priceNumber * 100),
    imageUrl: values.imageUrl || (mode === "edit" ? null : undefined),
    sku,
    stock,
    sellByWeight: values.sellByWeight,
    ...weights,
    isService: values.isService,
    showPrice: values.isService ? values.showPrice : true,
    variants: variantsFor(values, mode),
    isPromotion: promoOn,
    promotionPriceCents: promoOn && values.promotionPrice ? Math.round(Number(values.promotionPrice) * 100) : clear,
    discountPercentage: promoOn && values.discountPercentage ? parseInt(values.discountPercentage) : clear,
    promotionStartDate:
      promoOn && values.promotionStartDate ? new Date(values.promotionStartDate).toISOString() : clear,
    promotionEndDate:
      promoOn && values.promotionEndDate ? new Date(values.promotionEndDate).toISOString() : clear,
  };
}
