import { describe, expect, it } from "vitest";
import {
  isBannerEligible,
  selectBannerItems,
  shuffleBannerItems,
  type BannerProductCandidate,
} from "@/lib/banner-enero";

function product(
  id: string,
  overrides: Partial<Omit<BannerProductCandidate, "store">> & {
    store?: Partial<BannerProductCandidate["store"]>;
  } = {},
): BannerProductCandidate {
  const { store: storeOverrides, ...rest } = overrides;
  return {
    id,
    name: `Producto ${id}`,
    imageUrl: `https://res.cloudinary.com/demo/image/upload/${id}.jpg`,
    priceCents: 5000,
    currency: "MXN",
    sellByWeight: false,
    stock: -1,
    isActive: true,
    isService: false,
    isUnavailable: false,
    showPrice: true,
    variantPricesCents: [],
    soldUnits: 0,
    ...rest,
    store: {
      id: `store-${id}`,
      slug: `tienda-${id}`,
      name: `Tienda ${id}`,
      category: "CANASTA_BASICA",
      isActive: true,
      isPublished: true,
      completedOrders: 0,
      ...storeOverrides,
    },
  };
}

describe("elegibilidad del banner", () => {
  it("acepta un producto físico activo con imagen y tienda publicada", () => {
    expect(isBannerEligible(product("a"))).toBe(true);
  });

  it("excluye servicios marcados en el producto", () => {
    expect(isBannerEligible(product("a", { isService: true }))).toBe(false);
  });

  it("excluye productos de tiendas con categoría SERVICIOS", () => {
    expect(isBannerEligible(product("a", { store: { category: "SERVICIOS" } }))).toBe(false);
  });

  it("excluye productos sin imagen válida", () => {
    expect(isBannerEligible(product("a", { imageUrl: null }))).toBe(false);
    expect(isBannerEligible(product("a", { imageUrl: "" }))).toBe(false);
    expect(isBannerEligible(product("a", { imageUrl: "ftp://x/y.jpg" }))).toBe(false);
  });

  it("excluye productos inactivos, agotados, no disponibles o con precio oculto", () => {
    expect(isBannerEligible(product("a", { isActive: false }))).toBe(false);
    expect(isBannerEligible(product("a", { isUnavailable: true }))).toBe(false);
    expect(isBannerEligible(product("a", { stock: 0 }))).toBe(false);
    expect(isBannerEligible(product("a", { showPrice: false }))).toBe(false);
  });

  it("excluye tiendas inactivas o no publicadas", () => {
    expect(isBannerEligible(product("a", { store: { isActive: false } }))).toBe(false);
    expect(isBannerEligible(product("a", { store: { isPublished: false } }))).toBe(false);
  });
});

