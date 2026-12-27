





export interface Variant {
  id: string;
  name: string;
  priceCents: number;
  sortOrder: number;
}

export interface Product {
  id: string;
  name: string;
  description: string | null;
  priceCents: number;
  currency: string;
  imageUrl: string | null;
  isActive: boolean;
  sku: string | null;
  stock: number;
  sellByWeight: boolean;
  minWeightGrams: number;
  maxWeightGrams: number;
  isService: boolean;
  showPrice: boolean;
  isPromotion: boolean;
  promotionPriceCents: number | null;
  discountPercentage: number | null;
  promotionStartDate: string | null;
  promotionEndDate: string | null;
  variants: Variant[];
}

export interface VariantEntry {
  key: string;
  id?: string;
  name: string;
  price: string;
}

