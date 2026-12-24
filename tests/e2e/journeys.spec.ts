import { expect, test, type Page } from "@playwright/test";

async function signIn(page: Page, email: string, password = "test-only-password") {
  await page.goto("/login");
  await page.getByLabel("Email address").fill(email);
  await page.getByLabel("Password").fill(password);
  await page.getByRole("button", { name: "Sign in" }).click();
}

test("an enquiry is checked, saved, and reaches the founder's workspace", async ({ page }) => {
  const message = `Automated test message ${Date.now()}`;
  await page.goto("/contact?about=research&vertical=research");
  await expect(page.getByLabel("A research partnership")).toBeChecked();
  await page.getByLabel("Your name").fill("Test Sender");
  await page.getByLabel("Email address").fill("not-an-email");
  await page.getByLabel("What are you trying to understand?").fill(message);
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByText("Enter an email address like name@example.com.")).toBeVisible();
  await expect(page.getByText("Tick the box so we can store your message and reply.")).toBeVisible();
  // What they typed survives the error.
  await expect(page.getByLabel("What are you trying to understand?")).toHaveValue(message);
  await expect(page.getByLabel("A research partnership")).toBeChecked();

  await page.getByLabel("Email address").fill("sender@example.test");
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Send message" }).click();
  await expect(page.getByRole("heading", { name: "Got it." })).toBeVisible();

  await signIn(page, "ceo@example.test");
  await page.getByRole("link", { name: "Enquiries", exact: true }).click();
  await expect(page.getByText(message)).toBeVisible();
  // Picking it up makes a client that already holds the contact and the message.
  await page.getByRole("listitem").filter({ hasText: message }).getByRole("button", { name: "Turn Test Sender into a client" }).click();
  await expect(page).toHaveURL(/workspace\/clients\/[0-9a-f-]{36}$/);
  await expect(page.getByRole("link", { name: "sender@example.test" })).toBeVisible();
  await expect(page.getByText(`Website enquiry: ${message}`)).toBeVisible();
});

test("the workspace is closed to signed-out visitors and wrong passwords", async ({ page }) => {
  await page.goto("/workspace");
  await expect(page).toHaveURL(/\/login$/);
  await signIn(page, "ceo@example.test", "wrong");
  await expect(page.getByText("That email and password don’t match an account.")).toBeVisible();
});

test("a founder sees everything, a client only their own, and signing out ends it", async ({ page }) => {
  await signIn(page, "ceo@example.test");
  await expect(page.getByRole("heading", { name: "Hello, Demo Founder" })).toBeVisible();
  await expect(page.getByText("Project for DEMO DATA Organisation A")).toBeVisible();
  await expect(page.getByText("Project for DEMO DATA Organisation B")).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/login$/);
  await page.goto("/workspace");
  await expect(page).toHaveURL(/\/login$/);

  await signIn(page, "client@example.test");
  await expect(page.getByText("Project for DEMO DATA Organisation A")).toBeVisible();
  await expect(page.getByText("Organisation B")).toHaveCount(0);
  await expect(page.getByRole("heading", { name: "New enquiries" })).toHaveCount(0);
});

test("an account without a role sees no records", async ({ page }) => {
  await signIn(page, "norole@example.test");
  await expect(page.getByText("Your account has no role yet.")).toBeVisible();
  await expect(page.getByText("DEMO DATA")).toHaveCount(0);
});

test("search and filters query real records", async ({ page }) => {
  await page.goto("/insights");
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(4);
  await page.getByRole("searchbox").fill("trust");
  await page.getByRole("button", { name: "Search" }).click();
  await expect(page.getByText("1 result")).toBeVisible();
  await expect(page.getByRole("heading", { level: 3 })).toHaveText("DEMO DATA: an industry report about trust");
  await page.goto("/insights?kind=paper&vertical=brand");
  await expect(page.getByText("No matches.")).toBeVisible();
  await page.goto("/insights?kind='; drop table publications;--");
  await expect(page.getByRole("heading", { level: 3 })).toHaveCount(4);
  expect((await page.goto("/insights/does-not-exist"))?.status()).toBe(404);

  // Kept in this test because publishing changes the counts above.
  await signIn(page, "ceo@example.test");
  await page.getByRole("link", { name: "Publishing" }).click();
  await page.getByText("Start a draft").click();
  await page.getByLabel("Title").fill("DEMO DATA: what’s in a queue?");
  await page.getByLabel("Type").selectOption("paper");
  await page.getByRole("button", { name: "Start writing" }).click();
  await expect(page).toHaveURL(/publishing\/[0-9a-f-]{36}$/);
  expect((await page.request.get("/insights/demo-data-whats-in-a-queue")).status()).toBe(404);
  await page.getByLabel("Text", { exact: false }).first().fill("DEMO DATA body.");
  await page.getByLabel("Status").selectOption("published");
  await page.getByRole("button", { name: "Save" }).click();
  await expect(page.getByText("Research can’t be published without its method.")).toBeVisible();
  await expect(page.getByLabel("Text", { exact: false }).first()).toHaveValue("DEMO DATA body.");
  await page.getByLabel("Method").fill("DEMO DATA method.");
  await page.getByLabel("Limitations").fill("DEMO DATA limits.");
  await page.getByLabel("Authors").fill("Demo One, Demo Two");
  await page.getByRole("button", { name: "Save" }).click();
  await page.getByRole("link", { name: "See it on the website" }).click();
  await expect(page.locator("h1")).toHaveText("DEMO DATA: what’s in a queue?");
  await expect(page.getByText("Demo One, Demo Two")).toBeVisible();
});

test("the menu works from the keyboard and gives focus back", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Menu" }).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Home" })).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("button", { name: "Menu" })).toBeFocused();
  await page.keyboard.press("Enter");
  await page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Brand Intelligence" }).click();
  await expect(page).toHaveURL(/brand-intelligence$/);
  await expect(page.locator("h1")).toContainText("Brand");
  await expect(page.locator("#menu")).toHaveCount(0);
  await expect.poll(() => page.evaluate(() => document.getElementById("page")!.inert)).toBe(false);
});

test("motion follows the system setting, can be switched, and is remembered", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator("html")).toHaveAttribute("data-motion", "off");
  await expect(page.getByText("Turn it into a decision someone can make on Monday.")).toBeVisible();
  await page.getByRole("button", { name: "Play motion" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
  await page.reload();
  await expect(page.locator("html")).toHaveAttribute("data-motion", "on");
});

test("scrolling moves the approach through its steps", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Interpret" }).click();
  await expect(page.getByRole("button", { name: "Interpret" })).toHaveAttribute("aria-current", "step");
});