describe("selección automática", () => {
  it("nunca incluye servicios aunque tengan más ventas", () => {
    const products = [
      product("servicio", { isService: true, soldUnits: 500, store: { completedOrders: 90 } }),
      product("svc-store", { soldUnits: 400, store: { category: "SERVICIOS", completedOrders: 80 } }),
      product("fisico", { soldUnits: 3, store: { completedOrders: 4 } }),
    ];
    const items = selectBannerItems(products, { seed: 1 });
    expect(items.map((i) => i.id)).toEqual(["fisico"]);
  });

  it("toma las tiendas con más pedidos completados como 'Más pedido'", () => {
    const products = [
      product("t1", { soldUnits: 9, store: { completedOrders: 30 } }),
      product("t2", { soldUnits: 5, store: { completedOrders: 20 } }),
      product("t3", { soldUnits: 2, store: { completedOrders: 10 } }),
      product("t4", { soldUnits: 7, store: { completedOrders: 5 } }),
    ];
    const popular = selectBannerItems(products, { seed: 1, topStores: 3 }).filter(
      (i) => i.kind === "popular",
    );
    expect(popular.map((i) => i.id)).toEqual(["t1", "t2", "t3"]);
    expect(popular.every((i) => i.badge === "Más pedido")).toBe(true);
  });

  it("alterna más vendidos y nunca vendidos", () => {
    const products = [
      product("v1", { soldUnits: 9, store: { completedOrders: 30 } }),
      product("v2", { soldUnits: 4, store: { completedOrders: 20 } }),
      product("n1"),
      product("n2"),
    ];
    const items = selectBannerItems(products, { seed: 7, topStores: 2 });
    expect(items.map((i) => i.kind)).toEqual(["popular", "discover", "popular", "discover"]);
  });

  it("permite varios productos de una misma tienda", () => {
    const products = [
      product("a1", { store: { id: "s1", slug: "s1", name: "S1" } }),
      product("a2", { store: { id: "s1", slug: "s1", name: "S1" } }),
      product("a3", { store: { id: "s1", slug: "s1", name: "S1" } }),
      product("b1", { soldUnits: 3, store: { id: "s2", slug: "s2", name: "S2", completedOrders: 3 } }),
      product("b2", { soldUnits: 1, store: { id: "s2", slug: "s2", name: "S2", completedOrders: 3 } }),
    ];
    const items = selectBannerItems(products, { seed: 3 });
    expect(items).toHaveLength(5);
    expect(items.filter((i) => i.href.startsWith("/tienda/s1?producto="))).toHaveLength(3);
  });

  it("el enlace abre la tienda con el producto seleccionado", () => {
    const [item] = selectBannerItems([product("abc", { soldUnits: 2, store: { slug: "mi-tienda", completedOrders: 2 } })], { seed: 1 });
    expect(item.href).toBe("/tienda/mi-tienda?producto=abc");
  });

  it("nunca repite el mismo producto dentro del conjunto", () => {
    const products = Array.from({ length: 6 }, (_, i) =>
      product(`p${i}`, { soldUnits: i % 2, store: { id: "s1", slug: "s1", name: "S1", completedOrders: 5 } }),
    );
    const ids = selectBannerItems(products, { seed: 9 }).map((i) => i.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("incluye más vendidos y nuevos aunque sean pocas tiendas", () => {
    const products = [
      product("v1", { soldUnits: 9, store: { id: "s1", slug: "s1", name: "S1", completedOrders: 10 } }),
      product("n1", { store: { id: "s1", slug: "s1", name: "S1", completedOrders: 10 } }),
      product("n2", { store: { id: "s2", slug: "s2", name: "S2" } }),
    ];
    const ids = selectBannerItems(products, { seed: 2 }).map((i) => i.id);
    expect(ids.sort()).toEqual(["n1", "n2", "v1"]);
  });

  it("baraja sin perder ni duplicar elementos", () => {
    const items = Array.from({ length: 8 }, (_, i) => i);
    const shuffled = shuffleBannerItems(items, () => 0.37);
    expect([...shuffled].sort((a, b) => a - b)).toEqual(items);
    expect(shuffled).not.toEqual(items);
  });

  it("respeta el límite máximo de elementos", () => {
    const products = Array.from({ length: 20 }, (_, i) => product(`p${i}`));
    expect(selectBannerItems(products, { seed: 1, maxItems: 4 })).toHaveLength(4);
  });

  it("pone primero los productos prioritarios configurados", () => {
    const products = [
      product("v1", { soldUnits: 9, store: { completedOrders: 30 } }),
      product("manual"),
    ];
    const items = selectBannerItems(products, { seed: 1, priorityProductIds: ["manual"] });
    expect(items[0]).toMatchObject({ id: "manual", kind: "priority", badge: "Destacado" });
  });

  it("usa precio mínimo cuando hay variantes y marca 'Desde'", () => {
    const products = [product("v", { priceCents: 9000, variantPricesCents: [4500, 0] })];
    const [item] = selectBannerItems(products, { seed: 1 });
    expect(item.priceCents).toBe(4500);
    expect(item.hasVariants).toBe(true);
  });

  it("es determinista dentro de la misma ventana de rotación", () => {
    const products = Array.from({ length: 10 }, (_, i) => product(`p${i}`, { store: { id: `s${i}`, slug: `s${i}`, name: `S${i}` } }));
    const first = selectBannerItems(products, { seed: 42 }).map((i) => i.id);
    const second = selectBannerItems(products, { seed: 42 }).map((i) => i.id);
    expect(first).toEqual(second);
  });
});
