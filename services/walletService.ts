import api from "./api";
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

export const walletService = {
  async getBalance(_userId?: number | string): Promise<IWalletBalance> {
    const res = await api.get<IWalletBalance>("/wallet");
    return res.data;
  },

  async createTopup(
    _userId: number | string | undefined,
    payload: ICreateWalletTopupPayload
  ): Promise<ICreateWalletTopupResponse> {
    const res = await api.post<ICreateWalletTopupResponse>(
      "/wallet/topups",
      payload
    );
    return res.data;
  },

  async getTopups(
    _userId?: number | string,
    page = 0,
    size = 10,
    status?: WalletTopupStatus
  ): Promise<IPaginatedWalletResponse<IWalletTopupItem>> {
    const res = await api.get<IPaginatedWalletResponse<IWalletTopupItem>>(
      "/wallet/topups",
      {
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
    _userId?: number | string,
    page = 0,
    size = 20,
    type?: WalletTransactionType
  ): Promise<IPaginatedWalletResponse<IWalletTransactionItem>> {
    const res = await api.get<IPaginatedWalletResponse<IWalletTransactionItem>>(
      "/wallet/transactions",
      {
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
    _userId: number | string | undefined,
    topupId: number
  ): Promise<IWalletTopupItem> {
    const res = await api.post<IWalletTopupItem>(
      `/wallet/topups/${topupId}/cancel`,
      {}
    );
    return res.data;
  },

  async syncTopup(
    _userId: number | string | undefined,
    topupId: number
  ): Promise<IWalletTopupItem> {
    const res = await api.post<IWalletTopupItem>(
      `/wallet/topups/${topupId}/sync`,
      {}
    );
    return res.data;
  },
};
