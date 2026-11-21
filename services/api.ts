import axios from "axios";
import { IUser } from "../lib/types/user";
import { IContact, IContactPayload } from "../lib/types/contact";
import { IOrderFilterParams, IOrdersPaginatedResponse } from "../lib/types/order";
import { IBrand } from "../lib/types/brand";

const rawBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8181/api";

export const API_BASE_URL = rawBaseUrl.endsWith("/api")
  ? rawBaseUrl
  : rawBaseUrl
    ? `${rawBaseUrl.replace(/\/+$/, "")}/api`
    : "http://localhost:8181/api";

// Origin của backend (VD: http://localhost:8181) để hiển thị file trong thư mục public của backend
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

// Xử lý ảnh lưu ở backend (cả dạng /public/..., /images/... và /uploads/...)
export const resolveImageUrl = (url?: string): string => {
  if (!url) return "";
  if (url.startsWith("http://") || url.startsWith("https://")) return url;
  if (url.startsWith("/public/") || url.startsWith("/images/") || url.startsWith("/uploads/")) {
    return `${BACKEND_ORIGIN}${url}`;
  }
  return url;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export interface LoginPayload {
  email: string;
  password?: string;
}

export interface RegisterPayload {
  name: string;
  email: string;
  password?: string;
}

export const loginUser = async (credentials: LoginPayload): Promise<IUser> => {
  const response = await api.post<IUser>("/users/login", credentials);
  return response.data;
};

export const registerUser = async (data: RegisterPayload): Promise<IUser> => {
  const response = await api.post<IUser>("/users/register", data);
  return response.data;
};

export const submitContact = async (data: IContactPayload): Promise<IContact> => {
  const response = await api.post<IContact>("/contacts", data);
  return response.data;
};

export const getBrands = async (activeOnly = true): Promise<IBrand[]> => {
  const response = await api.get<IBrand[]>("/brands", {
    params: activeOnly ? { active: true } : {},
  });
  return response.data;
};

export interface OrderItemPayload {
  productId?: number | string;
  name?: string;
  price?: number;
  quantity: number;
}

export interface CreateOrderPayload {
  userId?: number | string;
  customerName: string;
  email: string;
  phone: string;
  address: string;
  city?: string;
  state?: string;
  pincode?: string;
  items: OrderItemPayload[];
}

export const createOrder = async (orderData: CreateOrderPayload): Promise<any> => {
  const response = await api.post("/orders", orderData);
  return response.data;
};

export const getOrdersV2 = async (
  params: IOrderFilterParams
): Promise<IOrdersPaginatedResponse> => {
  const size = params.size ?? 10;
  const page = typeof params.page === "number" && params.page >= 0 ? params.page : 0;

  const queryParams: Record<string, string | number> = {
    size,
    page,
  };

  if (params.emails && params.emails.trim()) {
    queryParams.emails = params.emails.trim();
  }
  if (params.search && params.search.trim()) {
    queryParams.search = params.search.trim();
  }
  const statusFilter =
    params.statuses && params.statuses.trim() && params.statuses !== "ALL"
      ? params.statuses.trim().toUpperCase()
      : "";

  if (statusFilter) {
    queryParams.statuses = statusFilter;
  }

  try {
    const response = await api.get<IOrdersPaginatedResponse>("/orders/v2", {
      params: queryParams,
    });
    return response.data;
  } catch (err: any) {
    // Nếu backend báo lỗi convert enum OrderStatus (400 Bad Request),
    // tự động gọi lại không kèm statuses và lọc phía client để không bị văng lỗi
    const errMsg = String(
      err?.response?.data?.message || err?.response?.data?.error || err?.message || ""
    );
    if (
      statusFilter &&
      (err?.response?.status === 400 ||
        errMsg.includes("OrderStatus") ||
        errMsg.includes("statuses"))
    ) {
      const fallbackParams: Record<string, string | number> = {
        size: 100,
        page: 0,
      };
      if (queryParams.emails) fallbackParams.emails = queryParams.emails;
      if (queryParams.search) fallbackParams.search = queryParams.search;

      const fallbackRes = await api.get<IOrdersPaginatedResponse>("/orders/v2", {
        params: fallbackParams,
      });
      const allContent = fallbackRes.data?.content || [];
      const filteredContent = allContent.filter(
        (order) => String(order.status || "").toUpperCase() === statusFilter
      );
      const start = page * size;
      const pagedContent = filteredContent.slice(start, start + size);
      const totalElements = filteredContent.length;
      const totalPages = Math.ceil(totalElements / size);

      return {
        ...fallbackRes.data,
        content: pagedContent,
        totalElements,
        totalPages,
        number: page,
        size,
        numberOfElements: pagedContent.length,
        first: page === 0,
        last: page >= Math.max(0, totalPages - 1),
        empty: pagedContent.length === 0,
      };
    }
    throw err;
  }
};

export * from "./productService";

export default api;
