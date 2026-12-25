import { existsSync } from "node:fs";
import { expect, test } from "@playwright/test";

// YouTube descriptions link to these sections, so their ids must not change.
for (const id of ["dctl-pack", "lumix-film-lut", "resolve-youtube-export"]) {
  test(`the ${id} download has its section and its file`, async ({ page }) => {
    await page.goto(`/downloads/#${id}`);
    const link = page.locator(`#${id}`).getByRole("link", { name: /^Download/ });
    await expect(link).toBeInViewport();
    const href = await link.getAttribute("href");
    expect(href).toMatch(/^\/downloads\/.+\.zip$/);
    expect(existsSync(`dist${href}`), `${href} is in the build`).toBe(true);
  });
}
