import { describe, expect, it } from "vitest";
import { syncProductVariants, type VariantDb } from "@/server/productVariants";

function fakeDb(existingIds: string[]) {
  const calls: { op: string; args: unknown }[] = [];
  const db: VariantDb = {
    productVariant: {
      async findMany() {
        return existingIds.map((id) => ({ id }));
      },
      async deleteMany(args) {
        calls.push({ op: "deleteMany", args });
        return {};
      },
      async update(args) {
        calls.push({ op: "update", args });
        return {};
      },
      async create(args) {
        calls.push({ op: "create", args });
        return {};
      },
    },
  };
  return { db, calls };
}

describe("guardado de variantes", () => {
  it("borra las variantes que ya no vienen en la lista", async () => {
    const { db, calls } = fakeDb(["v1", "v2"]);
    await syncProductVariants(db, "p1", [{ id: "v1", name: "Clásica", priceCents: 1000, sortOrder: 0 }]);
    expect(calls).toContainEqual({ op: "deleteMany", args: { where: { id: { in: ["v2"] } } } });
  });

  it("actualiza las variantes existentes con sus nuevos datos", async () => {
    const { db, calls } = fakeDb(["v1"]);
    await syncProductVariants(db, "p1", [{ id: "v1", name: "Grande", priceCents: 1500, sortOrder: 2 }]);
    expect(calls).toEqual([
      { op: "update", args: { where: { id: "v1" }, data: { name: "Grande", priceCents: 1500, sortOrder: 2 } } },
    ]);
  });

  it("crea variantes nuevas sin id", async () => {
    const { db, calls } = fakeDb([]);
    await syncProductVariants(db, "p1", [{ name: "Mediana", priceCents: 800, sortOrder: 1 }]);
    expect(calls).toEqual([
      { op: "create", args: { data: { productId: "p1", name: "Mediana", priceCents: 800, sortOrder: 1 } } },
    ]);
  });

  it("crea como nueva una variante con id que no pertenece al producto", async () => {
    const { db, calls } = fakeDb(["v1"]);
    await syncProductVariants(db, "p1", [{ id: "ajeno", name: "X", priceCents: 500, sortOrder: 0 }]);
    expect(calls.map((c) => c.op)).toEqual(["deleteMany", "create"]);
    expect(calls[1].args).toEqual({ data: { productId: "p1", name: "X", priceCents: 500, sortOrder: 0 } });
  });

  it("una lista vacía borra todas las variantes", async () => {
    const { db, calls } = fakeDb(["v1", "v2"]);
    await syncProductVariants(db, "p1", []);
    expect(calls).toEqual([{ op: "deleteMany", args: { where: { id: { in: ["v1", "v2"] } } } }]);
  });

  it("no toca nada si el producto no tenía variantes y no llegan", async () => {
    const { db, calls } = fakeDb([]);
    await syncProductVariants(db, "p1", []);
    expect(calls).toEqual([]);
  });
});
