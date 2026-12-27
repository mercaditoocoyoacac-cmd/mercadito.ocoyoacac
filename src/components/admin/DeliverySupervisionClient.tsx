"use client";

import { useEffect, useState } from "react";
import { getStatusLabel } from "@/lib/labels";
import { openMapsUrl, getMapsUrl } from "@/lib/geo";
import AdminDriverMap from "@/components/admin/AdminDriverMap";

import { ApiResponse, MAP_STATUSES, buildOrderPoints, OrderCard } from "@/components/admin/delivery/DeliveryOrderCard";
export default function DeliverySupervisionClient() {
  const [data, setData] = useState<ApiResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>("ALL");
  const [search, setSearch] = useState("");
  const [storeFilter, setStoreFilter] = useState<string>("ALL");
  const [pinging, setPinging] = useState(false);
  const [pingMsg, setPingMsg] = useState<string | null>(null);
  const [showMap, setShowMap] = useState(true);

  async function handlePingAll() {
    setPinging(true);
    setPingMsg(null);
    try {
      const res = await fetch("/api/admin/envios/ping-location", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({}),
      });
      const data = await res.json();
      if (data.ok) {
        setPingMsg(
          `Ubicación solicitada a ${data.pinged} repartidor(es)` +
            (data.skipped ? ` · ${data.skipped} ya consultados` : "") +
            (data.noToken ? ` · ${data.noToken} sin token push` : ""),
        );
        setTimeout(fetchData, 6000);
      } else {
        setPingMsg(data.error || "No se pudo solicitar");
      }
    } catch {
      setPingMsg("Error de red");
    }
    setPinging(false);
  }

  async function fetchData() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/envios");
      const json = await res.json();
      if (json.ok) setData(json);
    } catch (e) {
      console.error("Error fetching envios", e);
    }
    setLoading(false);
  }

  useEffect(() => { fetchData(); }, []);

  useEffect(() => {
    const interval = setInterval(fetchData, 15000);
    return () => clearInterval(interval);
  }, []);

  const statuses = ["ALL", "PENDING", "CONFIRMED", "READY", "OUT_FOR_DELIVERY", "COMPLETED", "CANCELLED"];
  const storeNames = data ? [...new Set(data.orders.map((o) => o.store.name))].sort() : [];

  const filtered = data
    ? data.orders.filter((o) => {
        if (statusFilter !== "ALL" && o.status !== statusFilter) return false;
        if (storeFilter !== "ALL" && o.store.name !== storeFilter) return false;
        if (search) {
          const q = search.toLowerCase();
          const match = o.customerName.toLowerCase().includes(q) || o.customerPhone.includes(q) || o.store.name.toLowerCase().includes(q) || o.id.includes(q);
          if (!match) return false;
        }
        return true;
      })
    : [];

  const counts = data ? {
    ALL: data.orders.length,
    PENDING: data.orders.filter((o) => o.status === "PENDING").length,
    CONFIRMED: data.orders.filter((o) => o.status === "CONFIRMED").length,
    READY: data.orders.filter((o) => o.status === "READY").length,
    OUT_FOR_DELIVERY: data.orders.filter((o) => o.status === "OUT_FOR_DELIVERY").length,
    COMPLETED: data.orders.filter((o) => o.status === "COMPLETED").length,
    CANCELLED: data.orders.filter((o) => o.status === "CANCELLED").length,
  } : {} as Record<string, number>;

  const activeMapPoints = data
    ? Array.from(
        new Map(
          data.orders
            .filter((o) => MAP_STATUSES.includes(o.status))
            .flatMap((o) => buildOrderPoints(o, data.drivers.find((d) => d.id === o.deliveryUser?.id)))
            .map((p) => [p.id, p]),
        ).values(),
      )
    : [];

  if (loading && !data) {
    return (
      <div className="flex items-center justify-center py-20">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-[var(--border)] border-t-blue-600" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Summary cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {statuses.map((s) => (
          <button key={s} onClick={() => setStatusFilter(s)} className={`rounded-xl border p-3 text-center transition-all ${statusFilter === s ? "border-blue-500 bg-blue-50 shadow-sm" : "border-[var(--border)] hover:bg-[var(--accent-soft)]"}`}>
            <div className="text-xl font-bold">{counts[s] || 0}</div>
            <div className="text-xs text-[color:var(--muted)] mt-0.5">{s === "ALL" ? "Todos" : getStatusLabel(s)}</div>
          </button>
        ))}
      </div>

      {/* Active drivers */}
      {data && (
        <div className="rounded-xl border border-green-200 bg-green-50/50 p-4">
          <h3 className="text-sm font-bold text-green-800 mb-3 flex items-center gap-2">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-green-500"></span>
            </span>
            Repartidores activos
            <span className="text-xs font-normal text-green-600 ml-auto">
              {data.drivers.filter((d) => Date.now() - new Date(d.updatedAt).getTime() < 120000).length} en línea
            </span>
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2">
            {data.drivers.filter((d) => Date.now() - new Date(d.updatedAt).getTime() < 120000).length === 0 && (
              <div className="text-xs text-green-600 col-span-full">No hay repartidores activos</div>
            )}
            {data.drivers
              .filter((d) => Date.now() - new Date(d.updatedAt).getTime() < 120000)
              .map((d) => (
                <div key={d.id} className="flex items-center gap-3 rounded-lg bg-[var(--card-bg)] border border-green-200 px-3 py-2">
                  <span className="relative flex h-2 w-2 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="text-sm font-medium truncate">{d.name || d.email}</div>
                    {d.latitude && d.longitude && (
                      <button
                        onClick={() => openMapsUrl(getMapsUrl(d.latitude!, d.longitude!, d.name || ""))}
                        className="text-[11px] text-blue-600 underline"
                      >
                        Ver en mapa
                      </button>
                    )}
                  </div>
                  {d.latitude && d.longitude && (
                    <span className="text-[10px] text-green-600 shrink-0">📍</span>
                  )}
                </div>
              ))}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input aria-label="Buscar cliente, tienda o ID..."
          type="text"
          placeholder="Buscar cliente, tienda o ID..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="min-w-[200px] flex-1 rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm"
        />
        <select aria-label="Todas las tiendas"
          value={storeFilter}
          onChange={(e) => setStoreFilter(e.target.value)}
          className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm"
        >
          <option value="ALL">Todas las tiendas</option>
          {storeNames.map((name) => (
            <option key={name} value={name}>{name}</option>
          ))}
        </select>
        <button onClick={fetchData} className="rounded-xl border border-[var(--border)] px-4 py-2.5 text-sm hover:bg-[var(--accent-soft)] transition-colors">
          ↻ Actualizar
        </button>
      </div>

      {/* Mapa de envíos en curso */}
      {data && showMap && activeMapPoints.length > 0 && (
        <div className="rounded-xl border border-blue-200 bg-blue-50/40 p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <h3 className="text-sm font-bold text-blue-900">🗺️ Pedidos y envíos en curso</h3>
            <span className="text-xs text-blue-700">
              {data.orders.filter((o) => MAP_STATUSES.includes(o.status)).length} en mapa
            </span>
            <button
              onClick={handlePingAll}
              disabled={pinging}
              className="ml-auto text-xs px-3 py-1.5 rounded-lg border border-blue-200 bg-[var(--card-bg)] text-blue-700 hover:bg-blue-50 transition-colors disabled:opacity-50"
            >
              {pinging ? "..." : "📡 Actualizar ubicaciones"}
            </button>
            <button
              onClick={() => setShowMap(false)}
              className="text-xs px-2 py-1.5 rounded-lg border border-blue-200 bg-[var(--card-bg)] text-blue-700 hover:bg-blue-50 transition-colors"
            >
              Ocultar
            </button>
          </div>
          <AdminDriverMap points={activeMapPoints} height="360px" />
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] text-blue-800">
            <span>🟠 Tienda</span>
            <span>🔵 Repartidor</span>
            <span>🔴 Cliente</span>
            <span className="text-blue-600">El color del repartidor indica qué tan reciente es su ubicación</span>
          </div>
          {pingMsg && <div className="text-xs rounded-lg bg-white/70 px-3 py-2 text-blue-800">{pingMsg}</div>}
        </div>
      )}

      {data && !showMap && (
        <button
          onClick={() => setShowMap(true)}
          className="w-full rounded-xl border border-blue-200 bg-blue-50/40 px-4 py-2.5 text-xs font-medium text-blue-800 hover:bg-blue-50 transition-colors"
        >
          🗺️ Mostrar mapa de envíos
        </button>
      )}

      {/* Orders list */}
      <div className="space-y-3">
        {filtered.length === 0 ? (
          <div className="rounded-xl border border-[var(--border)] p-8 text-center text-sm text-[color:var(--muted)]">
            No hay envíos que coincidan con los filtros
          </div>
        ) : (
          filtered.map((order) => (
            <OrderCard key={order.id} order={order} drivers={data?.drivers || []} onRefresh={fetchData} />
          ))
        )}
      </div>
    </div>
  );
}
