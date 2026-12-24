import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

const pages = ["/", "/about", "/people-intelligence", "/human-research", "/brand-intelligence", "/insights", "/insights/demo-paper-research", "/work", "/contact", "/privacy", "/login"];

const workspace = ["", "/enquiries", "/clients", "/projects", "/tasks?show=all", "/team", "/finance", "/partnerships", "/publishing"].map((p) => `/workspace${p}`);

for (const path of [...pages, ...workspace]) {
  test(`${path} fits, has no errors and passes axe`, async ({ page }) => {
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
    // Motion off: scroll-linked fades would otherwise be measured mid-way.
    await page.emulateMedia({ reducedMotion: "reduce" });
    if (path.startsWith("/workspace")) {
      await page.goto("/login");
      await page.getByLabel("Email address").fill("admin@example.test");
      await page.getByLabel("Password").fill("test-only-password");
      await page.getByRole("button", { name: "Sign in" }).click();
      await expect(page).toHaveURL(/workspace$/);
    }
    await page.goto(path);
    // Open every panel so the forms inside are checked too.
    if (path.startsWith("/workspace")) await page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    await expect(page.locator("h1")).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth)).toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"]).analyze();
    expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target).join(" | ")}`)).toEqual([]);
    expect(errors).toEqual([]);
  });
}
