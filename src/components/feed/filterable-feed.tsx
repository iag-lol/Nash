"use client";

import { useMemo, useState } from "react";
import type { FeedPost } from "@/lib/domain/posts";
import { PostCard } from "@/components/feed/post-card";
import { Button } from "@/components/ui/button";

type FeedFilter = "all" | "image" | "video";

export function FilterableFeed({ posts }: { posts: FeedPost[] }) {
  const [filter, setFilter] = useState<FeedFilter>("all");

  const filteredPosts = useMemo(() => {
    if (filter === "all") return posts;
    if (filter === "image") return posts.filter((post) => post.content_type === "image");
    return posts.filter((post) => post.content_type === "video");
  }, [filter, posts]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <Button
          size="sm"
          variant={filter === "all" ? "default" : "outline"}
          onClick={() => setFilter("all")}
        >
          Todos
        </Button>
        <Button
          size="sm"
          variant={filter === "image" ? "default" : "outline"}
          onClick={() => setFilter("image")}
        >
          Imágenes
        </Button>
        <Button
          size="sm"
          variant={filter === "video" ? "default" : "outline"}
          onClick={() => setFilter("video")}
        >
          Videos
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {filteredPosts.map((post) => (
          <PostCard key={post.id} post={post} />
        ))}
      </div>
    </div>
  );
}
