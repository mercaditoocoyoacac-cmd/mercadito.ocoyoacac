export const BANNER_ENERO = {
  title: "Enero en Casa",
  maxItems: 24,
  topStores: 3,
  popularPerStore: 2,
  revalidateSeconds: 60 * 60 * 3,
  priorityProductIds: [] as string[],
};

export type BannerKind = "popular" | "discover" | "priority";

export const BANNER_BADGES: Record<BannerKind, string> = {
  popular: "Más pedido",
  discover: "Nuevo en portada",
  priority: "Destacado",
};

export type BannerProductCandidate = {
  id: string;
  name: string;
  imageUrl: string | null;
  priceCents: number;
  currency: string;
  sellByWeight: boolean;
  stock: number;
  isActive: boolean;
  isService: boolean;
  isUnavailable: boolean;
  showPrice: boolean;
  variantPricesCents: number[];
  soldUnits: number;
  store: {
    id: string;
    slug: string;
    name: string;
    category: string;
    isActive: boolean;
    isPublished: boolean;
    completedOrders: number;
  };
};

export type BannerItem = {
  id: string;
  name: string;
  imageUrl: string;
  priceCents: number;
  currency: string;
  perKg: boolean;
  hasVariants: boolean;
  storeName: string;
  href: string;
  kind: BannerKind;
  badge: string;
};

export const SERVICE_STORE_CATEGORY = "SERVICIOS";

export function isBannerEligible(p: BannerProductCandidate): boolean {
  if (!p.isActive || p.isService || p.isUnavailable || !p.showPrice) return false;
  if (p.stock === 0) return false;
  if (p.priceCents <= 0) return false;
  if (p.store.category === SERVICE_STORE_CATEGORY) return false;
  if (!p.store.isActive || !p.store.isPublished) return false;
  return typeof p.imageUrl === "string" && /^https?:\/\/\S+$/.test(p.imageUrl);
}

function rotationKey(seed: number, id: string): number {
  let hash = 2166136261;
  const text = `${seed}:${id}`;
  for (let i = 0; i < text.length; i++) {
    hash ^= text.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export type SelectBannerOptions = {
  seed: number;
  topStores?: number;
  popularPerStore?: number;
  maxItems?: number;
  priorityProductIds?: string[];
};

type Pick = { product: BannerProductCandidate; kind: BannerKind };

export function selectBannerItems(
  products: BannerProductCandidate[],
  options: SelectBannerOptions,
): BannerItem[] {
  const topStores = options.topStores ?? BANNER_ENERO.topStores;
  const popularPerStore = options.popularPerStore ?? BANNER_ENERO.popularPerStore;
  const maxItems = options.maxItems ?? BANNER_ENERO.maxItems;
  const priorityIds = options.priorityProductIds ?? BANNER_ENERO.priorityProductIds;
  const seed = options.seed;

  const eligible = products.filter(isBannerEligible);
  const byId = new Map(eligible.map((p) => [p.id, p]));
  const chosen = new Set<string>();

  const priority: Pick[] = [];
  for (const id of priorityIds) {
    const product = byId.get(id);
    if (!product || chosen.has(id)) continue;
    chosen.add(id);
    priority.push({ product, kind: "priority" });
  }

  const sellers = eligible.filter((p) => p.soldUnits > 0);
  const storeOrders = new Map<string, number>();
  for (const p of sellers) storeOrders.set(p.store.id, p.store.completedOrders);
  const rankedStoreIds = Array.from(storeOrders.entries())
    .sort((a, b) => b[1] - a[1] || rotationKey(seed, a[0]) - rotationKey(seed, b[0]))
    .map(([storeId]) => storeId)
    .slice(0, topStores);

  const popular: Pick[] = [];
  for (const storeId of rankedStoreIds) {
    const best = sellers
      .filter((p) => p.store.id === storeId && !chosen.has(p.id))
      .sort((a, b) => b.soldUnits - a.soldUnits || rotationKey(seed, a.id) - rotationKey(seed, b.id))
      .slice(0, popularPerStore);
    for (const product of best) {
      chosen.add(product.id);
      popular.push({ product, kind: "popular" });
    }
  }

  const discover: Pick[] = eligible
    .filter((p) => p.soldUnits === 0 && !chosen.has(p.id))
    .sort((a, b) => rotationKey(seed, a.id) - rotationKey(seed, b.id))
    .map((product) => ({ product, kind: "discover" as const }));

  const picks: Pick[] = [...priority];
  for (let i = 0; picks.length < maxItems && (i < popular.length || i < discover.length); i++) {
    if (i < popular.length && picks.length < maxItems) picks.push(popular[i]);
    if (i < discover.length && picks.length < maxItems) picks.push(discover[i]);
  }

  return picks.map(({ product, kind }) => toBannerItem(product, kind));
}

export function shuffleBannerItems<T>(items: readonly T[], random: () => number = Math.random): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function toBannerItem(product: BannerProductCandidate, kind: BannerKind): BannerItem {
  const lowestVariant = product.variantPricesCents.filter((c) => c > 0);
  const priceCents = lowestVariant.length > 0
    ? Math.min(product.priceCents, ...lowestVariant)
    : product.priceCents;
  return {
    id: product.id,
    name: product.name,
    imageUrl: product.imageUrl as string,
    priceCents,
    currency: product.currency,
    perKg: product.sellByWeight,
    hasVariants: lowestVariant.length > 0,
    storeName: product.store.name,
    href: `/tienda/${product.store.slug}?producto=${encodeURIComponent(product.id)}`,
    kind,
    badge: BANNER_BADGES[kind],
  };
}
