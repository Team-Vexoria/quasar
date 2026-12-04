import { expect, test } from "@playwright/test";

test.describe("Phase 1: Provena Tradeverse-Aligned UI & Proof Flow", () => {
  test("login as Rahul, verify Today & My Proof, pass SQL test to Verified, and inspect screenshots at 390/768/1440", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: /Your skills, with proof/i })).toBeVisible();
    await page.screenshot({ path: "test-results/tv-login-1440.png", fullPage: true });

    // Click Student card (Rahul Mehta)
    await page.getByRole("button", { name: /Enter as Rahul Mehta/i }).click();
    await page.waitForURL("**/student/today");
    await expect(page.getByText(/Infosys Technologies visits on/i)).toBeVisible();
    await page.screenshot({ path: "test-results/tv-today-1440.png", fullPage: true });

    // Mobile 390px check on Today
    await page.setViewportSize({ width: 390, height: 844 });
    const overflow390 = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(overflow390).toBe(false);
    await page.screenshot({ path: "test-results/tv-today-390.png", fullPage: true });

    // Navigate to My Proof at 768px
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto("/student/proof");
    await expect(page.getByRole("heading", { name: "My proof" })).toBeVisible();
    await page.screenshot({ path: "test-results/tv-proof-768.png", fullPage: true });

    // Take SQL 10-question test via demo 80% helper -> stamps Verified
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/student/tests/sql");
    await page.getByRole("button", { name: /Start SQL test/i }).click();
    await expect(page.getByText(/Question 1 of 10/i)).toBeVisible();
    await page.getByRole("button", { name: /Demo: fill 80% answers/i }).click();
    await page.getByRole("button", { name: /Submit test/i }).click();

    await expect(page.getByRole("heading", { name: /SQL: 80%/i })).toBeVisible();
    await expect(page.getByLabel("Skill state: Verified")).toBeVisible();
    await page.getByRole("button", { name: /Open Why drawer/i }).click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await page.screenshot({ path: "test-results/tv-sql-verified-why-1440.png", fullPage: true });

    // Check Styleguide
    await page.goto("/styleguide");
    await expect(page.getByRole("heading", { name: /Component & UI Kit/i })).toBeVisible();
  });
});
