import { describe, expect, it } from "vitest";
import { calcDeliveryFeeCents, haversineDistance, pointInPolygon } from "@/lib/geo";

describe("distancia y tarifa de envío", () => {
  it("la distancia a sí mismo es cero", () => {
    expect(haversineDistance(19.28, -99.38, 19.28, -99.38)).toBe(0);
  });

  it("calcula una distancia razonable entre dos puntos", () => {
    const km = haversineDistance(19.4326, -99.1332, 19.2826, -99.3794);
    expect(km).toBeGreaterThan(30);
    expect(km).toBeLessThan(40);
  });

  it("cobra tarifa base hasta el tramo base", () => {
    expect(calcDeliveryFeeCents(0)).toBe(2500);
    expect(calcDeliveryFeeCents(2)).toBe(2500);
  });

  it("suma un tramo extra por cada segmento completo o parcial", () => {
    expect(calcDeliveryFeeCents(3)).toBe(3500);
    expect(calcDeliveryFeeCents(4)).toBe(3500);
    expect(calcDeliveryFeeCents(4.5)).toBe(4500);
  });

  it("acepta una configuración personalizada", () => {
    expect(calcDeliveryFeeCents(5, { baseFeeCents: 1000, extraFeePerSegmentCents: 500, baseDistanceKm: 1, segmentKm: 1 })).toBe(
      3000,
    );
  });
});

describe("pointInPolygon", () => {
  const square = [
    { lat: 0, lng: 0 },
    { lat: 0, lng: 10 },
    { lat: 10, lng: 10 },
    { lat: 10, lng: 0 },
  ];

  it("detecta un punto dentro del polígono", () => {
    expect(pointInPolygon(5, 5, square)).toBe(true);
  });

  it("rechaza un punto fuera del polígono", () => {
    expect(pointInPolygon(15, 5, square)).toBe(false);
    expect(pointInPolygon(5, -1, square)).toBe(false);
  });
});
