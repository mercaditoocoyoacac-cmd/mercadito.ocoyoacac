import { NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { prisma } from "@/server/prisma";
import { requireRole } from "@/server/requireUser";
import { notifyCustomerOrderCompleted } from "@/server/notifications";
import { notifyOrderFinished, notifyOrderOutForDelivery } from "@/server/orderNotifications";
import { appendStatusTimestamp } from "@/lib/statusTimestamps";

export async function POST(req: Request) {
  const auth = await requireRole("DELIVERY", "VENDOR", "ADMIN");
  if (!auth.ok) return auth.res;

  const userId = auth.userId;

  const currentUser = await prisma.user.findUnique({
    where: { id: userId },
    select: { role: true, additionalRoles: true },
  });

  const json = await req.json().catch(() => null);
  const { orderId, code, action } = json || {};
  const normalizedCode = typeof code === "string" ? code.trim().toUpperCase() : "";

  if (!orderId || !normalizedCode) {
    return NextResponse.json({ ok: false, error: "Código requerido" }, { status: 400 });
  }

  let order;
  if (action === "pickup") {
    order = await prisma.order.findFirst({
      where: { id: orderId, deliveryCode: normalizedCode },
      include: {
        store: { select: { name: true } },
        user: { select: { name: true, phone: true } },
      },
    });
  } else {
    order = await prisma.order.findFirst({
      where: { id: orderId, pickupCode: normalizedCode },
      include: {
        store: { select: { name: true } },
        user: { select: { name: true, phone: true } },
      },
    });
  }

  if (!order) {
    return NextResponse.json({ ok: false, error: "Código inválido" }, { status: 404 });
  }

  if (order.status === "COMPLETED") {
    return NextResponse.json({ ok: false, error: "Orden ya entregada" }, { status: 400 });
  }

  if (order.fulfillmentType === "DELIVERY") {
    const pickupAllowed = action === "pickup" && (order.status === "CONFIRMED" || order.status === "READY");
    const deliveryAllowed = action !== "pickup" && order.status === "OUT_FOR_DELIVERY";
    if (!pickupAllowed && !deliveryAllowed) {
      return NextResponse.json(
        { ok: false, error: action === "pickup" ? "El pedido todavía no está listo para recoger" : "El pedido aún no ha sido recogido" },
        { status: 409 },
      );
    }
  }

  let newStatus = "COMPLETED";
  let message = "Entrega confirmada";

  if (action === "pickup") {
    newStatus = "OUT_FOR_DELIVERY";
    message = "Producto recogido - En camino";
  }

  const currentTs = order.statusTimestamps as Record<string, string> | null;

  await prisma.order.update({
    where: { id: orderId },
    data: {
      status: newStatus as "COMPLETED" | "OUT_FOR_DELIVERY",
      statusTimestamps: appendStatusTimestamp(currentTs, newStatus),
      ...((currentUser?.role === "DELIVERY" || (currentUser?.additionalRoles ?? "").split(",").includes("DELIVERY")) && !order.deliveryUserId ? { deliveryUserId: userId } : {}),
    },
  });

  revalidatePath(`/mis-pedidos/${orderId}`);
  revalidatePath(`/vendor/pedidos/${orderId}`);
  revalidatePath("/vendor/pedidos");

  if (newStatus === "COMPLETED") {
    await notifyCustomerOrderCompleted(orderId);
    await notifyOrderFinished(orderId, { skipCustomer: true });
  }

  if (newStatus === "OUT_FOR_DELIVERY") {
    await notifyOrderOutForDelivery(orderId);
  }

  return NextResponse.json({
    ok: true,
    message,
    order: {
      id: order.id,
      customerName: order.customerName,
      total: order.totalCents,
      storeName: order.store.name,
      status: newStatus,
    },
  });
}

export async function GET(req: Request) {
  const auth = await requireRole("DELIVERY", "VENDOR", "ADMIN");
  if (!auth.ok) return auth.res;

  const { searchParams } = new URL(req.url);
  const code = searchParams.get("code");

  if (!code) {
    return NextResponse.json({ ok: false, error: "Código requerido" }, { status: 400 });
  }

  try {
    let rawCode = code;

    try {
      const data = JSON.parse(code);
      rawCode = data.code;
    } catch {
    }

    const normalizedCode = String(rawCode).trim().toUpperCase();

    const order = await prisma.order.findFirst({
      where: { OR: [{ deliveryCode: normalizedCode }, { pickupCode: normalizedCode }] },
      select: {
        id: true,
        customerName: true,
        customerPhone: true,
        customerAddress: true,
        status: true,
        totalCents: true,
        deliveryCode: true,
        pickupCode: true,
        store: { select: { name: true, phone: true } },
      },
    });

    if (!order) {
      return NextResponse.json({ ok: false, error: "Código no encontrado" }, { status: 404 });
    }

    return NextResponse.json({ ok: true, order });
  } catch {
    return NextResponse.json({ ok: false, error: "Código inválido" }, { status: 400 });
  }
}
