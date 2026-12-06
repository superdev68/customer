import axios from "axios";
import { API_BASE_URL } from "./api";
import {
  ICreateWalletTopupPayload,
  ICreateWalletTopupResponse,
  IPaginatedWalletResponse,
  IWalletBalance,
  IWalletTopupItem,
  IWalletTransactionItem,
  WalletTopupStatus,
  WalletTransactionType,
} from "../lib/types/wallet";

const buildHeaders = (userId: number | string) => ({
  "X-User-Id": String(userId),
});

export const walletService = {
  async getBalance(userId: number | string): Promise<IWalletBalance> {
    const res = await axios.get<IWalletBalance>(`${API_BASE_URL}/wallet`, {
      headers: buildHeaders(userId),
    });
    return res.data;
  },

  async createTopup(
    userId: number | string,
    payload: ICreateWalletTopupPayload
  ): Promise<ICreateWalletTopupResponse> {
    const res = await axios.post<ICreateWalletTopupResponse>(
      `${API_BASE_URL}/wallet/topups`,
      payload,
      {
        headers: buildHeaders(userId),
      }
    );
    return res.data;
  },

  async getTopups(
    userId: number | string,
    page = 0,
    size = 10,
    status?: WalletTopupStatus
  ): Promise<IPaginatedWalletResponse<IWalletTopupItem>> {
    const res = await axios.get<IPaginatedWalletResponse<IWalletTopupItem>>(
      `${API_BASE_URL}/wallet/topups`,
      {
        headers: buildHeaders(userId),
        params: {
          page,
          size,
          ...(status ? { status } : {}),
        },
      }
    );
    return res.data;
  },

  async getTransactions(
    userId: number | string,
    page = 0,
    size = 20,
    type?: WalletTransactionType
  ): Promise<IPaginatedWalletResponse<IWalletTransactionItem>> {
    const res = await axios.get<IPaginatedWalletResponse<IWalletTransactionItem>>(
      `${API_BASE_URL}/wallet/transactions`,
      {
        headers: buildHeaders(userId),
        params: {
          page,
          size,
          ...(type ? { type } : {}),
        },
      }
    );
    return res.data;
  },

  async cancelTopup(
    userId: number | string,
    topupId: number
  ): Promise<IWalletTopupItem> {
    const res = await axios.post<IWalletTopupItem>(
      `${API_BASE_URL}/wallet/topups/${topupId}/cancel`,
      {},
      {
        headers: buildHeaders(userId),
      }
    );
    return res.data;
  },

  async syncTopup(
    userId: number | string,
    topupId: number
  ): Promise<IWalletTopupItem> {
    const res = await axios.post<IWalletTopupItem>(
      `${API_BASE_URL}/wallet/topups/${topupId}/sync`,
      {},
      {
        headers: buildHeaders(userId),
      }
    );
    return res.data;
  },
};
