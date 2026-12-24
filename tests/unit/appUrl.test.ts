import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { absoluteUrl, appUrl, CANONICAL_ORIGIN } from "@/lib/appUrl";

describe("dominio canónico", () => {
  beforeEach(() => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "");
    vi.stubEnv("NEXTAUTH_URL", "");
  });

  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("colapsa hosts redundantes al dominio canónico", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://www.mercaditoocoyoacac.com");
    expect(appUrl()).toBe(CANONICAL_ORIGIN);
  });

  it("colapsa el dominio vercel.app legado al canónico", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://mercadito-ocoyoacac.vercel.app");
    expect(appUrl()).toBe(CANONICAL_ORIGIN);
  });

  it("construye URLs absolutas sobre el origen", () => {
    vi.stubEnv("NEXT_PUBLIC_APP_URL", "https://mercadito-ocoyoacac.com");
    expect(absoluteUrl("/login")).toBe("https://mercadito-ocoyoacac.com/login");
  });
});
