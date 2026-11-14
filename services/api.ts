import axios from "axios";
import { IUser } from "../lib/types/user";
import { IContact, IContactPayload } from "../lib/types/contact";

const rawBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:8181/api";

export const API_BASE_URL = rawBaseUrl.endsWith("/api")
  ? rawBaseUrl
  : rawBaseUrl
    ? `${rawBaseUrl.replace(/\/+$/, "")}/api`
    : "http://localhost:8181/api";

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

export default api;
