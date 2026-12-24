import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, who: string) {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(`${who}@example.test`);
  await page.getByLabel("Password").fill("test-only-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/workspace$/);
}
const nav = (page: Page, name: string) => page.getByRole("navigation", { name: "Workspace" }).getByRole("link", { name, exact: true });

test("a founder takes a client from first record to finished task", async ({ page }) => {
  const name = `DEMO DATA Client ${Date.now()}`;
  await signIn(page, "ceo");
  await nav(page, "Clients").click();
  await page.getByText("Add a client").click();
  await page.getByLabel("Name").fill(name);
  await page.getByLabel("Website").fill("not a link");
  await page.getByRole("button", { name: "Add client" }).click();
  await expect(page.getByText("Start with https://")).toBeVisible();
  await expect(page.getByLabel("Name")).toHaveValue(name);
  await page.getByLabel("Website").fill("https://example.test");
  await page.getByRole("button", { name: "Add client" }).click();
  await expect(page.locator("h1")).toHaveText(name);

  await page.getByRole("link", { name: "Start a project for this client" }).click();
  await expect(page).toHaveURL(/projects\?client=/);
  await page.getByLabel("Name").fill(`${name} project`);
  await expect(page.getByLabel("Client", { exact: true }).locator("option:checked")).toHaveText(name);
  await page.getByLabel("Starts").fill("2030-02-01");
  await page.getByLabel("Due").fill("2030-01-01");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.getByText("This can’t be before the start date.")).toBeVisible();
  await page.getByLabel("Due").fill("2030-03-01");
  await page.getByRole("button", { name: "Add project" }).click();
  await expect(page.locator("h1")).toHaveText(`${name} project`);
  await expect(page.getByText("Due 1 March 2030")).toBeVisible();

  // The analyst can't be given work on a project they can't open.
  await page.getByText("Add a task").click();
  await expect(page.getByLabel("Who").locator("option", { hasText: "Demo Analyst" })).toHaveCount(0);
  await page.getByText("Add someone").click();
  await page.getByLabel("Person").selectOption({ label: "Demo Analyst" });
  await page.getByRole("button", { name: "Add to project" }).click();
  await page.getByLabel("Task", { exact: true }).fill(`${name} task`);
  await page.getByLabel("Who").selectOption({ label: "Demo Analyst" });
  await page.getByRole("button", { name: "Add task" }).click();
  await expect(page.getByRole("cell", { name: `${name} task` }).first()).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login$/);

  // The analyst sees that task, can finish it, and can do nothing else here.
  await signIn(page, "analyst");
  await expect(nav(page, "Finance")).toHaveCount(0);
  await expect(nav(page, "Clients")).toHaveCount(0);
  await nav(page, "Tasks").click();
  await page.getByLabel(`Status for ${name} task`, { exact: true }).selectOption("done");
  await page.getByRole("button", { name: `Save status for ${name} task` }).click();
  await expect(page.getByText(`${name} task`)).toHaveCount(0);
  await nav(page, "Projects").click();
  await page.getByRole("link", { name: `${name} project` }).click();
  await expect(page.locator("h1")).toHaveText(`${name} project`);
  await expect(page.getByText("Edit details")).toHaveCount(0);
  await expect(page.getByText("Add a task")).toHaveCount(0);
});

test("money is recorded exactly, and only finance writers can add it", async ({ page }) => {
  const category = `DEMO DATA fee ${Date.now()}`;
  await signIn(page, "ceo");
  await nav(page, "Finance").click();
  await page.getByText("Add a record").click();
  await page.getByLabel("Amount in rupees").fill("twelve");
  await page.getByLabel("Date").fill("2026-01-05");
  await page.getByLabel("Category").fill(category);
  await page.getByRole("button", { name: "Add record" }).click();
  await expect(page.getByText("Enter an amount like 12500 or 12500.50.")).toBeVisible();
  await page.getByLabel("Amount in rupees").fill("1,25,000.10");
  await page.getByRole("button", { name: "Add record" }).click();
  const row = page.getByRole("row").filter({ hasText: category });
  await expect(row).toContainText("₹1,25,000.10");
  await expect(row).toContainText("5 January 2026");
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login$/);
  await signIn(page, "coo");
  await nav(page, "Finance").click();
  await expect(page.getByRole("row").filter({ hasText: category })).toBeVisible();
  await expect(page.getByText("Add a record")).toHaveCount(0);
});

test("clients and unassigned staff are kept out by address too", async ({ page }) => {
  for (const [who, closed] of [["client", ["enquiries", "clients", "tasks", "team", "finance", "partnerships", "publishing"]], ["analyst", ["enquiries", "clients", "finance", "partnerships", "publishing"]]] as const) {
    await signIn(page, who);
    for (const part of closed) {
      await page.goto(`/workspace/${part}`);
      await expect(page).toHaveURL(/\/workspace$/);
    }
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(page).toHaveURL(/login$/);
  }
  await signIn(page, "client");
  await nav(page, "Projects").click();
  await page.getByRole("link", { name: "Project for DEMO DATA Organisation A" }).click();
  await expect(page.getByRole("heading", { name: "Milestones" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Tasks" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Save" })).toHaveCount(0);
  expect((await page.goto("/workspace/projects/not-an-id"))?.status()).toBe(404);
});

test("an administrator gives and removes roles; a founder can't", async ({ page }) => {
  page.on("dialog", (d) => d.accept());
  await signIn(page, "ceo");
  await nav(page, "Team").click();
  await expect(page.getByRole("heading", { name: "Demo Newcomer" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Give Demo Newcomer this role" })).toHaveCount(0);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/login$/);
  await signIn(page, "admin");
  await nav(page, "Team").click();
  await page.getByLabel("New role for Demo Newcomer").selectOption({ label: "Analyst" });
  await page.getByRole("button", { name: "Give Demo Newcomer this role" }).click();
  await page.getByRole("button", { name: "Remove Analyst from Demo Newcomer" }).click();
  await expect(page.getByRole("button", { name: "Remove Analyst from Demo Newcomer" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: /Remove Super Administrator from Demo Administrator/ })).toHaveCount(0);
});
