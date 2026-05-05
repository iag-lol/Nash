export type UserRole = "admin" | "creator" | "subscriber" | "user";
export type PostVisibility = "public" | "subscribers" | "paid" | "teaser";
export type ContentType = "image" | "video" | "text" | "mixed";

export interface Profile {
  id: string;
  user_id: string;
  full_name: string | null;
  username: string | null;
  avatar_url: string | null;
  role: UserRole;
  created_at: string;
}

export interface CreatorProfile {
  id: string;
  user_id: string;
  display_name: string;
  username: string;
  bio: string | null;
  presentation: string | null;
  cover_image_url: string | null;
  avatar_url: string | null;
  subscription_price: number;
  social_links: Record<string, string>;
  created_at: string;
  updated_at: string;
}

export interface Post {
  id: string;
  creator_id: string;
  title: string;
  description: string | null;
  content_type: ContentType;
  visibility: PostVisibility;
  price: number | null;
  teaser_duration: number | null;
  media_path: string | null;
  thumbnail_path: string | null;
  likes_count: number;
  comments_count: number;
  created_at: string;
  updated_at: string;
}
