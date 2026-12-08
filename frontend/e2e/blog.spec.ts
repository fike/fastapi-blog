import { expect, test, type Page } from "@playwright/test";

const MOCK_POSTS_PAGE_1 = {
  items: [
    {
      id: 1,
      title: "Migrating FastAPI Blog to SolidJS",
      slug: "migrating-to-solidjs",
      summary: "Fine-grained reactivity without virtual DOM overhead.",
      body: [
        "## Why SolidJS",
        "",
        "SolidJS compiles templates to direct DOM operations.",
        "",
        "```typescript",
        "const [count, setCount] = createSignal(0);",
        "```",
        "",
        "| Metric | Value |",
        "| --- | --- |",
        "| Gzip | 58 kB |",
        "",
        "<script>window.__xssExecuted = true;</script>",
        '<img src="x" onerror="window.__xssExecuted = true" alt="safe" />',
      ].join("\n"),
      published_at: "2026-03-10T10:00:00Z",
      author_id: 7,
    },
    {
      id: 2,
      title: "Observability with OpenTelemetry",
      slug: "observability-otel",
      summary: "Tracing requests across FastAPI and PostgreSQL.",
      body: "## Distributed Tracing\n\nExport spans to Jaeger and Zipkin.",
      published_at: "2026-03-01T09:00:00Z",
      author_id: 7,
    },
  ],
  total: 12,
  page: 1,
  size: 10,
  pages: 2,
};

const MOCK_POSTS_PAGE_2 = {
  items: [
    {
      id: 3,
      title: "Zero-Downtime Alembic Migrations",
      slug: "alembic-migrations",
      summary: "Safe schema evolution patterns for PostgreSQL.",
      body: "## Expand and Contract\n\nAlways keep migrations reversible.",
      published_at: "2026-02-15T08:00:00Z",
      author_id: 7,
    },
  ],
  total: 12,
  page: 2,
  size: 10,
  pages: 2,
};

const MOCK_USER = {
  id: 7,
  username: "fike_dev",
  email: "fike@example.com",
  profile: "Staff Backend Engineer",
  disabled: false,
};

async function setupMockApi(page: Page) {
  await page.route("**/api/posts?*", async (route) => {
    const url = new URL(route.request().url());
    const pageNum = url.searchParams.get("page") || "1";
    const payload = pageNum === "2" ? MOCK_POSTS_PAGE_2 : MOCK_POSTS_PAGE_1;
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(payload),
    });
  });

  await page.route("**/api/posts/migrating-to-solidjs", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_POSTS_PAGE_1.items[0]),
    });
  });

  await page.route("**/api/posts/missing-slug", async (route) => {
    await route.fulfill({
      status: 404,
      contentType: "application/json",
      body: JSON.stringify({ detail: "Post not found" }),
    });
  });

  await page.route("**/api/users/user?*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify(MOCK_USER),
    });
  });

  await page.route("**/api/token", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        access_token: "mock-jwt-token",
        token_type: "bearer",
      }),
    });
  });

  await page.route("**/api/users/me/posts?*", async (route) => {
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        items: [MOCK_POSTS_PAGE_1.items[0]],
        total: 1,
        page: 1,
        size: 20,
      }),
    });
  });

  await page.route("**/api/users/fike_dev", async (route) => {
    const body = route.request().postDataJSON();
    await route.fulfill({
      status: 200,
      contentType: "application/json",
      body: JSON.stringify({
        id: 7,
        username: "fike_dev",
        email: body.email,
        profile: body.profile,
        disabled: false,
      }),
    });
  });
}

