import api from "./api";
import {
  IPricingCategory,
  IPricingTableDetail,
  IPricingTableSummary,
} from "../lib/types/pricing";

export const getPricingCategories = async (): Promise<IPricingCategory[]> => {
  const response = await api.get("/pricing/categories");
  return response.data;
};

export const getPricingTables = async (
  categorySlug?: string
): Promise<IPricingTableSummary[]> => {
  const response = await api.get("/pricing/tables", {
    params: categorySlug ? { category: categorySlug } : undefined,
  });
  return response.data;
};

export const getPricingTableBySlug = async (
  slug: string
): Promise<IPricingTableDetail> => {
  const response = await api.get(`/pricing/tables/${slug}`);
  return response.data;
};
