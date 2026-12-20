import { expect, test } from "@playwright/test";

test("login page shows sign-in, sign-up and non-sensitive warning", async ({
  page,
}) => {
  await page.goto("/login");

  await expect(page.getByRole("heading", { name: "Innoverse AI Organiser" })).toBeVisible();
  await expect(page.getByLabel("Username")).toBeVisible();
  await expect(page.getByLabel("Passcode")).toBeVisible();
  await expect(page.getByText(/non-sensitive notes only/i)).toBeVisible();

  await page.getByRole("tab", { name: "Create account" }).click();
  await expect(page.getByLabel("Confirm passcode")).toBeVisible();
  await expect(page.getByText(/no passcode recovery/i)).toBeVisible();
  await expect(page.getByRole("tab", { name: "Sign in" })).toHaveAttribute(
    "aria-selected",
    "false",
  );
});

test("signed-out app route redirects to login", async ({ page }) => {
  await page.goto("/app");

  await expect(page).toHaveURL(/\/login$/);
  await expect(page.getByRole("tab", { name: "Sign in" })).toBeVisible();
});

test("demo button reaches the demo notice", async ({ page }) => {
  await page.goto("/login");

  await page.getByRole("link", { name: /try the demo/i }).click();

  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.getByText(/demo mode saves notes only/i)).toBeVisible();
});
