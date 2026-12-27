import { useEffect, useState } from "react";
import { formatMoney } from "@/lib/format";
import { getStatusLabel } from "@/lib/labels";
import { openMapsUrl, getMapsUrl } from "@/lib/geo";
import type { MapPoint } from "@/components/admin/AdminDriverMap";

export interface OrderItem {
  id: string;
  quantity: number;
  weightGrams: number | null;
  priceCents: number;
  product: { id: string; name: string; imageUrl: string | null } | null;
}

export interface Driver {
  id: string;
  name: string | null;
  email: string;
  phone: string | null;
  latitude: number | null;
  longitude: number | null;
  updatedAt: string;
}

export interface OrderData {
  id: string;
  status: string;
  fulfillmentType: string;
  paymentMethod: string;
  paymentVerified?: boolean;
  customerName: string;
  customerPhone: string;
  customerAddress: string | null;
  customerLat: number | null;
  customerLng: number | null;
  notes: string | null;
  subtotalCents: number;
  deliveryCents: number;
  totalCents: number;
  currency: string;
  deliveryCode: string | null;
  pickupCode: string | null;
  arrivedAt: string | null;
  arrivalConfirmedAt: string | null;
  driverLat: number | null;
  driverLng: number | null;
  driverLocationAt: string | null;
  createdAt: string;
  updatedAt: string;
  statusTimestamps: Record<string, string> | null;
  user: { id: string; name: string | null; email: string; phone: string | null };
  store: { id: string; name: string; slug: string; latitude: number | null; longitude: number | null; address: string | null; phone: string | null };
  deliveryUser: { id: string; name: string | null; email: string; phone: string | null } | null;
  items: OrderItem[];
}

export interface ApiResponse {
  ok: boolean;
  orders: OrderData[];
  drivers: Driver[];
}

export const STATUS_FLOW = ["PENDING", "CONFIRMED", "READY", "OUT_FOR_DELIVERY", "COMPLETED"];

export function getTimelineStages(statusTimestamps: Record<string, string> | null): { status: string; label: string; time: string | null; done: boolean }[] {
  const ts = statusTimestamps || {};
  return STATUS_FLOW.map((s) => ({
    status: s,
    label: getStatusLabel(s),
    time: ts[s] ? new Date(ts[s]).toLocaleString("es-MX", { hour: "2-digit", minute: "2-digit", day: "2-digit", month: "2-digit" }) : null,
    done: !!ts[s],
  }));
}

export function getTimeAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "ahora";
  if (mins < 60) return `hace ${mins} min`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `hace ${hrs}h`;
  const days = Math.floor(hrs / 24);
  return `hace ${days}d`;
}

export const ACTIVE_STATUSES = ["CONFIRMED", "READY", "OUT_FOR_DELIVERY"];
export const MAP_STATUSES = ["PENDING", ...ACTIVE_STATUSES];

export function buildOrderPoints(order: OrderData, driver?: Driver): MapPoint[] {
  const points: MapPoint[] = [];

  if (order.store.latitude != null && order.store.longitude != null) {
    points.push({
      id: `store:${order.store.id}`,
      label: `Tienda · ${order.store.name}`,
      lat: order.store.latitude,
      lng: order.store.longitude,
      kind: "store",
    });
  }

  if (order.deliveryUser) {
    const lat = order.driverLat ?? driver?.latitude ?? null;
    const lng = order.driverLng ?? driver?.longitude ?? null;
    const at = order.driverLat != null ? order.driverLocationAt : (driver?.updatedAt ?? null);
    if (lat != null && lng != null) {
      points.push({
        id: `driver:${order.deliveryUser.id}`,
        label: `Repartidor · ${order.deliveryUser.name || order.deliveryUser.email}`,
        lat,
        lng,
        kind: "driver",
        updatedAt: at,
      });
    }
  }

  if (order.customerLat != null && order.customerLng != null) {
    points.push({
      id: `customer:${order.id}`,
      label: `Cliente · ${order.customerName}`,
      lat: order.customerLat,
      lng: order.customerLng,
      kind: "customer",
      driverId: order.deliveryUser?.id,
    });
  }

  return points;
}

