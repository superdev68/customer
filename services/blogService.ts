import api, { resolveImageUrl } from './api';
import {
  IBlogCategory,
  IBlogPostDetail,
  IBlogPostSummary,
  IPaginatedBlogPosts,
  ITag
} from '../lib/types/blog';

export interface GetBlogPostsParams {
  category?: string;
  tag?: string;
  keyword?: string;
  page?: number;
  size?: number;
}

export const getBlogPosts = async (params: GetBlogPostsParams = {}): Promise<IPaginatedBlogPosts> => {
  const response = await api.get('/blog/posts', { params });
  return response.data;
};

export const getBlogPostBySlug = async (slug: string): Promise<IBlogPostDetail> => {
  const response = await api.get(`/blog/posts/${slug}`);
  return response.data;
};

export const getLatestBlogPosts = async (limit: number = 5): Promise<IBlogPostSummary[]> => {
  const response = await api.get('/blog/posts/latest', { params: { limit } });
  return response.data;
};

export const getPopularBlogPosts = async (limit: number = 5): Promise<IBlogPostSummary[]> => {
  const response = await api.get('/blog/posts/popular', { params: { limit } });
  return response.data;
};

export const getBlogCategories = async (): Promise<IBlogCategory[]> => {
  const response = await api.get('/blog/categories');
  return response.data;
};

export const getBlogTags = async (): Promise<ITag[]> => {
  const response = await api.get('/blog/tags');
  return response.data;
};

export const recordPostShare = async (
  postId: number,
  channel: 'facebook' | 'zalo' | 'linkedin' | 'x' | 'copy_link' | 'email' | 'other'
): Promise<{ success: boolean; shareCount: number }> => {
  const response = await api.post(`/blog/posts/${postId}/share`, { channel });
  return response.data;
};

export { resolveImageUrl };
