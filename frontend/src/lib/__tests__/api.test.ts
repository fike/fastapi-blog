import { afterEach, describe, expect, it, vi } from "vitest";
import {
  ApiError,
  getMyPosts,
  getPostBySlug,
  getPosts,
  loginWithPassword,
  registerUser,
  updateUserProfile,
} from "../api";

describe("API client", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("fetches paginated posts with page and size query params", async () => {
    const mockFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ items: [], total: 0, page: 2, size: 10 }), {
        status: 200,
        headers: { "Content-Type": "application/json" },
      }),
    );

    const data = await getPosts(2, 10);
    expect(data.page).toBe(2);
    expect(mockFetch).toHaveBeenCalledWith("/api/posts?page=2&size=10", {});
  });

  it("encodes OAuth2 login credentials as x-www-form-urlencoded", async () => {
    const mockFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({ access_token: "jwt-token", token_type: "bearer" }),
        { status: 200 },
      ),
    );

    const token = await loginWithPassword("alice", "s3cr3t");
    expect(token.access_token).toBe("jwt-token");
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/token",
      expect.objectContaining({
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: "username=alice&password=s3cr3t",
      }),
    );
  });

  it("sends Bearer authorization header for protected endpoints", async () => {
    const mockFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ items: [], total: 0, page: 1, size: 20 }), {
        status: 200,
      }),
    );

    await getMyPosts("tok-123");
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/users/me/posts?page=1&size=20",
      expect.objectContaining({
        headers: { Authorization: "Bearer tok-123" },
      }),
    );
  });

  it("surfaces FastAPI detail message in ApiError on HTTP errors", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(JSON.stringify({ detail: "Post not found" }), { status: 404 }),
    );

    await expect(getPostBySlug("missing-post")).rejects.toMatchObject({
      name: "ApiError",
      status: 404,
      message: "Post not found",
    });
  });

  it("handles network failures with status 0 ApiError", async () => {
    vi.spyOn(globalThis, "fetch").mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(
      registerUser({
        username: "alice123",
        email: "alice@example.com",
        profile: "Engineer",
        password: "password123",
      }),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it("sends PUT payload when updating user profile", async () => {
    const mockFetch = vi.spyOn(globalThis, "fetch").mockResolvedValue(
      new Response(
        JSON.stringify({
          id: 1,
          username: "alice123",
          email: "new@example.com",
          profile: "Staff Engineer",
          disabled: false,
        }),
        { status: 200 },
      ),
    );

    const updated = await updateUserProfile(
      "alice123",
      {
        username: "alice123",
        email: "new@example.com",
        profile: "Staff Engineer",
        disabled: false,
        password: null,
      },
      "tok-123",
    );

    expect(updated.email).toBe("new@example.com");
    expect(mockFetch).toHaveBeenCalledWith(
      "/api/users/alice123",
      expect.objectContaining({ method: "PUT" }),
    );
  });
});
