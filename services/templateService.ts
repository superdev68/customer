import api, { resolveImageUrl } from "./api";
import {
  ITemplate,
  ITemplateCreator,
  ITemplateFilterParams,
  ITemplateTag,
} from "../lib/types/template";
import { ICategoryV2 } from "../lib/types/categories";
import {
  getAllCategories,
  getCategoryAndDescendantIds,
  getSubCategories,
  resolveCategoryBySlugs,
} from "./categoryService";

export { resolveImageUrl };

export const getPublicTemplates = async (
  params: ITemplateFilterParams = {}
): Promise<ITemplate[]> => {
  const response = await api.get<ITemplate[]>("/templates", { params });
  return Array.isArray(response.data) ? response.data : [];
};

export interface ICategoryTemplatesResult {
  category: ICategoryV2 | null;
  ancestors: ICategoryV2[];
  subCategories: ICategoryV2[];
  templates: ITemplate[];
}

export const getTemplatesByCategorySlugs = async (
  slugs: string[]
): Promise<ICategoryTemplatesResult> => {
  const [allCategories, allTemplates] = await Promise.all([
    getAllCategories().catch(() => []),
    getPublicTemplates().catch(() => []),
  ]);

  const { currentCategory, ancestors } = resolveCategoryBySlugs(
    slugs,
    allCategories
  );

  if (!currentCategory) {
    return {
      category: null,
      ancestors: [],
      subCategories: [],
      templates: [],
    };
  }

  const allowedCategoryIds = getCategoryAndDescendantIds(
    currentCategory._id,
    allCategories
  );
  const subCategories = getSubCategories(currentCategory._id, allCategories);

  const templates = allTemplates.filter(
    (tpl) =>
      tpl.category?.id && allowedCategoryIds.has(String(tpl.category.id))
  );

  return {
    category: currentCategory,
    ancestors,
    subCategories,
    templates,
  };
};

export const getTemplateBySlug = async (slug: string): Promise<ITemplate> => {
  const response = await api.get<ITemplate>(`/templates/slug/${encodeURIComponent(slug)}`);
  return response.data;
};

export const getRelatedTemplates = async (
  id: number,
  limit = 4
): Promise<ITemplate[]> => {
  const response = await api.get<ITemplate[]>(`/templates/${id}/related`, {
    params: { limit },
  });
  return Array.isArray(response.data) ? response.data : [];
};

export const likeTemplate = async (
  id: number
): Promise<{ id: number; likeCount: number }> => {
  const response = await api.post(`/templates/${id}/like`);
  return response.data;
};

export const recordTemplateUse = async (
  id: number
): Promise<{ id: number; useCount: number }> => {
  const response = await api.post(`/templates/${id}/use`);
  return response.data;
};

export type TemplatePaymentMethod = "WALLET" | "CONTACT";

export interface ITemplateOrderPayload {
  userId: number;
  phone?: string;
  customerName?: string;
  email?: string;
  note?: string;
  paymentMethod?: TemplatePaymentMethod;
}

export interface ITemplateOrderResponse {
  id: number;
  templateId: number;
  templateTitle: string;
  phone: string;
  useCount?: number;
  status: string;
  paymentMethod?: TemplatePaymentMethod;
  paidAmountVnd?: number;
  balanceAfter?: number;
  sourceUrl?: string;
  message: string;
}

export const orderTemplate = async (
  id: number,
  payload: ITemplateOrderPayload
): Promise<ITemplateOrderResponse> => {
  const response = await api.post<ITemplateOrderResponse>(
    `/templates/${id}/order`,
    payload
  );
  return response.data;
};

export const getTemplateCreators = async (): Promise<ITemplateCreator[]> => {
  const response = await api.get<ITemplateCreator[]>("/templates/creators");
  return Array.isArray(response.data) ? response.data : [];
};

export const getTemplateTags = async (): Promise<ITemplateTag[]> => {
  const response = await api.get<ITemplateTag[]>("/templates/tags");
  return Array.isArray(response.data) ? response.data : [];
};

export const formatTemplatePrice = (price?: number, currency = "USD"): string => {
  const num = Number(price || 0);
  if (num <= 0) return "Miễn phí";
  if (currency?.toUpperCase() === "VND") {
    return `${num.toLocaleString("vi-VN")} ₫`;
  }
  if (currency?.toUpperCase() === "EUR") {
    return `€${num.toLocaleString("en-US")}`;
  }
  return `$${num.toLocaleString("en-US")}`;
};

export const formatCompactNumber = (num?: number): string => {
  const n = Number(num || 0);
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}k`;
  return String(n);
};
