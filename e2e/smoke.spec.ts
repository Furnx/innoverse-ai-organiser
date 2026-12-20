import { expect, test } from "@playwright/test";

test("home page loads and shows the app title", async ({ page }) => {
  await page.goto("/");

  await expect(
    page.getByRole("heading", { name: "Innoverse AI Organiser" }),
  ).toBeVisible();
  await expect(page.getByText(/non-sensitive notes only/i)).toBeVisible();
});
