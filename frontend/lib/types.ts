export interface User {
  id: string;
  email: string;
  first_name: string;
  last_name: string;
  avatar: string | null;
}

export interface AuthTokens {
  access: string;
  refresh: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

export interface RegisterPayload {
  email: string;
  first_name: string;
  last_name: string;
  password: string;
  password_confirm: string;
}

export interface Post {
  id: string;
  author: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  image: string | null;
  visibility: "public" | "private";
  like_count: number;
  comment_count: number;
  is_liked: boolean;
  created_at: string;
  updated_at: string;
}

export interface Comment {
  id: string;
  author: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  like_count: number;
  is_liked: boolean;
  reply_count: number;
  replies: Reply[];
  created_at: string;
}

export interface Reply {
  id: string;
  author: string;
  author_name: string;
  author_avatar: string | null;
  content: string;
  like_count: number;
  is_liked: boolean;
  created_at: string;
}

export interface LikeUser {
  id: string;
  full_name: string;
  avatar: string | null;
}

export interface PaginatedResponse<T> {
  next: string | null;
  previous: string | null;
  results: T[];
}

export interface ApiError {
  error: {
    code: string;
    message: string;
    details: Record<string, string[]> | null;
  };
}
