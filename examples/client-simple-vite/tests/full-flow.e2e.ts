import { expect, test } from "@playwright/test";
import { randomUUID } from "node:crypto";

test("full registration & login flow", async ({ page }) => {
  const name = randomUUID();
  await page.goto("http://localhost:5173/");
  await page.getByPlaceholder("Username").fill(name);
  await page.getByPlaceholder("Password").fill("hunter42");

  async function submit(action: string) {
    const pending = page.waitForEvent("dialog");
    const click = page.getByRole("button", { name: action }).click();
    const dialog = await pending;
    await dialog.dismiss();
    await click;
    return dialog.message();
  }

  expect(await submit("Register")).toBe(
    `User "${name}" registered successfully`,
  );
  for (let i = 0; i < 2; i++) {
    expect(await submit("Login")).toContain(
      `User "${name}" logged in successfully`,
    );
  }
});
