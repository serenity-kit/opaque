import { Page, expect, test } from "@playwright/test";
import { randomUUID } from "crypto";

async function submitForm(
  page: Page,
  action: "Login" | "Register",
  name: string,
  password: string,
) {
  await page.getByPlaceholder("Username").fill(name);
  await page.getByPlaceholder("Password").fill(password);

  // the page reports the result of every action using alert()
  const dialogPromise = page.waitForEvent("dialog");
  await page.getByRole("button", { name: action }).click();
  const dialog = await dialogPromise;
  const message = dialog.message();
  await dialog.dismiss();
  return message;
}

test("full registration & login flow", async ({ page }) => {
  const userName = randomUUID();
  await page.goto("/");

  expect(await submitForm(page, "Register", userName, "hunter42")).toBe(
    `User "${userName}" registered successfully`,
  );
  expect(await submitForm(page, "Login", userName, "hunter42")).toContain(
    `User "${userName}" logged in successfully`,
  );
});

test("login with wrong password fails", async ({ page }) => {
  const userName = randomUUID();
  await page.goto("/");

  expect(await submitForm(page, "Register", userName, "hunter42")).toBe(
    `User "${userName}" registered successfully`,
  );
  expect(await submitForm(page, "Login", userName, "wrong")).toBe(
    `User "${userName}" login failed`,
  );
});
