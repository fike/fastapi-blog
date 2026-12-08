export interface Post {
  id: number | null;
  title: string;
  body: string;
  summary: string;
  published_at: string | null;
  slug: string | null;
  author_id: number | null;
}

export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  size: number;
  pages?: number;
}

export interface User {
  id: number | null;
  username: string;
  profile: string;
  email: string;
  disabled: boolean;
}

export interface UserCreatePayload {
  username: string;
  email: string;
  profile: string;
  password: string;
  disabled?: boolean;
}

export interface UserUpdatePayload {
  username: string;
  email: string;
  profile: string;
  disabled: boolean;
  password?: string | null;
}

export interface TokenResponse {
  access_token: string;
  token_type: string;
}
