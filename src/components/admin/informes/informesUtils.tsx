

export type ReportType = 'resumen' | 'ventas' | 'productos' | 'pedidos' | 'clientes' | 'costos';
export type MetricKind = 'text' | 'money' | 'count' | 'percent';
export type ExportFormat = 'xlsx' | 'csv' | 'pdf' | 'doc';

export interface Kpi {
  key: string;
  label: string;
  hint: string;
  value: number;
  kind: MetricKind;
}

export interface OrderRow {
  id: string;
  code: string;
  createdAt: string;
  storeName: string;
  status: string;
  statusLabel: string;
  fulfillmentLabel: string;
  customerName: string;
  customerPhone: string;
  paymentMethod: string;
  paymentVerified: boolean;
  itemCount: number;
  itemsLabel: string;
  totalCents: number;
  deliveryCents: number;
  couponDiscountCents: number;
  commissionCents: number;
  vendorPayoutCents: number;
  subtotalCents: number;
}

export interface TopProductRow {
  name: string;
  storeName: string;
  quantity: number;
  revenueCents: number;
}

export interface CustomerRow {
  customerName: string;
  orders: number;
  totalCents: number;
  averageCents: number;
  lastOrderAt: string;
}

export interface DailyRow {
  date: string;
  orders: number;
  completed: number;
  cancelled: number;
  salesCents: number;
  deliveryCents: number;
  membershipCents: number;
}

export interface StoreRow {
  storeId: string;
  storeName: string;
  orders: number;
  completed: number;
  cancelled: number;
  salesCents: number;
  deliveryCents: number;
  vendorPayoutCents: number;
  membershipCents: number;
  marginCents: number;
}

export interface Summary {
  orders: OrderRow[];
  topProducts?: TopProductRow[];
  topCustomers?: CustomerRow[];
  kpis: Kpi[];
  daily: DailyRow[];
  byStore: StoreRow[];
  period: string;
  generatedAt: string;
  totals: {
    orders: number;
    totalCents: number;
    shippingCents: number;
    commissionCents: number;
    vendorPayoutCents: number;
    deliveryCents: number;
    subtotalCents: number;
  };
}

export const REPORTS: { key: ReportType; label: string; desc: string }[] = [
  { key: 'resumen', label: 'Resumen', desc: 'KPIs, serie diaria y tiendas' },
  { key: 'ventas', label: 'Ventas', desc: 'Pedidos con montos y comisiones' },
  { key: 'pedidos', label: 'Pedidos', desc: 'Detalle operativo de pedidos' },
  { key: 'productos', label: 'Productos', desc: 'Productos más vendidos' },
  { key: 'clientes', label: 'Clientes', desc: 'Mejores compradores' },
  { key: 'costos', label: 'Costos y envíos', desc: 'Envío, cupones y pagos' },
];

export const STATUSES: { value: string; label: string }[] = [
  { value: 'PENDING', label: 'Pendiente' },
  { value: 'CONFIRMED', label: 'Confirmado' },
  { value: 'READY', label: 'Listo' },
  { value: 'OUT_FOR_DELIVERY', label: 'En camino' },
  { value: 'COMPLETED', label: 'Completado' },
  { value: 'CANCELLED', label: 'Cancelado' },
];

export const PRESETS: { key: string; label: string }[] = [
  { key: 'hoy', label: 'Hoy' },
  { key: '7d', label: '7 días' },
  { key: '30d', label: '30 días' },
  { key: 'mes', label: 'Este mes' },
  { key: 'mes-anterior', label: 'Mes anterior' },
  { key: 'anio', label: 'Este año' },
];

export const EXPORTS: { format: ExportFormat; label: string }[] = [
  { format: 'xlsx', label: 'Excel' },
  { format: 'csv', label: 'CSV' },
  { format: 'pdf', label: 'PDF' },
  { format: 'doc', label: 'Word' },
];

export function todayMexico() {
  return new Intl.DateTimeFormat('en-CA', {
    timeZone: 'America/Mexico_City',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(new Date());
}

export function addDays(day: string, amount: number) {
  const [year, month, date] = day.split('-').map(Number);
  return new Date(Date.UTC(year, month - 1, date + amount)).toISOString().slice(0, 10);
}

export function daysInMonth(year: number, month: number) {
  return new Date(Date.UTC(year, month, 0)).getUTCDate();
}

export function presetRange(preset: string) {
  const today = todayMexico();
  const year = Number(today.slice(0, 4));
  const month = Number(today.slice(5, 7));

  if (preset === 'hoy') return { from: today, to: today };
  if (preset === '7d') return { from: addDays(today, -6), to: today };
  if (preset === '30d') return { from: addDays(today, -29), to: today };
  if (preset === 'mes') return { from: `${today.slice(0, 7)}-01`, to: today };
  if (preset === 'anio') return { from: `${year}-01-01`, to: today };

  const previousMonth = month === 1 ? 12 : month - 1;
  const previousYear = month === 1 ? year - 1 : year;
  const prefix = `${previousYear}-${String(previousMonth).padStart(2, '0')}`;
  return { from: `${prefix}-01`, to: `${prefix}-${daysInMonth(previousYear, previousMonth)}` };
}

export function money(cents: number) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format((cents || 0) / 100);
}

export function number(value: number) {
  return new Intl.NumberFormat('es-MX').format(value || 0);
}

export function metric(value: number, kind: MetricKind) {
  if (kind === 'money') return money(value);
  if (kind === 'count') return number(value);
  if (kind === 'percent') return `${(value || 0).toFixed(1)}%`;
  return String(value);
}

export function shortDate(value: string) {
  const [year, month, day] = value.split('-');
  return `${day}/${month}/${year}`;
}

export function dateTime(value: string) {
  return new Intl.DateTimeFormat('es-MX', {
    timeZone: 'America/Mexico_City',
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(value));
}

export function statusTone(status: string) {
  if (status === 'COMPLETED') return 'bg-[var(--success-soft)] text-[var(--success)]';
  if (status === 'CANCELLED') return 'bg-[var(--danger-soft)] text-[var(--danger)]';
  if (status === 'OUT_FOR_DELIVERY') return 'bg-[var(--info-soft)] text-[var(--info)]';
  return 'bg-[var(--warning-soft)] text-[var(--warning)]';
}

export async function copyText(text: string) {
  try {
    if (navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(text);
      return true;
    }
  } catch {
    void 0;
  }

  try {
    const area = document.createElement('textarea');
    area.value = text;
    area.setAttribute('readonly', '');
    area.style.position = 'fixed';
    area.style.top = '0';
    area.style.opacity = '0';
    document.body.appendChild(area);
    area.select();
    const ok = document.execCommand('copy');
    area.remove();
    return ok;
  } catch {
    return false;
  }
}

