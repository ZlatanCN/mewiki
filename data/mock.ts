import { Cat } from "@/types/mock";

const MOCK_CATS: Cat[] = [
  {
    id: "1",
    name: "大二",
    description: "性格温顺，喜欢晒太阳",
    status: "campus",
    location_name: "南区食堂门口",
    cover_images: [
      {
        id: "img1",
        url: "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=400",
        thumbnail_url:
          "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?w=200",
      },
    ],
    tags: [
      { id: "t1", name: "亲人", color: "#22C55E" },
      { id: "t2", name: "橘猫", color: "#F59E0B" },
    ],
    likes_count: 128,
    is_liked: false,
    comments_count: 15,
    recent_comments: [
      {
        id: "c1",
        content: "今天看到大二在晒太阳，好可爱！",
        likes_count: 5,
        is_liked: true,
        author: {
          id: "u1",
          name: "猫猫爱好者",
          avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u1",
        },
        created_at: "2026-01-18T10:30:00Z",
      },
      {
        id: "c2",
        content: "大二今天有点瘦了，要多喂点",
        likes_count: 3,
        is_liked: false,
        author: {
          id: "u2",
          name: "铲屎官小王",
          avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u2",
        },
        created_at: "2026-01-18T09:15:00Z",
      },
    ],
    last_active_at: "2026-01-18T10:30:00Z",
    created_by: {
      id: "u1",
      name: "猫猫爱好者",
      avatar_url: "https://api.dicebear.com/7.x/avataaars/svg?seed=u1",
    },
    created_at: "2025-09-01T00:00:00Z",
    updated_at: "2026-01-18T10:30:00Z",
  },
  // ... 更多数据
];

export { MOCK_CATS };
