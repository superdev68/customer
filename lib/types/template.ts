export interface ITemplateCreator {
  id: number;
  name: string;
  slug: string;
  avatarUrl?: string | null;
  profileUrl?: string | null;
}

export interface ITemplateCategory {
  id: string;
  name: string;
  description?: string | null;
}

export interface ITemplateTag {
  id: number;
  name: string;
  slug: string;
}

export interface ITemplateImage {
  id?: number;
  url: string;
  alt?: string | null;
  sortOrder?: number;
}

export interface ITemplate {
  id: number;
  title: string;
  slug: string;
  summary?: string | null;
  description?: string | null;
  coverUrl: string;
  previewUrl?: string | null;
  sourceUrl: string;
  price: number;
  currency: string;
  status: "draft" | "published" | "archived";
  isFeatured?: boolean;
  viewCount: number;
  likeCount: number;
  useCount: number;
  publishedDate?: string | null;
  createdDate?: string | null;
  modifiedDate?: string | null;
  creator?: ITemplateCreator | null;
  category?: ITemplateCategory | null;
  images?: ITemplateImage[];
  tags?: ITemplateTag[];
}

export interface ITemplateFilterParams {
  keyword?: string;
  categoryId?: string;
  creatorId?: number;
  tag?: string;
  priceType?: "all" | "free" | "paid";
  sort?: "featured" | "popular" | "newest" | "most_used";
  featured?: boolean;
}
