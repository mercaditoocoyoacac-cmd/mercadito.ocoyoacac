import { describe, expect, it } from "vitest";
import { deliveryCodeBlockMessage } from "@/lib/deliveryCodeRules";

describe("estado del pedido para códigos de entrega", () => {
  it("recoger en envío solo en CONFIRMED o READY", () => {
    expect(deliveryCodeBlockMessage("pickup", "DELIVERY", "CONFIRMED")).toBeNull();
    expect(deliveryCodeBlockMessage("pickup", "DELIVERY", "READY")).toBeNull();
    expect(deliveryCodeBlockMessage("pickup", "DELIVERY", "PENDING")).toContain("recoger");
    expect(deliveryCodeBlockMessage("pickup", "DELIVERY", "OUT_FOR_DELIVERY")).toContain("recoger");
  });

  it("entregar en envío solo en OUT_FOR_DELIVERY", () => {
    expect(deliveryCodeBlockMessage("deliver", "DELIVERY", "OUT_FOR_DELIVERY")).toBeNull();
    expect(deliveryCodeBlockMessage(undefined, "DELIVERY", "OUT_FOR_DELIVERY")).toBeNull();
    expect(deliveryCodeBlockMessage("deliver", "DELIVERY", "READY")).toContain("recogido");
  });

  it("no restringe pedidos de recogida en tienda", () => {
    expect(deliveryCodeBlockMessage("deliver", "PICKUP", "PENDING")).toBeNull();
    expect(deliveryCodeBlockMessage("pickup", "PICKUP", "PENDING")).toBeNull();
  });
});
