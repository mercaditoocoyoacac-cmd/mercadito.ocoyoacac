import { describe, expect, it } from "vitest";
import {
  computeCouponDiscountCents,
  effectiveUnitPriceCents,
  lineSubtotalCents,
} from "@/lib/pricing";

const now = new Date("2026-06-01T12:00:00Z");
const plain = { isPromotion: false, promotionPriceCents: null, promotionEndDate: null };

describe("precio unitario efectivo", () => {
  it("usa el precio base sin promociones", () => {
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo: null, product: plain, hasCouponCode: false, now })).toBe(1000);
  });

  it("aplica precio promocional de la tienda", () => {
    const promo = { promoPriceCents: 750, discountPercentage: null, requiresCoupon: false };
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo, product: plain, hasCouponCode: false, now })).toBe(750);
  });

  it("aplica porcentaje de descuento redondeado", () => {
    const promo = { promoPriceCents: null, discountPercentage: 15, requiresCoupon: false };
    expect(effectiveUnitPriceCents({ basePriceCents: 999, promo, product: plain, hasCouponCode: false, now })).toBe(849);
  });

  it("no aplica una promoción que requiere cupón si no se capturó cupón", () => {
    const promo = { promoPriceCents: 500, discountPercentage: null, requiresCoupon: true };
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo, product: plain, hasCouponCode: false, now })).toBe(1000);
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo, product: plain, hasCouponCode: true, now })).toBe(500);
  });

  it("usa la promoción propia del producto vigente", () => {
    const product = { isPromotion: true, promotionPriceCents: 600, promotionEndDate: "2026-07-01T00:00:00Z" };
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo: null, product, hasCouponCode: false, now })).toBe(600);
  });

  it("ignora la promoción del producto vencida", () => {
    const product = { isPromotion: true, promotionPriceCents: 600, promotionEndDate: new Date("2026-05-01T00:00:00Z") };
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo: null, product, hasCouponCode: false, now })).toBe(1000);
  });

  it("la promoción de la tienda tiene prioridad sobre la del producto cuando aplica", () => {
    const promo = { promoPriceCents: 700, discountPercentage: null, requiresCoupon: false };
    const product = { isPromotion: true, promotionPriceCents: 600, promotionEndDate: null };
    expect(effectiveUnitPriceCents({ basePriceCents: 1000, promo, product, hasCouponCode: false, now })).toBe(700);
  });
});

describe("subtotal de línea", () => {
  it("multiplica por cantidad", () => {
    expect(lineSubtotalCents({ unitPriceCents: 250, quantity: 3, sellByWeight: false, weightGrams: null })).toBe(750);
  });

  it("calcula por peso cuando el producto se vende por gramo", () => {
    expect(lineSubtotalCents({ unitPriceCents: 10000, quantity: 2, sellByWeight: true, weightGrams: 500 })).toBe(10000);
  });

  it("ignora el peso si el producto no se vende por peso", () => {
    expect(lineSubtotalCents({ unitPriceCents: 300, quantity: 2, sellByWeight: false, weightGrams: 500 })).toBe(600);
  });
});

describe("descuento de cupón", () => {
  it("calcula porcentaje redondeado", () => {
    expect(computeCouponDiscountCents(1999, { discountType: "PERCENTAGE", discountValue: 10 })).toBe(200);
  });

  it("usa monto fijo", () => {
    expect(computeCouponDiscountCents(5000, { discountType: "FIXED", discountValue: 1000 })).toBe(1000);
  });

  it("nunca descuenta más que el subtotal", () => {
    expect(computeCouponDiscountCents(800, { discountType: "FIXED", discountValue: 1000 })).toBe(800);
  });
});
