import type {
  PaginatedResponse,
  Post,
  TokenResponse,
  User,
  UserCreatePayload,
  UserUpdatePayload,
} from "../types/api";

const API_BASE = (import.meta.env.VITE_API_BASE_URL || "/api").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

async function parseErrorDetail(res: Response): Promise<string> {
  try {
    const body = await res.json();
    if (typeof body?.detail === "string") {
      return body.detail;
    }
    if (Array.isArray(body?.detail) && body.detail.length > 0) {
      return body.detail.map((item: { msg?: string }) => item.msg).filter(Boolean).join("; ");
    }
  } catch {
    // Non-JSON error body
  }
  return `Request failed with status ${res.status}`;
}

async function apiRequest<T>(path: string, init: RequestInit = {}): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, init);
  } catch {
    throw new ApiError(
      "Could not reach the FastAPI backend. Ensure the API server is running.",
      0,
    );
  }

  if (!response.ok) {
    const message = await parseErrorDetail(response);
    throw new ApiError(message, response.status);
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function getPosts(page = 1, size = 10): Promise<PaginatedResponse<Post>> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  return apiRequest<PaginatedResponse<Post>>(`/posts?${params.toString()}`);
}

export function getPostBySlug(slug: string): Promise<Post> {
  return apiRequest<Post>(`/posts/${encodeURIComponent(slug)}`);
}

export function getUserById(userId: number): Promise<User> {
  const params = new URLSearchParams({ user_id: String(userId) });
  return apiRequest<User>(`/users/user?${params.toString()}`);
}

export function getUserByUsername(username: string): Promise<User> {
  const params = new URLSearchParams({ username });
  return apiRequest<User>(`/users/user?${params.toString()}`);
}

export function loginWithPassword(
  username: string,
  password: string,
): Promise<TokenResponse> {
  const form = new URLSearchParams();
  form.set("username", username);
  form.set("password", password);

  return apiRequest<TokenResponse>("/token", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });
}

export function registerUser(payload: UserCreatePayload): Promise<User> {
  return apiRequest<User>("/users", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      ...payload,
      disabled: payload.disabled ?? false,
    }),
  });
}

export function getMyPosts(
  token: string,
  page = 1,
  size = 20,
): Promise<PaginatedResponse<Post>> {
  const params = new URLSearchParams({
    page: String(page),
    size: String(size),
  });
  return apiRequest<PaginatedResponse<Post>>(`/users/me/posts?${params.toString()}`, {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  });
}

export function updateUserProfile(
  username: string,
  payload: UserUpdatePayload,
  token: string,
): Promise<User> {
  return apiRequest<User>(`/users/${encodeURIComponent(username)}`, {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify(payload),
  });
}
