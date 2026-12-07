import axios from "axios";
import Cookies from "js-cookie";
import { IUser } from "../lib/types/user";
import { IContact, IContactPayload } from "../lib/types/contact";
import { IOrderFilterParams, IOrdersPaginatedResponse } from "../lib/types/order";
import { IBrand } from "../lib/types/brand";
import { IBanner } from "../lib/types/banner";

const getRawBaseUrl = () => {
  if (process.env.NEXT_PUBLIC_API_BASE_URL) {
    return process.env.NEXT_PUBLIC_API_BASE_URL;
  }
  if (typeof window !== "undefined" && window.location.hostname.includes("banmacbook.com")) {
    return "https://admin.banmacbook.com/api";
  }
  return "http://localhost:8181/api";
};

const rawBaseUrl = getRawBaseUrl();

export const API_BASE_URL = rawBaseUrl.endsWith("/api")
  ? rawBaseUrl
  : rawBaseUrl
    ? `${rawBaseUrl.replace(/\/+$/, "")}/api`
    : "http://localhost:8181/api";

// Origin của backend (VD: https://admin.banmacbook.com hoặc http://localhost:8181)
export const BACKEND_ORIGIN = API_BASE_URL.replace(/\/api\/?$/, "");

// Danh sách tài nguyên tĩnh giao diện nội bộ của Customer
const LOCAL_CUSTOMER_ASSETS = [
  "/images/banners-img/",
  "/images/category-img/",
  "/images/category-icon/",
  "/images/discount-icon/",
  "/images/slider-img/",
  "/images/carouselBox-bg/",
  "/images/benefit-icons/",
  "/images/logo.png",
  "/images/about-me.svg",
  "/images/zalo.jpg",
  "/images/zishop.ico",
  "/images/zishopBanner.png",
];

// Xử lý ảnh lưu ở backend (thư mục backend public/images, uploads, api/uploads...)
export const resolveImageUrl = (url?: string): string => {
  if (!url) return "";

  let cleanUrl = url.trim();

  // Tự động strip host localhost / 127.0.0.1 nếu database lỡ lưu cứng URL khi chạy local
  cleanUrl = cleanUrl.replace(/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?\/?/, "/");

  if (cleanUrl.startsWith("http://") || cleanUrl.startsWith("https://") || cleanUrl.startsWith("data:")) {
    return cleanUrl;
  }

  const normalizedUrl = cleanUrl.replace(/^\/public\/images\//, "/images/");

  // Nếu là tài nguyên tĩnh giao diện của Customer thì giữ nguyên để Next.js phục vụ
  for (const asset of LOCAL_CUSTOMER_ASSETS) {
    if (normalizedUrl.startsWith(asset)) {
      return normalizedUrl;
    }
  }

  // Nếu đang chạy trên web banmacbook.com thì ưu tiên tuyệt đối origin https://admin.banmacbook.com
  let origin = BACKEND_ORIGIN;
  if (typeof window !== "undefined" && window.location.hostname.includes("banmacbook.com")) {
    origin = "https://admin.banmacbook.com";
  }

  // Mọi ảnh tải lên từ backend (products, brands, uploads...) -> load trực tiếp từ backend origin
  if (
    normalizedUrl.startsWith("/images/") ||
    normalizedUrl.startsWith("/uploads/") ||
    normalizedUrl.startsWith("/public/") ||
    normalizedUrl.startsWith("/api/")
  ) {
    return `${origin}${normalizedUrl}`;
  }

  return normalizedUrl;
};

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

export const getStoredAuthToken = (): string | null => {
  if (typeof window === "undefined") {
    return null;
  }
  try {
    const raw = Cookies.get("userInfo");
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return typeof parsed?.token === "string" && parsed.token.trim()
      ? parsed.token.trim()
      : null;
  } catch {
    return null;
  }
};

api.interceptors.request.use((config) => {
  const token = getStoredAuthToken();
  if (token) {
    config.headers = config.headers || {};
    (config.headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (typeof window !== "undefined" && error?.response?.status === 401) {
      const requestUrl: string = error?.config?.url || "";
      if (!requestUrl.includes("/users/login") && !requestUrl.includes("/users/register")) {
        Cookies.remove("userInfo");
        window.dispatchEvent(new CustomEvent("auth:unauthorized"));
      }
    }
    return Promise.reject(error);
  }
);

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

export const getContactServices = async () => {
  const response = await api.get("/contacts/services");
  return response.data;
};

export const getBrands = async (activeOnly = true): Promise<IBrand[]> => {
  const response = await api.get<IBrand[]>("/brands", {
    params: activeOnly ? { active: true } : {},
  });
  return response.data;
};

export const getBanners = async (activeOnly = true): Promise<IBanner[]> => {
  const response = await api.get<IBanner[]>("/banners", {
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
export * from "./categoryService";

export default api;
