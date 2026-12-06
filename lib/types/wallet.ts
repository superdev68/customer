export type WalletTopupStatus = "pending" | "paid" | "cancelled" | "expired";
export type WalletInvoiceStatus = "none" | "pending" | "issued" | "failed";
export type WalletTransactionType =
  | "topup"
  | "purchase"
  | "refund"
  | "withdraw"
  | "withdraw_refund"
  | "adjust";

export interface IWalletBalance {
  userId: number;
  balance: number;
}

export interface IWalletTopupInvoiceInfo {
  buyerName?: string;
  taxCode?: string;
  address?: string;
  email?: string;
}

export interface ICreateWalletTopupPayload {
  amount: number;
  invoiceInfo?: IWalletTopupInvoiceInfo;
}

export interface ICreateWalletTopupResponse {
  id: number;
  code: string;
  orderCode: number;
  amountVnd: number;
  checkoutUrl: string;
  qrCode?: string | null;
  bin?: string | null;
  accountNumber?: string | null;
  accountName?: string | null;
  description?: string | null;
  status: WalletTopupStatus;
  expiredDate: string;
}

export interface IWalletTopupItem {
  id: number;
  code: string;
  orderCode: number;
  amountVnd: number;
  receivedAmountVnd: number | null;
  status: WalletTopupStatus;
  checkoutUrl: string | null;
  payosReference: string | null;
  paidDate: string | null;
  expiredDate: string | null;
  invoiceStatus: WalletInvoiceStatus;
  invoiceNumber: string | null;
  invoiceUrl: string | null;
  createdDate: string;
}

export interface IWalletTransactionItem {
  id: number;
  createdDate: string;
  type: WalletTransactionType;
  amount: number;
  balanceAfter: number;
  refType: string | null;
  refId: number | null;
  refCode: string | null;
  description: string | null;
}

export interface IPaginatedWalletResponse<T> {
  content: T[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}
