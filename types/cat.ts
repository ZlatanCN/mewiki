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
  width?: number;
  height?: number;
};

type Tag = {
  id: string;
  name: string;
  color: string;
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
  last_active_at: string;
  created_by: Author;
  created_at: string;
  updated_at: string;
};

type CatsPages = {
  pages: Cat[][];
  pageParams: number[];
};

export { Cat, CatImage, CatStatus, Tag, Author, CatsPages };
