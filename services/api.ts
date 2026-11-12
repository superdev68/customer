import axios from "axios";
import { IUser } from "../lib/types/user";

const rawBaseUrl =
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://admin.banmacbook.com/api";

export const API_BASE_URL = rawBaseUrl.endsWith("/api")
  ? rawBaseUrl
  : `${rawBaseUrl.replace(/\/+$/, "")}/api`;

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

export default api;
