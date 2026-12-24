import { expect, test } from "@playwright/test";

test.describe("páginas públicas", () => {
  test("la tienda carga", async ({ page }) => {
    const response = await page.goto("/");
    expect(response?.status()).toBe(200);
    await expect(page).toHaveTitle(/Mercadito/i);
  });

  test("el login muestra correo y contraseña", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Iniciar sesión" })).toBeVisible();
    await expect(page.locator('input[type="email"]')).toBeVisible();
    await expect(page.locator('input[type="password"]').first()).toBeVisible();
  });

  test("el restablecimiento no acepta contraseñas de menos de 8 caracteres", async ({ page }) => {
    await page.goto("/reset-password/token-de-prueba");
    const inputs = page.locator('input[type="password"]');
    await inputs.nth(0).fill("abc123");
    await inputs.nth(1).fill("abc123");
    const valid = await inputs.nth(0).evaluate((el: HTMLInputElement) => el.checkValidity());
    expect(valid).toBe(false);
  });
});

test.describe("rutas protegidas sin sesión", () => {
  test("el panel de admin no se muestra sin sesión", async ({ page }) => {
    await page.goto("/admin");
    await expect(page).not.toHaveURL(/\/admin$/);
  });

  test("crear pedido exige sesión", async ({ request }) => {
    const response = await request.post("/api/checkout", { data: {} });
    expect([400, 401, 403]).toContain(response.status());
  });
});

test.describe("API pública", () => {
  test("categorías responde JSON", async ({ request }) => {
    const response = await request.get("/api/categories");
    expect(response.status()).toBe(200);
    expect(response.headers()["content-type"]).toContain("application/json");
  });
});
