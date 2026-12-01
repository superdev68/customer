import api from "./api";
import { IPricingTable } from "../lib/types/pricing";

export const getPricingTables = async (): Promise<IPricingTable[]> => {
  const response = await api.get("/pricing");
  return response.data;
};

export const getPricingTableByCode = async (
  code: string
): Promise<IPricingTable> => {
  const response = await api.get(`/pricing/${encodeURIComponent(code)}`);
  return response.data;
};