export function StatusBadge({ status }: { status: string }) {  const colors: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800 border-yellow-200",
    CONFIRMED: "bg-purple-100 text-purple-800 border-purple-200",
    READY: "bg-blue-100 text-blue-800 border-blue-200",
    OUT_FOR_DELIVERY: "bg-orange-100 text-orange-800 border-orange-200",
    COMPLETED: "bg-green-100 text-green-800 border-green-200",
    CANCELLED: "bg-red-100 text-red-800 border-red-200",
  };
  return (
    <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium ${colors[status] || "bg-[var(--surface)] text-[color:var(--text)]"}`}>
      {getStatusLabel(status)}
    </span>
  );
}

export function CompleteOrderButton({ orderId, onComplete }: { orderId: string; onComplete: () => void }) {
  const [completing, setCompleting] = useState(false);

  async function handleComplete() {
    if (!confirm("¿Marcar este pedido como completado?")) return;
    setCompleting(true);
    try {
      const res = await fetch("/api/admin/envios/complete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      const data = await res.json();
      if (data.ok) onComplete();
    } catch {}
    setCompleting(false);
  }

  return (
    <button
      onClick={handleComplete}
      disabled={completing}
      className="text-xs px-3 py-1.5 rounded-lg border border-green-200 text-green-700 hover:bg-green-50 transition-colors disabled:opacity-50"
    >
      {completing ? "..." : "✅ Marcar completado"}
    </button>
  );
}

export function OrderTimeline({ timestamps }: { timestamps: Record<string, string> | null }) {
  const stages = getTimelineStages(timestamps);
  const activeIdx = stages.findLastIndex((s) => s.done);

  return (
    <div className="space-y-1">
      {stages.map((s, i) => (
        <div key={s.status} className="flex items-center gap-3">
          <div className={`w-3 h-3 rounded-full shrink-0 ${s.done ? "bg-green-500" : "bg-[var(--surface-2)]"}`} />
          <div className="flex-1 min-w-0">
            <div className={`text-xs font-medium ${s.done ? "text-green-700" : "text-[color:var(--muted)]"}`}>
              {s.label}
            </div>
            {s.time && (
              <div className="text-[10px] text-[color:var(--muted)]">{s.time}</div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

export function OrderCard({ order, drivers, onRefresh }: { order: OrderData; drivers: Driver[]; onRefresh: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const [reassigning, setReassigning] = useState(false);
  const [selectedDriver, setSelectedDriver] = useState("");
  const [cancelling, setCancelling] = useState(false);
  const [actionMsg, setActionMsg] = useState<string | null>(null);
  const [notifying, setNotifying] = useState(false);
  const [pinging, setPinging] = useState(false);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), 30_000);
    return () => clearInterval(timer);
  }, []);

  const isActive = !["COMPLETED", "CANCELLED"].includes(order.status);
  const cancelled = order.status === "CANCELLED";

  async function handlePingLocation() {
    setPinging(true);
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/envios/ping-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id }),
      });
      const data = await res.json();
      if (data.ok) {
        setActionMsg(
          data.pinged > 0
            ? "Ubicación solicitada al repartidor"
            : "El repartidor ya fue consultado hace poco, espera unos segundos",
        );
        setTimeout(onRefresh, 6000);
      } else {
        setActionMsg(data.error || "No se pudo solicitar la ubicación");
      }
    } catch {
      setActionMsg("Error de red");
    }
    setPinging(false);
  }

  async function handleReassign() {
    if (!selectedDriver) return;
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/envios/reassign", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, driverId: selectedDriver }),
      });
      const data = await res.json();
      if (data.ok) {
        setActionMsg("Repartidor reasignado");
        setReassigning(false);
        onRefresh();
      } else {
        setActionMsg(data.error || "Error al reasignar");
      }
    } catch {
      setActionMsg("Error de red");
    }
  }

  async function handleCancel() {
    if (!confirm("¿Estás seguro de cancelar este pedido? Se restaurará el inventario.")) return;
    let reason: string | undefined;
    if (order.status !== "PENDING") {
      const entered = window.prompt("Indica el motivo de la cancelación (se registrará en el pedido):")?.trim();
      if (!entered || entered.length < 3) {
        setActionMsg("Debes indicar un motivo válido para cancelar un pedido confirmado.");
        return;
      }
      reason = entered;
    }
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/envios/cancel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, reason }),
      });
      const data = await res.json();
      if (data.ok) {
        setActionMsg("Pedido cancelado");
        setCancelling(false);
        onRefresh();
      } else {
        setActionMsg(data.error || "Error al cancelar");
      }
    } catch {
      setActionMsg("Error de red");
    }
  }

  async function handleNotify(to: string) {
    setNotifying(true);
    setActionMsg(null);
    try {
      const res = await fetch("/api/admin/envios/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId: order.id, to }),
      });
      const data = await res.json();
      setActionMsg(data.ok ? "Notificación enviada" : data.error || "Error");
    } catch {
      setActionMsg("Error de red");
    }
    setNotifying(false);
  }

  const storeCoords = order.store.latitude && order.store.longitude;
  const customerCoords = order.customerLat && order.customerLng;

  return (
    <div className={`rounded-xl border ${isActive ? "border-[var(--border)]" : cancelled ? "border-red-200 bg-red-50/30" : "border-[var(--border)] bg-gray-50/30"}`}>
      <button onClick={() => setExpanded(!expanded)} className="w-full text-left p-4">
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
            <div className="flex items-center gap-2 mb-1">
              <span className="font-medium text-sm truncate">{order.customerName}</span>
              <StatusBadge status={order.status} />
            </div>
            <div className="text-xs text-[color:var(--muted)] space-y-0.5">
              <div>{order.store.name} · {formatMoney(order.totalCents, order.currency)}</div>
              {order.deliveryUser && <div>🛵 {order.deliveryUser.name || order.deliveryUser.email}</div>}
              <div className="text-[10px]">Pedido #{order.id.slice(-8).toUpperCase()} · {getTimeAgo(order.updatedAt)}</div>
            </div>
            <div className="mt-1 flex flex-wrap gap-x-3 gap-y-0.5 text-[11px] text-[color:var(--muted)]">
              {order.customerPhone && <span>📞 {order.customerPhone}</span>}
              {order.customerAddress && <span className="truncate max-w-[200px]">📍 {order.customerAddress}</span>}
              {order.notes && <span className="text-yellow-700">📝 Ref: {order.notes}</span>}
            </div>
          </div>
          <svg aria-hidden="true" className={`w-5 h-5 shrink-0 text-[color:var(--muted)] transition-transform ${expanded ? "rotate-180" : ""}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-[var(--border)] px-4 pb-4 pt-3 space-y-4">
          <div>
            <h4 className="text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wider mb-2">Línea de tiempo</h4>
            <OrderTimeline timestamps={order.statusTimestamps} />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="rounded-lg border border-[var(--border)] p-3">
              <div className="text-xs font-medium text-[color:var(--muted)] mb-1">Origen (tienda)</div>
              <div className="text-sm font-medium">{order.store.name}</div>
              <div className="text-xs text-[color:var(--muted)]">{order.store.address || "Sin dirección"}</div>
              {storeCoords && (
                <button onClick={() => openMapsUrl(getMapsUrl(order.store.latitude, order.store.longitude, order.store.address))} className="mt-2 text-xs text-blue-600 underline">
                  Ver en mapa
                </button>
              )}
            </div>
            <div className="rounded-lg border border-[var(--border)] p-3">
              <div className="text-xs font-medium text-[color:var(--muted)] mb-1">Destino (cliente)</div>
              <div className="text-sm font-medium">{order.customerName}</div>
              <div className="text-xs text-[color:var(--muted)]">{order.customerAddress || "Sin dirección"}</div>
              <div className="text-xs text-[color:var(--muted)]">{order.customerPhone}</div>
              {customerCoords && (
                <button onClick={() => openMapsUrl(getMapsUrl(order.customerLat, order.customerLng, order.customerAddress))} className="mt-2 text-xs text-blue-600 underline">
                  Ver en mapa
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center">
            <div className="rounded-lg bg-[var(--surface)] p-2">
              <div className="text-[10px] text-[color:var(--muted)]">Subtotal</div>
              <div className="text-sm font-semibold">{formatMoney(order.subtotalCents, order.currency)}</div>
            </div>
            <div className="rounded-lg bg-[var(--surface)] p-2">
              <div className="text-[10px] text-[color:var(--muted)]">Envío</div>
              <div className="text-sm font-semibold">{formatMoney(order.deliveryCents, order.currency)}</div>
            </div>
            <div className="rounded-lg bg-[var(--surface)] p-2">
              <div className="text-[10px] text-[color:var(--muted)]">Total</div>
              <div className="text-sm font-semibold">{formatMoney(order.totalCents, order.currency)}</div>
            </div>
            <div className="rounded-lg bg-[var(--surface)] p-2">
              <div className="text-[10px] text-[color:var(--muted)]">Pago</div>
              <div className="text-sm font-semibold">
                {order.paymentMethod === "CASH"
                  ? "Efectivo"
                  : order.paymentMethod === "TRANSFERENCIA"
                  ? `Transferencia${order.paymentVerified ? " ✓" : " (sin verificar)"}`
                  : "Pago en línea"}
              </div>
            </div>
          </div>

          {order.items.length > 0 && (
            <div>
              <h4 className="text-xs font-semibold text-[color:var(--muted)] uppercase tracking-wider mb-1">Productos</h4>
              <div className="text-xs space-y-1">
                {order.items.map((item) => (
                  <div key={item.id} className="flex justify-between">
                    <span>{item.product?.name || "Producto"} × {item.weightGrams ? `${item.weightGrams}g` : item.quantity}</span>
                    <span className="font-medium">{formatMoney(item.priceCents * (item.weightGrams ? item.weightGrams * item.quantity : item.quantity), order.currency)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {order.notes && (
            <div className="rounded-lg bg-yellow-50 border border-yellow-200 p-2 text-xs">
              <span className="font-medium">Notas:</span> {order.notes}
            </div>
          )}

          {/* Action buttons */}
          {order.deliveryUser && (
            <div className="text-[11px] text-[color:var(--muted)]">
              {order.driverLocationAt
                ? `Ubicación del repartidor actualizada ${getTimeAgo(order.driverLocationAt)}`
                : "Sin ubicación reportada del repartidor"}
            </div>
          )}

          {isActive && (
            <div className="flex flex-wrap gap-2">
              {order.deliveryUser && (
                <button onClick={handlePingLocation} disabled={pinging} className="text-xs px-3 py-1.5 rounded-lg border border-blue-200 text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50">
                  {pinging ? "..." : "📡 Actualizar ubicación"}
                </button>
              )}
              <button onClick={() => setReassigning(!reassigning)} className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                {order.deliveryUser ? "🔄 Reasignar" : "👤 Asignar repartidor"}
              </button>
              <button onClick={() => handleNotify("driver")} disabled={notifying} className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors disabled:opacity-50">
                {notifying ? "..." : "🔔 Notificar repartidor"}
              </button>
              <button onClick={() => handleNotify("customer")} disabled={notifying} className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors disabled:opacity-50">
                {notifying ? "..." : "🔔 Notificar cliente"}
              </button>
              {order.status !== "COMPLETED" && order.status !== "CANCELLED" && (
                <CompleteOrderButton orderId={order.id} onComplete={onRefresh} />
              )}
              <button onClick={() => { if (confirm("¿Cancelar este pedido?")) handleCancel(); }} className="text-xs px-3 py-1.5 rounded-lg border border-red-200 text-red-700 hover:bg-red-50 transition-colors">
                ❌ Cancelar pedido
              </button>
            </div>
          )}

          {cancelled && (
            <div className="text-xs text-red-600 bg-red-50 rounded-lg p-2">
              Pedido cancelado
            </div>
          )}

          {reassigning && (
            <div className="rounded-lg border border-[var(--border)] p-3 space-y-2">
              <div className="text-xs font-medium">Seleccionar repartidor</div>
              <select aria-label="Seleccionar repartidor"
                value={selectedDriver}
                onChange={(e) => setSelectedDriver(e.target.value)}
                className="w-full rounded-lg border border-[var(--border)] px-3 py-2 text-sm"
              >
                <option value="">— Seleccionar —</option>
                {drivers.map((d) => {
                  const online = now - new Date(d.updatedAt).getTime() < 120000;
                  const contact = d.phone ? ` — ${d.phone}` : "";
                  return (
                    <option key={d.id} value={d.id}>
                      {(d.name || d.email) + contact + (online ? " (en línea)" : "")}
                    </option>
                  );
                })}
              </select>
              <div className="flex gap-2">
                <button onClick={handleReassign} disabled={!selectedDriver} className="text-xs px-3 py-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 transition-colors">
                  Confirmar
                </button>
                <button onClick={() => setReassigning(false)} className="text-xs px-3 py-1.5 rounded-lg border border-[var(--border)] hover:bg-[var(--accent-soft)] transition-colors">
                  Cancelar
                </button>
              </div>
            </div>
          )}

          {actionMsg && (
            <div className={`text-xs rounded-lg p-2 ${actionMsg.includes("Error") || actionMsg.includes("error") ? "bg-red-50 text-red-700" : "bg-green-50 text-green-700"}`}>
              {actionMsg}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