test.describe("ABlogsys SolidJS E2E", () => {
  test("home page renders articles, filters, paginates, and has no overflow or console errors", async ({
    page,
  }) => {
    const consoleErrors: string[] = [];
    page.on("pageerror", (err) => consoleErrors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") consoleErrors.push(msg.text());
    });

    await setupMockApi(page);
    await page.goto("/");

    await expect(
      page.getByRole("heading", { name: "Engineering Journal" }),
    ).toBeVisible();
    await expect(page.getByText("12 articles")).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Migrating FastAPI Blog to SolidJS" }),
    ).toBeVisible();

    // No horizontal overflow
    const hasOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth,
    );
    expect(hasOverflow).toBe(false);

    // Client-side filter
    await page.getByPlaceholder("Filter articles...").fill("OpenTelemetry");
    await expect(
      page.getByRole("heading", { name: "Observability with OpenTelemetry" }),
    ).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Migrating FastAPI Blog to SolidJS" }),
    ).toBeHidden();

    await page.getByPlaceholder("Filter articles...").fill("");

    // Server-backed pagination synced with ?page=2
    await page.getByRole("button", { name: "Next" }).click();
    await expect(page).toHaveURL(/\?page=2/);
    await expect(
      page.getByRole("heading", { name: "Zero-Downtime Alembic Migrations" }),
    ).toBeVisible();

    expect(consoleErrors).toEqual([]);
  });

  test("article reader renders sanitized Markdown, syntax highlighting, and prevents XSS", async ({
    page,
  }) => {
    await setupMockApi(page);
    await page.goto("/posts/migrating-to-solidjs");

    await expect(
      page.getByRole("heading", { name: "Migrating FastAPI Blog to SolidJS" }),
    ).toBeVisible();
    await expect(page.getByText("fike_dev")).toBeVisible();
    await expect(page.locator("h2#why-solidjs")).toBeVisible();
    await expect(page.locator("table")).toContainText("58 kB");
    await expect(page.locator(".code-block-wrapper code.hljs")).toContainText(
      "createSignal",
    );

    // XSS payload must NOT execute
    const xssExecuted = await page.evaluate(
      () => (window as unknown as { __xssExecuted?: boolean }).__xssExecuted,
    );
    expect(xssExecuted).toBeUndefined();
    await expect(page.locator(".prose script")).toHaveCount(0);

    // Back link returns to archive
    await page.getByRole("link", { name: /Back to articles/i }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test("dark/light theme toggle updates color-scheme, computed background, and persists across reload", async ({
    page,
  }) => {
    await setupMockApi(page);
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/");

    const initialBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );

    await page.locator(".theme-toggle").click();

    await expect(
      page.locator('meta[name="color-scheme"]'),
    ).toHaveAttribute("content", "dark");

    const darkBg = await page.evaluate(
      () => getComputedStyle(document.body).backgroundColor,
    );
    expect(darkBg).not.toBe(initialBg);

    // Reload preserves dark override without reverting
    await page.reload();
    await expect(
      page.locator('meta[name="color-scheme"]'),
    ).toHaveAttribute("content", "dark");

    // Toggle back removes override and returns to system default
    await page.locator(".theme-toggle").click();
    await expect(
      page.locator('meta[name="color-scheme"]'),
    ).toHaveAttribute("content", "light dark");
  });

  test("login validation, authentication, profile editing, and sign out work end-to-end", async ({
    page,
  }) => {
    await setupMockApi(page);

    // Unauthenticated profile prompt
    await page.goto("/profile");
    await expect(
      page.getByRole("heading", { name: "Sign in to view your author profile" }),
    ).toBeVisible();
    await page.locator("main").getByRole("link", { name: "Sign in" }).click();
    await expect(page).toHaveURL(/\/login$/);

    // Switch to Create account and verify post-interaction validation
    await page.getByRole("tab", { name: "Create account" }).click();
    const usernameInput = page.getByLabel("Username");
    await usernameInput.click();
    await usernameInput.pressSequentially("ab");
    await usernameInput.blur();
    await expect(usernameInput).toHaveAttribute("aria-invalid", "true");
    await expect(
      page.getByText("Enter a username with at least 5 characters."),
    ).toBeVisible();

    // Switch back to Sign in and authenticate
    await page.getByRole("tab", { name: "Sign in" }).click();
    await page.getByLabel("Username").fill("fike_dev");
    await page.getByLabel("Password").fill("supersecret");
    await page.getByRole("button", { name: "Sign in" }).click();

    // Redirects to authenticated /profile
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByRole("heading", { name: "@fike_dev" })).toBeVisible();
    await expect(
      page.getByRole("heading", { name: "Migrating FastAPI Blog to SolidJS" }),
    ).toBeVisible();

    // Update profile
    await page.getByLabel("Author bio / role").fill("Principal Engineer");
    await page.getByRole("button", { name: "Save changes" }).click();
    await expect(page.getByText("Profile updated.")).toBeVisible();

    // Sign out
    await page.locator("main").getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByRole("heading", { name: "Sign in to view your author profile" }),
    ).toBeVisible();
  });

  test("404 article route and API failure show honest recovery states", async ({
    page,
  }) => {
    await setupMockApi(page);
    await page.goto("/posts/missing-slug");
    await expect(
      page.getByRole("heading", { name: "Article not found" }),
    ).toBeVisible();
    await expect(
      page.getByRole("link", { name: "Return to archive" }),
    ).toBeVisible();

    // Simulate backend offline on home page
    await page.route("**/api/posts?*", (route) => route.abort("failed"));
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "Unable to load articles" }),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Try again" }),
    ).toBeVisible();
  });
});
