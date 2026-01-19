type CatStatus = "campus" | "reserved" | "graduated" | "deceased";

type Author = {
  id: string;
  name: string;
  avatar_url?: string;
};

type CatImage = {
  id: string;
  url: string;
  thumbnail_url: string;
};

type Tag = {
  id: string;
  name: string;
  color: string;
};

type CatComment = {
  id: string;
  content: string;
  likes_count: number;
  is_liked: boolean;
  author: Author;
  created_at: string;
};

type Cat = {
  id: string;
  name: string;
  description?: string;
  status: CatStatus;
  location_name: string;
  cover_images: CatImage[];
  tags: Tag[];
  likes_count: number;
  is_liked: boolean;
  comments_count: number;
  recent_comments: CatComment[];
  last_active_at: string;
  created_by: Author;
  created_at: string;
  updated_at: string;
};

export { Cat, CatComment, CatImage, CatStatus, Tag, Author };
