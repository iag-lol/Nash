import type { CreatorProfile, Post } from "@/lib/supabase/types";
import type { FeedPost } from "@/lib/domain/posts";

export const demoCreator: CreatorProfile = {
  id: "demo-creator",
  user_id: "demo-creator",
  display_name: "Valentina Maison",
  username: "@valentinamaison",
  bio: "Contenido premium y privado.",
  presentation: "Demo visual activa. Al conectar Supabase real, esta data desaparece automáticamente.",
  cover_image_url:
    "https://images.pexels.com/photos/22042361/pexels-photo-22042361.jpeg?auto=compress&cs=tinysrgb&w=1800",
  avatar_url:
    "https://images.pexels.com/photos/15256629/pexels-photo-15256629.jpeg?auto=compress&cs=tinysrgb&w=600",
  subscription_price: 9990,
  social_links: {
    instagram: "https://instagram.com",
  },
  created_at: new Date().toISOString(),
  updated_at: new Date().toISOString(),
};

const basePosts: Post[] = [
  {
    id: "demo-post-1",
    creator_id: "demo-creator",
    title: "Editorial privada",
    description: "Serie premium",
    content_type: "image",
    visibility: "public",
    price: null,
    teaser_duration: null,
    media_path:
      "https://images.pexels.com/photos/22042361/pexels-photo-22042361.jpeg?auto=compress&cs=tinysrgb&w=1400",
    thumbnail_path:
      "https://images.pexels.com/photos/22042361/pexels-photo-22042361.jpeg?auto=compress&cs=tinysrgb&w=900",
    likes_count: 342,
    comments_count: 18,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-post-2",
    creator_id: "demo-creator",
    title: "Backstage premium",
    description: "Solo suscriptoras",
    content_type: "image",
    visibility: "subscribers",
    price: null,
    teaser_duration: null,
    media_path:
      "https://images.pexels.com/photos/15256629/pexels-photo-15256629.jpeg?auto=compress&cs=tinysrgb&w=1400",
    thumbnail_path:
      "https://images.pexels.com/photos/15256629/pexels-photo-15256629.jpeg?auto=compress&cs=tinysrgb&w=900",
    likes_count: 904,
    comments_count: 109,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-post-3",
    creator_id: "demo-creator",
    title: "Colección gala",
    description: "Compra individual",
    content_type: "image",
    visibility: "paid",
    price: 12990,
    teaser_duration: null,
    media_path:
      "https://images.pexels.com/photos/15302315/pexels-photo-15302315.jpeg?auto=compress&cs=tinysrgb&w=1400",
    thumbnail_path:
      "https://images.pexels.com/photos/15302315/pexels-photo-15302315.jpeg?auto=compress&cs=tinysrgb&w=900",
    likes_count: 212,
    comments_count: 12,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
  {
    id: "demo-post-4",
    creator_id: "demo-creator",
    title: "Video demo",
    description: "Prueba fullscreen",
    content_type: "video",
    visibility: "teaser",
    price: null,
    teaser_duration: 5,
    media_path: "https://www.w3schools.com/html/mov_bbb.mp4",
    thumbnail_path:
      "https://images.pexels.com/photos/16245933/pexels-photo-16245933.jpeg?auto=compress&cs=tinysrgb&w=900",
    likes_count: 85,
    comments_count: 7,
    created_at: new Date().toISOString(),
    updated_at: new Date().toISOString(),
  },
];

export function getDemoFeed(userId: string | null): FeedPost[] {
  return basePosts.map((post) => {
    const isLocked =
      post.visibility === "subscribers" || post.visibility === "paid"
        ? !userId
        : false;

    if (!isLocked) {
      return {
        ...post,
        is_locked: false,
      };
    }

    return {
      ...post,
      media_path: null,
      thumbnail_path: null,
      is_locked: true,
    };
  });
}
