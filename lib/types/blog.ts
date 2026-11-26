export interface IBlogCategory {
  id: number;
  name: string;
  slug: string;
  description?: string;
  sortOrder?: number;
  parentId?: number;
}

export interface IAuthor {
  id: number;
  name: string;
  avatarUrl?: string;
}

export interface ITag {
  id: number;
  name: string;
  slug: string;
}

export interface IBlogPostSummary {
  id: number;
  title: string;
  slug: string;
  excerpt?: string;
  thumbnailUrl?: string;
  readMinutes?: number;
  status: 'draft' | 'published' | 'archived';
  viewCount: number;
  shareCount: number;
  publishedAt?: string;
  createdAt: string;
  updatedAt: string;
  category?: {
    id: number;
    name: string;
    slug: string;
  };
  author?: {
    id: number;
    name: string;
    avatarUrl?: string;
  };
  tags?: ITag[];
}

export interface IBlogPostDetail extends IBlogPostSummary {
  content: string;
  relatedPosts?: IBlogPostSummary[];
}

export interface IPaginatedBlogPosts {
  content: IBlogPostSummary[];
  totalPages: number;
  totalElements: number;
  number: number;
  size: number;
  last: boolean;
  first: boolean;
}
