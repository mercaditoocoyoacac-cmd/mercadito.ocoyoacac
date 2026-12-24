import { describe, expect, it } from "vitest";
import { clientIpFrom } from "@/lib/client-ip";

function headersOf(values: Record<string, string>) {
  const map = new Map(Object.entries(values).map(([k, v]) => [k.toLowerCase(), v]));
  return { get: (name: string) => map.get(name.toLowerCase()) ?? null };
}

describe("clientIpFrom", () => {
  it("prefiere x-real-ip cuando existe", () => {
    expect(clientIpFrom(headersOf({ "x-real-ip": "203.0.113.7", "x-forwarded-for": "1.1.1.1, 203.0.113.7" }))).toBe(
      "203.0.113.7",
    );
  });

  it("usa el último salto de x-forwarded-for y no el que el cliente puede falsear", () => {
    expect(clientIpFrom(headersOf({ "x-forwarded-for": "9.9.9.9, 198.51.100.4" }))).toBe("198.51.100.4");
  });

  it("ignora espacios y entradas vacías", () => {
    expect(clientIpFrom(headersOf({ "x-forwarded-for": " 10.0.0.1 ,  , 198.51.100.9 , " }))).toBe("198.51.100.9");
  });

  it("devuelve unknown sin cabeceras", () => {
    expect(clientIpFrom(headersOf({}))).toBe("unknown");
  });
});
