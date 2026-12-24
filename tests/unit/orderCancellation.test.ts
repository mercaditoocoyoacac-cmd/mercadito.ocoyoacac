import { describe, expect, it } from "vitest";
import {
  canCancelOrder,
  getCancellationBlockMessage,
  getStaffCancellationBlockMessage,
  requiresCancellationReason,
} from "@/lib/orderCancellation";

describe("cancelación de pedidos", () => {
  it("permite al cliente cancelar solo en PENDING", () => {
    expect(getCancellationBlockMessage("PENDING")).toBeNull();
    expect(canCancelOrder("PENDING")).toBe(true);
  });

  it.each(["CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"])(
    "bloquea al cliente en %s",
    (status) => {
      expect(getCancellationBlockMessage(status)).toContain("ya confirmó");
      expect(canCancelOrder(status)).toBe(false);
    },
  );

  it("bloquea cualquier cancelación de pedidos ya cancelados o entregados", () => {
    expect(getCancellationBlockMessage("CANCELLED")).toBe("Este pedido ya fue cancelado.");
    expect(getCancellationBlockMessage("COMPLETED")).toBe("No se puede cancelar un pedido entregado.");
    expect(getStaffCancellationBlockMessage("CANCELLED")).toBe("Este pedido ya fue cancelado.");
    expect(getStaffCancellationBlockMessage("COMPLETED")).toBe("No se puede cancelar un pedido entregado.");
  });

  it("el personal no tiene bloqueo por estado activo", () => {
    expect(getStaffCancellationBlockMessage("CONFIRMED")).toBeNull();
    expect(getStaffCancellationBlockMessage("OUT_FOR_DELIVERY")).toBeNull();
  });

  it("exige motivo a partir de cualquier estado distinto de PENDING", () => {
    expect(requiresCancellationReason("PENDING")).toBe(false);
    expect(requiresCancellationReason("CONFIRMED")).toBe(true);
  });
});
