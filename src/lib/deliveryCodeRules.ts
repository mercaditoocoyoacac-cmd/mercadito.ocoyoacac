export function deliveryCodeBlockMessage(
  action: string | undefined,
  fulfillmentType: string,
  status: string,
): string | null {
  if (fulfillmentType !== "DELIVERY") return null;

  if (action === "pickup") {
    return status === "CONFIRMED" || status === "READY" ? null : "El pedido todavía no está listo para recoger";
  }

  return status === "OUT_FOR_DELIVERY" ? null : "El pedido aún no ha sido recogido";
}
