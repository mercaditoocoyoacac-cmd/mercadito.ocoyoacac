import { describe, expect, it } from "vitest";
import { buildVendorProductPayload, type VendorProductValues } from "@/lib/vendorProductPayload";

const base: VendorProductValues = {
  name: "Concha",
  description: "  De vainilla  ",
  price: "12.5",
  imageUrl: "",
  sku: "  CON-1 ",
  stock: "",
  sellByWeight: false,
  minWeightGrams: "",
  maxWeightGrams: "",
  isService: false,
  showPrice: true,
  variants: [],
  isPromotion: false,
  promotionPrice: "",
  discountPercentage: "",
  promotionStartDate: "",
  promotionEndDate: "",
};

describe("payload de producto del vendedor", () => {
  it("alta: omite campos vacíos en lugar de mandar null", () => {
    const payload = buildVendorProductPayload(base, "create");
    expect(payload.imageUrl).toBeUndefined();
    expect(payload.promotionPriceCents).toBeUndefined();
    expect(payload.variants).toBeUndefined();
    expect(payload.sku).toBe("CON-1");
    expect(payload.stock).toBe(-1);
    expect(payload.priceCents).toBe(1250);
    expect(payload.description).toBe("De vainilla");
  });

  it("edición: manda null para poder borrar imagen, sku y promoción", () => {
    const payload = buildVendorProductPayload(base, "edit");
    expect(payload.imageUrl).toBeNull();
    expect(payload.promotionPriceCents).toBeNull();
    expect(payload.discountPercentage).toBeNull();
    expect(payload.promotionStartDate).toBeNull();
    expect(payload.sku).toBe("CON-1");
  });

  it("edición: siempre manda la lista de variantes, con IDs, aunque esté vacía", () => {
    const payload = buildVendorProductPayload(base, "edit");
    expect(payload.variants).toEqual([]);
    const withVariants = buildVendorProductPayload(
      { ...base, variants: [{ id: "v1", name: " Chica ", price: "10" }] },
      "edit",
    );
    expect(withVariants.variants).toEqual([{ id: "v1", name: "Chica", priceCents: 1000, sortOrder: 0 }]);
  });

  it("alta: las variantes no llevan ID", () => {
    const payload = buildVendorProductPayload(
      { ...base, variants: [{ id: "x", name: "Grande", price: "20" }] },
      "create",
    );
    expect(payload.variants).toEqual([{ name: "Grande", priceCents: 2000, sortOrder: 0 }]);
  });

  it("duplicar: agrega (copia) al nombre y -COPIA al sku, y conserva IDs de variantes", () => {
    const payload = buildVendorProductPayload(
      { ...base, variants: [{ id: "v1", name: "Chica", price: "10" }] },
      "duplicate",
    );
    expect(payload.name).toBe("Concha (copia)");
    expect(payload.sku).toBe("CON-1-COPIA");
    expect(payload.variants).toEqual([{ id: "v1", name: "Chica", priceCents: 1000, sortOrder: 0 }]);
    expect(payload.promotionPriceCents).toBeUndefined();
  });

  it("duplicar sin sku no inventa uno", () => {
    expect(buildVendorProductPayload({ ...base, sku: " " }, "duplicate").sku).toBeUndefined();
  });

  it("pesos solo se envían cuando el producto se vende por peso", () => {
    const off = buildVendorProductPayload(base, "edit");
    expect(off.minWeightGrams).toBeUndefined();
    const on = buildVendorProductPayload({ ...base, sellByWeight: true, minWeightGrams: "", maxWeightGrams: "2000" }, "edit");
    expect(on.minWeightGrams).toBe(100);
    expect(on.maxWeightGrams).toBe(2000);
  });

  it("promoción: con fechas y precio la manda; sin promoción la deja en null o undefined según el modo", () => {
    const promo = buildVendorProductPayload(
      { ...base, isPromotion: true, promotionPrice: "9", promotionStartDate: "2027-01-01", promotionEndDate: "2027-01-31" },
      "create",
    );
    expect(promo.promotionPriceCents).toBe(900);
    expect(promo.promotionStartDate).toBe(new Date("2027-01-01").toISOString());
    expect(buildVendorProductPayload(base, "create").promotionStartDate).toBeUndefined();
  });

  it("showPrice solo aplica a servicios", () => {
    expect(buildVendorProductPayload({ ...base, showPrice: false }, "edit").showPrice).toBe(true);
    expect(buildVendorProductPayload({ ...base, isService: true, showPrice: false }, "edit").showPrice).toBe(false);
  });
});
