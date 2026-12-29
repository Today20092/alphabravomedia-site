import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { pages } from "./built-site";

for (const path of pages) {
  for (const theme of ["light", "dark"] as const) {
    test(`${path} is accessible in ${theme}`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: theme, reducedMotion: "reduce" });
      await page.goto(path);
      // Without this, a page that ignores dark mode would pass the dark scan.
      const applied = await page.evaluate(() => {
        const probe = document.body.appendChild(document.createElement("i"));
        probe.style.setProperty("color", "light-dark(rgb(1, 1, 1), rgb(2, 2, 2))", "important");
        const { color } = getComputedStyle(probe);
        probe.remove();
        return color === "rgb(2, 2, 2)" ? "dark" : "light";
      });
      expect(applied, "requested theme is applied").toBe(theme);
      const { violations } = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"])
        .analyze();
      expect(
        violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`),
      ).toEqual([]);
    });
  }
  test(`${path} fits a 320 px screen`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 800 });
    await page.goto(path);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
      320,
    );
  });
}
