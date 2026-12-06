import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  HiOutlineRefresh,
  HiOutlineExternalLink,
  HiOutlineCheckCircle,
  HiOutlineClock,
  HiOutlineXCircle,
  HiOutlineExclamation,
  HiOutlineCreditCard,
  HiOutlineDownload,
  HiOutlineX,
  HiOutlineChevronRight,
  HiOutlineDocumentText,
} from "react-icons/hi";
import { IUserInfoRootState } from "../lib/types/user";
import {
  ICreateWalletTopupResponse,
  IWalletTopupInvoiceInfo,
  IWalletTopupItem,
  IWalletTransactionItem,
  WalletTopupStatus,
  WalletTransactionType,
} from "../lib/types/wallet";
import { walletService } from "../services/walletService";

const MIN_TOPUP_AMOUNT = 2000;
const QUICK_AMOUNTS = [10000, 20000, 30000, 50000];
const TOPUP_PAGE_SIZE = 5;
const TX_PAGE_SIZE = 5;

const BRAND_GRADIENT_STYLE: React.CSSProperties = {
  background: "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
};

const BANK_NAME_BY_BIN: Record<string, string> = {
  "970416": "ACB",
  "970422": "MB Bank",
  "970436": "Vietcombank",
  "970418": "BIDV",
  "970415": "VietinBank",
  "970407": "Techcombank",
  "970432": "VPBank",
  "970423": "TPBank",
  "970403": "Sacombank",
  "970405": "Agribank",
  "970441": "VIB",
  "970437": "HDBank",
  "970443": "SHB",
  "970448": "OCB",
  "970426": "MSB",
  "970431": "Eximbank",
  "970454": "BVBank",
  "970452": "KienlongBank",
  "970428": "Nam A Bank",
  "970449": "LPBank",
  "970429": "SCB",
};

const parseEmvTlv = (raw: string): Record<string, string> => {
  const result: Record<string, string> = {};
  let i = 0;
  while (i + 4 <= raw.length) {
    const tag = raw.slice(i, i + 2);
    const len = parseInt(raw.slice(i + 2, i + 4), 10);
    if (Number.isNaN(len) || len < 0 || i + 4 + len > raw.length) break;
    result[tag] = raw.slice(i + 4, i + 4 + len);
    i += 4 + len;
  }
  return result;
};

const extractPayosDetails = (topup: ICreateWalletTopupResponse) => {
  let bin = topup.bin || "";
  let accountNumber = topup.accountNumber || "";
  let description = topup.description || "";
  const accountName = topup.accountName || "";

  if (topup.qrCode && (!bin || !accountNumber || !description)) {
    const root = parseEmvTlv(topup.qrCode);
    if (root["38"]) {
      const merchant = parseEmvTlv(root["38"]);
      if (merchant["01"]) {
        const beneficiary = parseEmvTlv(merchant["01"]);
        if (!bin && beneficiary["00"]) bin = beneficiary["00"];
        if (!accountNumber && beneficiary["01"]) {
          accountNumber = beneficiary["01"];
        }
      }
    }
    if (!description && root["62"]) {
      const extra = parseEmvTlv(root["62"]);
      if (extra["08"]) description = extra["08"];
    }
  }

  return {
    bin: bin || null,
    accountNumber: accountNumber || null,
    accountName: accountName || null,
    description: description || `Nap vi ${topup.code}`,
  };
};

const resolveBankName = (bin?: string | null): string => {
  if (!bin) return "Ngân hàng (PayOS)";
  return BANK_NAME_BY_BIN[bin] || `Ngân hàng (${bin})`;
};

const buildQrImageUrl = (topup: ICreateWalletTopupResponse): string | null => {
  const details = extractPayosDetails(topup);
  if (details.bin && details.accountNumber) {
    const params = new URLSearchParams();
    params.set("amount", String(topup.amountVnd));
    if (details.description) {
      params.set("addInfo", details.description);
    }
    if (details.accountName) {
      params.set("accountName", details.accountName);
    }
    return `https://img.vietqr.io/image/${encodeURIComponent(
      details.bin
    )}-${encodeURIComponent(
      details.accountNumber
    )}-compact2.png?${params.toString()}`;
  }
  if (topup.qrCode) {
    return `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
      topup.qrCode
    )}`;
  }
  return null;
};

const formatVnd = (value?: number | null): string => {
  const safe = typeof value === "number" && !Number.isNaN(value) ? value : 0;
  return `${Math.round(safe).toLocaleString("vi-VN")}đ`;
};

const formatDateTime = (iso?: string | null): string => {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleString("vi-VN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const TOPUP_STATUS_META: Record<
  WalletTopupStatus,
  { label: string; className: string }
> = {
  pending: {
    label: "Chờ thanh toán",
    className:
      "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700/60",
  },
  paid: {
    label: "Đã thanh toán",
    className:
      "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700/60",
  },
  cancelled: {
    label: "Đã hủy",
    className:
      "bg-slate-100 text-slate-600 border border-slate-200 dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-600",
  },
  expired: {
    label: "Hết hạn",
    className:
      "bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-700/60",
  },
};

const TX_TYPE_META: Record<
  WalletTransactionType,
  { label: string; className: string }
> = {
  topup: {
    label: "Nạp tiền",
    className:
      "bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-700/60",
  },
  purchase: {
    label: "Thanh toán",
    className:
      "bg-blue-50 text-blue-700 border border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-700/60",
  },
  refund: {
    label: "Hoàn tiền",
    className:
      "bg-cyan-50 text-cyan-700 border border-cyan-200 dark:bg-cyan-900/30 dark:text-cyan-300 dark:border-cyan-700/60",
  },
  withdraw: {
    label: "Rút tiền",
    className:
      "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-700/60",
  },
  withdraw_refund: {
    label: "Hoàn rút tiền",
    className:
      "bg-teal-50 text-teal-700 border border-teal-200 dark:bg-teal-900/30 dark:text-teal-300 dark:border-teal-700/60",
  },
  adjust: {
    label: "Điều chỉnh",
    className:
      "bg-slate-100 text-slate-700 border border-slate-200 dark:bg-slate-700/60 dark:text-slate-300 dark:border-slate-600",
  },
};

const WalletPage: NextPage = () => {
  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );
  const userId = userInfo?.id ?? userInfo?._id;

  const [mounted, setMounted] = useState(false);

  // Số dư ví
  const [balance, setBalance] = useState<number>(0);
  const [loadingBalance, setLoadingBalance] = useState<boolean>(false);

  // Form tạo lệnh nạp
  const [amountInput, setAmountInput] = useState<string>("10000");
  const [showConfirmModal, setShowConfirmModal] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [cancelling, setCancelling] = useState<boolean>(false);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [activeTopup, setActiveTopup] =
    useState<ICreateWalletTopupResponse | null>(null);
  const [qrFallback, setQrFallback] = useState<boolean>(false);

  // Cấu hình hóa đơn VAT (tùy chọn)
  const [showInvoiceConfig, setShowInvoiceConfig] = useState<boolean>(false);
  const [invoiceInfo, setInvoiceInfo] = useState<IWalletTopupInvoiceInfo>({
    buyerName: "",
    taxCode: "",
    address: "",
    email: "",
  });

  // Lịch sử lệnh nạp
  const [topups, setTopups] = useState<IWalletTopupItem[]>([]);
  const [topupPage, setTopupPage] = useState<number>(0);
  const [topupTotalPages, setTopupTotalPages] = useState<number>(0);
  const [topupTotalElements, setTopupTotalElements] = useState<number>(0);
  const [loadingTopups, setLoadingTopups] = useState<boolean>(false);

  // Biến động số dư
  const [transactions, setTransactions] = useState<IWalletTransactionItem[]>(
    []
  );
  const [txPage, setTxPage] = useState<number>(0);
  const [txTotalPages, setTxTotalPages] = useState<number>(0);
  const [txTotalElements, setTxTotalElements] = useState<number>(0);
  const [loadingTx, setLoadingTx] = useState<boolean>(false);

  const reloadingRef = useRef<boolean>(false);

  const notifyPaidAndReload = useCallback((code?: string) => {
    if (reloadingRef.current) return;
    reloadingRef.current = true;
    toast.success(
      code
        ? `Lệnh nạp ${code} đã thanh toán thành công! Số dư ví đã được cộng.`
        : "Thanh toán thành công! Số dư ví đã được cộng."
    );
    setTimeout(() => {
      window.location.reload();
    }, 1200);
  }, []);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    if (userInfo?.email && !invoiceInfo.email) {
      setInvoiceInfo((prev) => ({ ...prev, email: userInfo.email }));
    }
  }, [userInfo?.email]);

  const numericAmount = useMemo(() => {
    const parsed = Number(amountInput);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.floor(parsed);
  }, [amountInput]);

  const hasCustomInvoice = useMemo(() => {
    return Boolean(
      invoiceInfo.buyerName?.trim() || invoiceInfo.taxCode?.trim()
    );
  }, [invoiceInfo.buyerName, invoiceInfo.taxCode]);

  const fetchBalance = useCallback(async () => {
    if (!userId) return;
    setLoadingBalance(true);
    try {
      const res = await walletService.getBalance(userId);
      const nextBalance = res.balance ?? 0;
      setBalance(nextBalance);
      if (typeof window !== "undefined") {
        window.dispatchEvent(
          new CustomEvent("wallet:balance-updated", {
            detail: { balance: nextBalance },
          })
        );
      }
    } catch (err: any) {
      console.error("Failed to fetch wallet balance:", err);
    } finally {
      setLoadingBalance(false);
    }
  }, [userId]);

  const fetchTopups = useCallback(
    async (page = topupPage) => {
      if (!userId) return;
      setLoadingTopups(true);
      try {
        const res = await walletService.getTopups(
          userId,
          page,
          TOPUP_PAGE_SIZE
        );
        const items = res.content || [];
        setTopups(items);
        setTopupTotalPages(res.totalPages || 0);
        setTopupTotalElements(res.totalElements || 0);

        // Nếu lệnh đang mở QR đã chuyển sang paid/cancelled/expired thì đồng bộ trạng thái
        setActiveTopup((current) => {
          if (!current) return null;
          const matched = items.find((i) => i.id === current.id);
          if (matched && matched.status !== current.status) {
            if (matched.status === "paid") {
              notifyPaidAndReload(matched.code);
            }
            return { ...current, status: matched.status };
          }
          return current;
        });
      } catch (err: any) {
        console.error("Failed to fetch wallet topups:", err);
      } finally {
        setLoadingTopups(false);
      }
    },
    [userId, topupPage, notifyPaidAndReload]
  );

  const fetchTransactions = useCallback(
    async (page = txPage) => {
      if (!userId) return;
      setLoadingTx(true);
      try {
        const res = await walletService.getTransactions(
          userId,
          page,
          TX_PAGE_SIZE
        );
        setTransactions(res.content || []);
        setTxTotalPages(res.totalPages || 0);
        setTxTotalElements(res.totalElements || 0);
      } catch (err: any) {
        console.error("Failed to fetch wallet transactions:", err);
      } finally {
        setLoadingTx(false);
      }
    },
    [userId, txPage]
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchBalance(),
      fetchTopups(topupPage),
      fetchTransactions(txPage),
    ]);
  }, [fetchBalance, fetchTopups, fetchTransactions, topupPage, txPage]);

  const syncPendingAndRefresh = useCallback(
    async (explicitTopupId?: number, showToast = false) => {
      if (!userId) return;
      if (showToast) setSyncing(true);
      try {
        const targetIds: number[] = [];
        if (explicitTopupId) {
          targetIds.push(explicitTopupId);
        } else {
          if (activeTopup?.status === "pending") {
            targetIds.push(activeTopup.id);
          }
          for (const item of topups) {
            if (item.status === "pending" && !targetIds.includes(item.id)) {
              targetIds.push(item.id);
            }
          }
        }

        let paidCode: string | null = null;
        for (const id of targetIds.slice(0, 3)) {
          try {
            const synced = await walletService.syncTopup(userId, id);
            if (synced.status === "paid") {
              paidCode = synced.code;
            }
          } catch {
            // Bỏ qua nếu backend chưa restart hoặc PayOS tạm lỗi
          }
        }

        await refreshAll();

        if (paidCode) {
          notifyPaidAndReload(paidCode);
        } else if (showToast) {
          toast.info("Chưa ghi nhận giao dịch mới từ PayOS. Vui lòng thử lại sau vài giây.");
        }
      } finally {
        if (showToast) setSyncing(false);
      }
    },
    [userId, activeTopup, topups, refreshAll, notifyPaidAndReload]
  );

  useEffect(() => {
    if (!mounted || !userId) return;
    fetchBalance();
  }, [mounted, userId, fetchBalance]);

  useEffect(() => {
    if (!mounted || !userId) return;
    fetchTopups(topupPage);
  }, [mounted, userId, topupPage, fetchTopups]);

  useEffect(() => {
    if (!mounted || !userId) return;
    fetchTransactions(txPage);
  }, [mounted, userId, txPage, fetchTransactions]);

  // Tự động đối soát PayOS mỗi 5 giây khi đang có lệnh nạp chờ thanh toán
  const hasPendingTopup = useMemo(
    () =>
      activeTopup?.status === "pending" ||
      topups.some((item) => item.status === "pending"),
    [activeTopup, topups]
  );

  useEffect(() => {
    if (!mounted || !userId || !hasPendingTopup) return;
    const timer = setInterval(() => {
      syncPendingAndRefresh();
    }, 5000);
    return () => clearInterval(timer);
  }, [mounted, userId, hasPendingTopup, syncPendingAndRefresh]);

  // Bấm "Tạo lệnh nạp" -> mở Modal xác nhận thông tin xuất hóa đơn (như hình 1)
  const handleOpenConfirmModal = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) {
      toast.warning("Vui lòng đăng nhập để tạo lệnh nạp tiền.");
      return;
    }
    if (numericAmount < MIN_TOPUP_AMOUNT) {
      toast.error(`Số tiền nạp tối thiểu là ${formatVnd(MIN_TOPUP_AMOUNT)}.`);
      return;
    }
    setShowConfirmModal(true);
  };

  // Bấm "Xác nhận & tạo lệnh nạp" trong Modal -> gọi API tạo lệnh & hiển thị khung QR
  const handleConfirmCreateTopup = async () => {
    if (!userId) return;
    setSubmitting(true);
    try {
      const payload: {
        amount: number;
        invoiceInfo?: IWalletTopupInvoiceInfo;
      } = {
        amount: numericAmount,
      };
      if (hasCustomInvoice) {
        payload.invoiceInfo = {
          buyerName: invoiceInfo.buyerName?.trim() || undefined,
          taxCode: invoiceInfo.taxCode?.trim() || undefined,
          address: invoiceInfo.address?.trim() || undefined,
          email: invoiceInfo.email?.trim() || userInfo?.email || undefined,
        };
      }

      const created = await walletService.createTopup(userId, payload);
      setQrFallback(false);
      setActiveTopup(created);
      setShowConfirmModal(false);
      toast.success(
        `Đã tạo lệnh nạp ${created.code}. Quét mã QR bên dưới để thanh toán.`
      );
      setTopupPage(0);
      await fetchTopups(0);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message ||
        "Không thể tạo lệnh nạp tiền. Vui lòng thử lại.";
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleCancelActiveTopup = async () => {
    if (!userId || !activeTopup) return;
    setCancelling(true);
    try {
      await walletService.cancelTopup(userId, activeTopup.id);
      toast.info(`Đã hủy lệnh nạp ${activeTopup.code}.`);
      setActiveTopup(null);
      await fetchTopups(topupPage);
    } catch (err: any) {
      const msg =
        err?.response?.data?.message || "Không thể hủy lệnh nạp này.";
      toast.error(msg);
    } finally {
      setCancelling(false);
    }
  };

  const handleCopy = async (text: string, label = "nội dung") => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success(`Đã sao chép ${label}: ${text}`);
    } catch {
      toast.info(text);
    }
  };

  const handleDownloadQr = async (url: string, code: string) => {
    try {
      const res = await fetch(url);
      const blob = await res.blob();
      const blobUrl = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = blobUrl;
      a.download = `QR-${code}.png`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(blobUrl);
    } catch {
      window.open(url, "_blank", "noopener,noreferrer");
    }
  };

  if (!mounted) {
    return null;
  }

  const activeDetails = activeTopup ? extractPayosDetails(activeTopup) : null;

  const activeQrUrl = activeTopup
    ? qrFallback && activeTopup.qrCode
      ? `https://api.qrserver.com/v1/create-qr-code/?size=240x240&data=${encodeURIComponent(
          activeTopup.qrCode
        )}`
      : buildQrImageUrl(activeTopup)
    : null;

  return (
    <>
      <Head>
        <title>Ví &amp; Nạp tiền | BanMacbook</title>
      </Head>

      <div className="min-h-[75vh] bg-palette-fill px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <div className="mx-auto w-full max-w-[110rem]">
          {/* Page Header */}
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-slate-900 dark:text-slate-100">
                Ví &amp; Nạp tiền
              </h1>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Nhập số tiền → tạo lệnh nạp có mã riêng → chuyển khoản. Ví tự
                cộng khi tiền vào.
              </p>
            </div>
            {userId && (
              <button
                type="button"
                onClick={() => syncPendingAndRefresh(undefined, true)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3.5 py-2 text-xs font-medium text-slate-600 dark:text-slate-300 shadow-sm transition-colors hover:border-slate-300 dark:hover:border-slate-600 hover:text-slate-900 dark:hover:text-white"
              >
                <HiOutlineRefresh
                  className={`h-4 w-4 ${
                    loadingBalance || loadingTopups || loadingTx || syncing
                      ? "animate-spin text-[#2563eb] dark:text-blue-400"
                      : ""
                  }`}
                />
                Làm mới
              </button>
            )}
          </div>

          {!userId ? (
            /* Trạng thái chưa đăng nhập */
            <div className="mt-6 rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800 p-8 text-center shadow-[0_1px_3px_rgba(13,27,52,.05),0_1px_2px_rgba(13,27,52,.04)]">
              <div
                className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl text-white"
                style={BRAND_GRADIENT_STYLE}
              >
                <HiOutlineCreditCard className="h-6 w-6" />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-900 dark:text-slate-100">
                Đăng nhập để sử dụng Ví &amp; Nạp tiền
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Vui lòng đăng nhập tài khoản để xem số dư, tạo lệnh nạp PayOS và
                theo dõi biến động số dư.
              </p>
              <Link href="/login">
                <a
                  className="mt-5 inline-flex h-10 items-center justify-center rounded-xl px-5 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,.5)] transition-all hover:-translate-y-px"
                  style={BRAND_GRADIENT_STYLE}
                >
                  Đăng nhập ngay
                </a>
              </Link>
            </div>
          ) : (
            <>
              {/* Top 2-Column Section (1:2 ratio grid) */}
              <div className="mt-6 grid grid-cols-1 gap-5 lg:grid-cols-3">
                {/* Left Card — Balance Card */}
                <div
                  className="relative overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-700/60 p-6 text-white shadow-[0_1px_3px_rgba(13,27,52,.05),0_1px_2px_rgba(13,27,52,.04)] lg:col-span-1 flex flex-col justify-between min-h-[260px]"
                  style={BRAND_GRADIENT_STYLE}
                >
                  <div
                    className="pointer-events-none absolute -right-12 -top-12 h-44 w-44 rounded-full bg-white/15 blur-2xl"
                    aria-hidden="true"
                  />
                  <div
                    className="pointer-events-none absolute -bottom-16 -left-10 h-48 w-48 rounded-full bg-cyan-300/20 blur-2xl"
                    aria-hidden="true"
                  />

                  <div className="relative">
                    <p className="text-sm text-white/85">Số dư hiện tại</p>
                    <p className="mt-2 text-4xl font-semibold tabular-nums tracking-tight">
                      {loadingBalance ? "..." : formatVnd(balance)}
                    </p>
                  </div>

                  <p className="relative mt-6 text-xs text-white/75">
                    Tự cập nhật sau khi chuyển khoản (1–2 phút).
                  </p>
                </div>

                {/* Right Card — Create Deposit Order */}
                <div className="rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800 p-6 shadow-[0_1px_3px_rgba(13,27,52,.05),0_1px_2px_rgba(13,27,52,.04)] lg:col-span-2">
                  <h2 className="font-semibold text-slate-900 dark:text-slate-100">
                    Tạo lệnh nạp tiền
                  </h2>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                    Nhập đúng số tiền muốn nạp — mỗi lệnh có một mã riêng và sẽ
                    xuất một hóa đơn.
                  </p>

                  {/* Amber VAT Notice Banner */}
                  <div className="mt-3 rounded-xl border border-amber-300 dark:border-amber-500/40 bg-amber-50 dark:bg-amber-900/25 px-3.5 py-2.5 text-sm leading-relaxed text-amber-800 dark:text-amber-200">
                    {hasCustomInvoice ? (
                      <p>
                        <HiOutlineCheckCircle className="mr-1 inline h-4 w-4 text-emerald-600 dark:text-emerald-400 align-text-bottom" />
                        Hóa đơn VAT sẽ xuất cho{" "}
                        <strong className="font-semibold">
                          {invoiceInfo.buyerName || "Đơn vị đã cấu hình"}
                        </strong>
                        {invoiceInfo.taxCode ? (
                          <>
                            {" "}
                            (MST:{" "}
                            <strong className="font-semibold">
                              {invoiceInfo.taxCode}
                            </strong>
                            )
                          </>
                        ) : null}
                        .{" "}
                        <button
                          type="button"
                          onClick={() => setShowInvoiceConfig((v) => !v)}
                          className="font-semibold underline hover:text-amber-900 dark:hover:text-amber-100"
                        >
                          {showInvoiceConfig ? "Thu gọn" : "Chỉnh sửa"}
                        </button>
                      </p>
                    ) : (
                      <p>
                        <HiOutlineExclamation className="mr-1 inline h-4 w-4 text-amber-600 dark:text-amber-400 align-text-bottom" />
                        Hóa đơn VAT sẽ xuất dạng{" "}
                        <strong className="font-semibold">khách lẻ</strong>{" "}
                        (không có thông tin công ty). Cần hóa đơn{" "}
                        <strong className="font-semibold">
                          công ty/cá nhân
                        </strong>
                        ? Hãy{" "}
                        <button
                          type="button"
                          onClick={() => setShowInvoiceConfig((v) => !v)}
                          className="font-semibold underline hover:text-amber-900 dark:hover:text-amber-100"
                        >
                          Cấu hình thông tin hóa đơn
                        </button>{" "}
                        <strong className="font-semibold">TRƯỚC KHI nạp</strong>{" "}
                        — hóa đơn phát hành tự động và{" "}
                        <strong className="font-semibold">
                          không sửa được
                        </strong>{" "}
                        sau đó.
                      </p>
                    )}
                    <p className="mt-1 text-xs">
                      Hóa đơn gửi tới{" "}
                      <strong className="font-semibold">
                        {invoiceInfo.email ||
                          userInfo?.email ||
                          "email tài khoản"}
                      </strong>
                    </p>
                  </div>

                  {/* Collapsible VAT Config Form */}
                  {showInvoiceConfig && (
                    <div className="mt-3 grid grid-cols-1 gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/80 dark:bg-slate-900/60 p-3.5 sm:grid-cols-2">
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Tên công ty / Người mua
                        </label>
                        <input
                          type="text"
                          value={invoiceInfo.buyerName || ""}
                          onChange={(e) =>
                            setInvoiceInfo((prev) => ({
                              ...prev,
                              buyerName: e.target.value,
                            }))
                          }
                          placeholder="VD: Công ty TNHH ABC"
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Mã số thuế
                        </label>
                        <input
                          type="text"
                          value={invoiceInfo.taxCode || ""}
                          onChange={(e) =>
                            setInvoiceInfo((prev) => ({
                              ...prev,
                              taxCode: e.target.value,
                            }))
                          }
                          placeholder="VD: 0101234567"
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Địa chỉ xuất hóa đơn
                        </label>
                        <input
                          type="text"
                          value={invoiceInfo.address || ""}
                          onChange={(e) =>
                            setInvoiceInfo((prev) => ({
                              ...prev,
                              address: e.target.value,
                            }))
                          }
                          placeholder="Số nhà, đường, quận/huyện, tỉnh/TP"
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Email nhận hóa đơn
                        </label>
                        <input
                          type="email"
                          value={invoiceInfo.email || ""}
                          onChange={(e) =>
                            setInvoiceInfo((prev) => ({
                              ...prev,
                              email: e.target.value,
                            }))
                          }
                          placeholder="ketoan@company.vn"
                          className="mt-1 h-9 w-full rounded-lg border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/20"
                        />
                      </div>
                      <div className="sm:col-span-2 flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setInvoiceInfo({
                              buyerName: "",
                              taxCode: "",
                              address: "",
                              email: userInfo?.email || "",
                            });
                            setShowInvoiceConfig(false);
                          }}
                          className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-700"
                        >
                          Dùng khách lẻ
                        </button>
                        <button
                          type="button"
                          onClick={() => setShowInvoiceConfig(false)}
                          className="rounded-lg bg-[#2563eb] px-3 py-1.5 text-xs font-semibold text-white hover:bg-blue-700"
                        >
                          Lưu thông tin
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Quick-Amount Chips: 10k, 20k, 30k, 50k */}
                  <div className="mt-4 flex flex-wrap gap-2">
                    {QUICK_AMOUNTS.map((preset) => {
                      const isActive = numericAmount === preset;
                      return (
                        <button
                          key={preset}
                          type="button"
                          onClick={() => setAmountInput(String(preset))}
                          className={`rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors tabular-nums ${
                            isActive
                              ? "border-[#2563eb] dark:border-blue-500 bg-[#2563eb]/10 dark:bg-blue-500/20 text-[#2563eb] dark:text-blue-300"
                              : "border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-500"
                          }`}
                        >
                          {formatVnd(preset)}
                        </button>
                      );
                    })}
                  </div>

                  {/* Amount Input + Primary CTA Row */}
                  <form
                    onSubmit={handleOpenConfirmModal}
                    className="mt-3 flex items-center gap-2.5"
                  >
                    <input
                      type="number"
                      min={MIN_TOPUP_AMOUNT}
                      step={1000}
                      aria-label="Số tiền vào ví (đ)"
                      value={amountInput}
                      onChange={(e) => setAmountInput(e.target.value)}
                      placeholder="Số tiền vào ví (đ)"
                      className="h-10 w-full min-w-0 flex-1 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900/70 px-3.5 text-sm text-slate-900 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-500 tabular-nums transition-colors focus:border-[#2563eb] focus:outline-none focus:ring-2 focus:ring-[#2563eb]/25 sm:max-w-xs"
                    />
                    <button
                      type="submit"
                      disabled={submitting || numericAmount < MIN_TOPUP_AMOUNT}
                      className="inline-flex h-10 flex-none items-center justify-center gap-2 whitespace-nowrap rounded-xl px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,.5)] transition-all duration-150 hover:-translate-y-px hover:shadow-[0_10px_22px_-6px_rgba(37,99,235,.6)] active:translate-y-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2563eb] focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50"
                      style={BRAND_GRADIENT_STYLE}
                    >
                      Tạo lệnh nạp
                    </button>
                  </form>

                  {/* Min Amount Hint */}
                  <p className="mt-1.5 text-xs text-slate-400 dark:text-slate-500">
                    Nạp tối thiểu {formatVnd(MIN_TOPUP_AMOUNT)} mỗi lệnh.
                  </p>

                  {/* Summary Breakdown Box */}
                  <div className="mt-3 max-w-xs space-y-1 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/60 p-3 text-sm">
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Vào ví</span>
                      <span className="tabular-nums text-slate-900 dark:text-slate-100">
                        {formatVnd(numericAmount)}
                      </span>
                    </div>
                    <div className="flex justify-between text-slate-600 dark:text-slate-400">
                      <span>Phí giao dịch</span>
                      <span className="tabular-nums text-slate-900 dark:text-slate-100">0đ</span>
                    </div>
                    <div className="flex justify-between border-t border-slate-200 dark:border-slate-700 pt-1 font-semibold text-slate-900 dark:text-slate-100">
                      <span>Cần chuyển khoản</span>
                      <span className="tabular-nums text-[#2563eb] dark:text-blue-400">
                        {formatVnd(numericAmount)}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Active Topup QR Payment Panel — đặt ngay dưới 2 card trên & trên Biến động số dư (giống hình mẫu) */}
              {activeTopup && (
                <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-[0_1px_3px_rgba(13,27,52,.05),0_1px_2px_rgba(13,27,52,.04)]">
                  {/* Card Header */}
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-700/80 px-6 py-4">
                    <div className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Lệnh nạp{" "}
                      <span className="tabular-nums">
                        {formatVnd(activeTopup.amountVnd)}
                      </span>{" "}
                      vào ví{" "}
                      <span className="mx-1 text-slate-300 dark:text-slate-600">·</span>
                      {activeTopup.status === "paid" ? (
                        <span className="text-emerald-600 dark:text-emerald-400">đã thanh toán</span>
                      ) : activeTopup.status === "cancelled" ? (
                        <span className="text-slate-500 dark:text-slate-400">đã hủy</span>
                      ) : activeTopup.status === "expired" ? (
                        <span className="text-rose-600 dark:text-rose-400">hết hạn</span>
                      ) : (
                        <span className="text-amber-600 dark:text-amber-400">chờ thanh toán</span>
                      )}
                    </div>

                    {activeTopup.status === "pending" ? (
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          disabled={syncing}
                          onClick={() =>
                            syncPendingAndRefresh(activeTopup.id, true)
                          }
                          className="inline-flex items-center gap-1 rounded-lg border border-[#2563eb]/30 dark:border-blue-500/40 bg-[#2563eb]/10 dark:bg-blue-500/20 px-2.5 py-1 text-xs font-semibold text-[#2563eb] dark:text-blue-300 transition-colors hover:bg-[#2563eb]/15 dark:hover:bg-blue-500/30 disabled:opacity-50"
                        >
                          <HiOutlineRefresh
                            className={`h-3.5 w-3.5 ${
                              syncing ? "animate-spin" : ""
                            }`}
                          />
                          {syncing ? "Đang kiểm tra..." : "Tôi đã chuyển khoản"}
                        </button>
                        <button
                          type="button"
                          disabled={cancelling}
                          onClick={handleCancelActiveTopup}
                          className="text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors hover:text-rose-600 dark:hover:text-rose-400 disabled:opacity-50"
                        >
                          {cancelling ? "Đang hủy..." : "Hủy lệnh"}
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setActiveTopup(null)}
                        className="text-xs font-medium text-slate-500 dark:text-slate-400 transition-colors hover:text-slate-900 dark:hover:text-white"
                      >
                        Đóng
                      </button>
                    )}
                  </div>

                  {/* Card Body: 2 Columns (QR Left + Bank Info Right) */}
                  <div className="p-6">
                    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
                      {/* Left Column: VietQR */}
                      <div className="flex flex-col items-center justify-center rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900/50 p-6 text-center">
                        {activeQrUrl ? (
                          <div className="rounded-xl bg-white p-2 shadow-sm">
                            <img
                              src={activeQrUrl}
                              alt={`Mã QR nạp tiền ${activeTopup.code}`}
                              onError={() => {
                                if (!qrFallback) setQrFallback(true);
                              }}
                              className="h-60 w-auto max-w-full rounded-lg object-contain"
                            />
                          </div>
                        ) : (
                          <div className="flex h-52 w-52 items-center justify-center rounded-xl bg-slate-50 dark:bg-slate-800 text-xs text-slate-400 dark:text-slate-500">
                            Không có ảnh QR
                          </div>
                        )}

                        <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-slate-100">
                          Quét mã QR để chuyển nhanh
                        </p>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                          App ngân hàng tự điền số tiền + nội dung
                        </p>

                        {activeQrUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              handleDownloadQr(activeQrUrl, activeTopup.code)
                            }
                            className="mt-3 inline-flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 transition-colors hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-700"
                          >
                            <HiOutlineDownload className="h-3.5 w-3.5" />
                            Tải mã QR
                          </button>
                        )}
                      </div>

                      {/* Right Column: Bank Transfer Details */}
                      <div className="flex flex-col justify-between">
                        <div>
                          <div className="rounded-xl border border-slate-200/80 dark:border-slate-700 bg-white dark:bg-slate-900/50 p-4 space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-4">
                              <span className="text-slate-500 dark:text-slate-400">Ngân hàng</span>
                              <span className="font-semibold text-slate-900 dark:text-slate-100">
                                {resolveBankName(activeDetails?.bin)}
                              </span>
                            </div>

                            {activeDetails?.accountNumber && (
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400">
                                  Số tài khoản
                                </span>
                                <div className="flex items-center gap-2">
                                  <span className="font-mono font-semibold text-slate-900 dark:text-slate-100">
                                    {activeDetails.accountNumber}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy(
                                        activeDetails.accountNumber || "",
                                        "số tài khoản"
                                      )
                                    }
                                    className="text-xs font-medium text-slate-400 dark:text-slate-500 hover:text-[#2563eb] dark:hover:text-blue-400"
                                  >
                                    chép
                                  </button>
                                </div>
                              </div>
                            )}

                            {activeDetails?.accountName && (
                              <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400">
                                  Chủ tài khoản
                                </span>
                                <span className="text-right font-semibold uppercase text-slate-900 dark:text-slate-100">
                                  {activeDetails.accountName}
                                </span>
                              </div>
                            )}

                            <div className="flex items-start justify-between gap-4 border-t border-slate-100 dark:border-slate-700/80 pt-3">
                              <span className="font-medium text-slate-700 dark:text-slate-200">
                                Số tiền cần chuyển
                              </span>
                              <div className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <span className="text-lg font-bold tabular-nums text-[#2563eb] dark:text-blue-400">
                                    {formatVnd(activeTopup.amountVnd)}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleCopy(
                                        String(activeTopup.amountVnd),
                                        "số tiền"
                                      )
                                    }
                                    className="text-xs font-medium text-slate-400 dark:text-slate-500 hover:text-[#2563eb] dark:hover:text-blue-400"
                                  >
                                    chép
                                  </button>
                                </div>
                                <p className="text-[11px] text-slate-400 dark:text-slate-500">
                                  Cộng đủ {formatVnd(activeTopup.amountVnd)} vào
                                  ví (miễn phí)
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Dashed Transfer Content Box */}
                          <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border-2 border-dashed border-[#2563eb]/45 dark:border-blue-500/50 bg-blue-50/40 dark:bg-blue-900/25 px-4 py-3.5">
                            <div className="min-w-0">
                              <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                NỘI DUNG CHUYỂN KHOẢN (BẮT BUỘC)
                              </p>
                              <p className="mt-1 truncate font-mono text-base font-bold text-[#2563eb] dark:text-blue-400">
                                {activeDetails?.description ||
                                  `Nap vi ${activeTopup.code}`}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                handleCopy(
                                  activeDetails?.description ||
                                    `Nap vi ${activeTopup.code}`,
                                  "nội dung chuyển khoản"
                                )
                              }
                              className="shrink-0 rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 shadow-sm transition-colors hover:border-[#2563eb] dark:hover:border-blue-400 hover:text-[#2563eb] dark:hover:text-blue-400"
                            >
                              Sao chép
                            </button>
                          </div>
                        </div>

                        <p className="mt-3 text-xs text-slate-500 dark:text-slate-400">
                          Hết hạn{" "}
                          <span className="font-medium text-slate-700 dark:text-slate-200">
                            {formatDateTime(activeTopup.expiredDate)}
                          </span>
                          . Chuyển{" "}
                          <strong className="font-semibold text-slate-700 dark:text-slate-200">
                            đúng số tiền + đúng nội dung
                          </strong>{" "}
                          để ví tự cộng (1–2 phút).
                        </p>
                      </div>
                    </div>

                    {/* HOẶC + PayOS Gateway Bar */}
                    {activeTopup.checkoutUrl && (
                      <>
                        <div className="relative my-5 flex items-center justify-center">
                          <div className="w-full border-t border-slate-200 dark:border-slate-700" />
                          <span className="absolute bg-white dark:bg-slate-800 px-3 text-[11px] font-medium uppercase tracking-wider text-slate-400 dark:text-slate-500">
                            HOẶC
                          </span>
                        </div>

                        <a
                          href={activeTopup.checkoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/50 px-4 py-3.5 transition-colors hover:border-[#2563eb]/40 dark:hover:border-blue-500/50 hover:bg-blue-50/30 dark:hover:bg-blue-900/25"
                        >
                          <div>
                            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                              Thanh toán qua trang PayOS
                            </p>
                            <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                              Mở trang thanh toán PayOS trực tiếp — tiền vào ví
                              ngay khi chuyển khoản xong.
                            </p>
                          </div>
                          <span className="inline-flex items-center gap-1 text-sm font-semibold text-[#2563eb] dark:text-blue-400">
                            PayOS
                            <HiOutlineChevronRight className="h-4 w-4" />
                          </span>
                        </a>
                      </>
                    )}
                  </div>
                </section>
              )}

              {/* Bottom Section — Biến động số dư */}
              <section className="mt-8">
                <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                  Biến động số dư{" "}
                  {txTotalElements > 0 && (
                    <span className="font-normal text-slate-400 dark:text-slate-500">
                      ({txTotalElements})
                    </span>
                  )}
                </h2>

                <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-[0_1px_3px_rgba(13,27,52,.05),0_1px_2px_rgba(13,27,52,.04)]">
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                          <th className="px-4 py-3">THỜI GIAN</th>
                          <th className="px-4 py-3">LOẠI</th>
                          <th className="px-4 py-3">NỘI DUNG</th>
                          <th className="px-4 py-3">CHỨNG TỪ</th>
                          <th className="px-4 py-3 text-right">SỐ TIỀN</th>
                          <th className="px-4 py-3 text-right">SỐ DƯ</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                        {loadingTx && transactions.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-10 text-center text-slate-400 dark:text-slate-500"
                            >
                              Đang tải biến động số dư...
                            </td>
                          </tr>
                        ) : transactions.length === 0 ? (
                          <tr>
                            <td
                              colSpan={6}
                              className="px-4 py-10 text-center text-slate-400 dark:text-slate-500"
                            >
                              Chưa có giao dịch.
                            </td>
                          </tr>
                        ) : (
                          transactions.map((tx) => {
                            const typeMeta =
                              TX_TYPE_META[tx.type] || TX_TYPE_META.adjust;
                            const isPositive = tx.amount >= 0;
                            return (
                              <tr
                                key={tx.id}
                                className="hover:bg-slate-50/70 dark:hover:bg-slate-700/40 transition-colors"
                              >
                                <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                  {formatDateTime(tx.createdDate)}
                                </td>
                                <td className="px-4 py-3 whitespace-nowrap">
                                  <span
                                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ${typeMeta.className}`}
                                  >
                                    {typeMeta.label}
                                  </span>
                                </td>
                                <td className="px-4 py-3 text-slate-700 dark:text-slate-200">
                                  {tx.description || "—"}
                                </td>
                                <td className="px-4 py-3 font-mono text-xs text-slate-600 dark:text-slate-300">
                                  {tx.refCode || "—"}
                                </td>
                                <td
                                  className={`px-4 py-3 text-right font-semibold tabular-nums whitespace-nowrap ${
                                    isPositive
                                      ? "text-emerald-600 dark:text-emerald-400"
                                      : "text-rose-600 dark:text-rose-400"
                                  }`}
                                >
                                  {isPositive ? "+" : ""}
                                  {formatVnd(tx.amount)}
                                </td>
                                <td className="px-4 py-3 text-right font-medium tabular-nums text-slate-900 dark:text-slate-100 whitespace-nowrap">
                                  {formatVnd(tx.balanceAfter)}
                                </td>
                              </tr>
                            );
                          })
                        )}
                      </tbody>
                    </table>
                  </div>

                  {txTotalPages > 1 && (
                    <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/50 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                      <span>
                        Trang {txPage + 1} / {txTotalPages}
                      </span>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          disabled={txPage <= 0}
                          onClick={() => setTxPage((p) => Math.max(0, p - 1))}
                          className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1 font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500 disabled:opacity-40"
                        >
                          Trước
                        </button>
                        <button
                          type="button"
                          disabled={txPage + 1 >= txTotalPages}
                          onClick={() => setTxPage((p) => p + 1)}
                          className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1 font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500 disabled:opacity-40"
                        >
                          Sau
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </section>

              {/* Lịch sử lệnh nạp */}
              {(topups.length > 0 || loadingTopups) && (
                <section className="mt-8">
                  <div className="flex items-center justify-between">
                    <h2 className="text-sm font-semibold text-slate-700 dark:text-slate-200">
                      Lịch sử lệnh nạp{" "}
                      {topupTotalElements > 0 && (
                        <span className="font-normal text-slate-400 dark:text-slate-500">
                          ({topupTotalElements})
                        </span>
                      )}
                    </h2>
                  </div>

                  <div className="mt-3 overflow-hidden rounded-2xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800 shadow-[0_1px_3px_rgba(13,27,52,.05),0_1px_2px_rgba(13,27,52,.04)]">
                    <div className="overflow-x-auto">
                      <table className="w-full text-sm">
                        <thead>
                          <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900/70 text-left text-xs font-medium uppercase tracking-wide text-slate-500 dark:text-slate-400">
                            <th className="px-4 py-3">MÃ LỆNH</th>
                            <th className="px-4 py-3">THỜI GIAN</th>
                            <th className="px-4 py-3 text-right">YÊU CẦU</th>
                            <th className="px-4 py-3 text-right">ĐÃ NHẬN</th>
                            <th className="px-4 py-3">TRẠNG THÁI</th>
                            <th className="px-4 py-3 text-right">THAO TÁC</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100 dark:divide-slate-700/70">
                          {loadingTopups && topups.length === 0 ? (
                            <tr>
                              <td
                                colSpan={6}
                                className="px-4 py-8 text-center text-slate-400 dark:text-slate-500"
                              >
                                Đang tải lịch sử lệnh nạp...
                              </td>
                            </tr>
                          ) : (
                            topups.map((item) => {
                              const statusMeta =
                                TOPUP_STATUS_META[item.status] ||
                                TOPUP_STATUS_META.pending;
                              return (
                                <tr
                                  key={item.id}
                                  className="hover:bg-slate-50/70 dark:hover:bg-slate-700/40 transition-colors"
                                >
                                  <td className="px-4 py-3 font-mono font-medium text-slate-900 dark:text-slate-100">
                                    {item.code}
                                  </td>
                                  <td className="px-4 py-3 text-slate-500 dark:text-slate-400 whitespace-nowrap">
                                    {formatDateTime(item.createdDate)}
                                  </td>
                                  <td className="px-4 py-3 text-right tabular-nums font-medium text-slate-900 dark:text-slate-100">
                                    {formatVnd(item.amountVnd)}
                                  </td>
                                  <td className="px-4 py-3 text-right tabular-nums text-slate-700 dark:text-slate-200">
                                    {item.receivedAmountVnd != null
                                      ? formatVnd(item.receivedAmountVnd)
                                      : "—"}
                                  </td>
                                  <td className="px-4 py-3 whitespace-nowrap">
                                    <span
                                      className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-medium ${statusMeta.className}`}
                                    >
                                      {item.status === "paid" && (
                                        <HiOutlineCheckCircle className="h-3.5 w-3.5" />
                                      )}
                                      {item.status === "pending" && (
                                        <HiOutlineClock className="h-3.5 w-3.5" />
                                      )}
                                      {(item.status === "cancelled" ||
                                        item.status === "expired") && (
                                        <HiOutlineXCircle className="h-3.5 w-3.5" />
                                      )}
                                      {statusMeta.label}
                                    </span>
                                  </td>
                                  <td className="px-4 py-3 text-right whitespace-nowrap">
                                    {item.status === "pending" &&
                                    item.checkoutUrl ? (
                                      <a
                                        href={item.checkoutUrl}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 rounded-lg border border-[#2563eb]/30 dark:border-blue-500/40 bg-[#2563eb]/10 dark:bg-blue-500/20 px-2.5 py-1 text-xs font-semibold text-[#2563eb] dark:text-blue-300 transition-colors hover:bg-[#2563eb]/15 dark:hover:bg-blue-500/30"
                                      >
                                        Thanh toán
                                        <HiOutlineExternalLink className="h-3.5 w-3.5" />
                                      </a>
                                    ) : (
                                      <span className="text-xs text-slate-400 dark:text-slate-500">
                                        {item.payosReference || "—"}
                                      </span>
                                    )}
                                  </td>
                                </tr>
                              );
                            })
                          )}
                        </tbody>
                      </table>
                    </div>

                    {topupTotalPages > 1 && (
                      <div className="flex items-center justify-between border-t border-slate-100 dark:border-slate-700/80 bg-slate-50/60 dark:bg-slate-900/50 px-4 py-2.5 text-xs text-slate-600 dark:text-slate-300">
                        <span>
                          Trang {topupPage + 1} / {topupTotalPages}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={topupPage <= 0}
                            onClick={() =>
                              setTopupPage((p) => Math.max(0, p - 1))
                            }
                            className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1 font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500 disabled:opacity-40"
                          >
                            Trước
                          </button>
                          <button
                            type="button"
                            disabled={topupPage + 1 >= topupTotalPages}
                            onClick={() => setTopupPage((p) => p + 1)}
                            className="rounded-lg border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-800 px-3 py-1 font-medium text-slate-700 dark:text-slate-200 hover:border-slate-300 dark:hover:border-slate-500 disabled:opacity-40"
                          >
                            Sau
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </section>
              )}
            </>
          )}
        </div>
      </div>

      {/* Modal: Xác nhận thông tin xuất hóa đơn (giống 100% hình mẫu) */}
      {showConfirmModal && (
        <div
          className="fixed inset-0 z-[1100] flex items-center justify-center bg-slate-900/45 dark:bg-black/65 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-labelledby="wallet-confirm-modal-title"
          onClick={() => {
            if (!submitting) setShowConfirmModal(false);
          }}
        >
          <div
            className="w-full max-w-lg rounded-2xl bg-white dark:bg-slate-800 p-6 shadow-2xl border border-slate-200/80 dark:border-slate-700"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-center justify-between gap-3">
              <h3
                id="wallet-confirm-modal-title"
                className="text-base font-semibold text-slate-900 dark:text-slate-100"
              >
                Xác nhận thông tin xuất hóa đơn
              </h3>
              <button
                type="button"
                disabled={submitting}
                onClick={() => setShowConfirmModal(false)}
                aria-label="Đóng"
                className="rounded-lg p-1 text-slate-400 transition-colors hover:bg-slate-100 dark:hover:bg-slate-700 hover:text-slate-600 dark:hover:text-slate-200 disabled:opacity-50"
              >
                <HiOutlineX className="h-5 w-5" />
              </button>
            </div>

            {/* Summary sentence */}
            <p className="mt-4 text-sm text-slate-700 dark:text-slate-300">
              Bạn sắp nạp{" "}
              <strong className="font-semibold tabular-nums text-slate-900 dark:text-slate-100">
                {formatVnd(numericAmount)}
              </strong>{" "}
              vào ví.
            </p>

            {/* Amber VAT Info Box */}
            <div className="mt-3 rounded-xl border border-amber-200 dark:border-amber-500/40 bg-amber-50/80 dark:bg-amber-900/25 p-3.5 text-sm">
              <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                <HiOutlineDocumentText className="h-3.5 w-3.5 text-slate-500 dark:text-slate-400" />
                HÓA ĐƠN GTGT SẼ TỰ PHÁT HÀNH THEO
              </p>

              {hasCustomInvoice ? (
                <div className="mt-1.5 text-amber-900 dark:text-amber-200">
                  <p className="font-semibold">
                    {invoiceInfo.buyerName || "Đơn vị đã cấu hình"}
                  </p>
                  {invoiceInfo.taxCode && (
                    <p className="text-xs mt-0.5">
                      MST:{" "}
                      <span className="font-medium">{invoiceInfo.taxCode}</span>
                    </p>
                  )}
                  {invoiceInfo.address && (
                    <p className="text-xs mt-0.5 text-amber-800/90 dark:text-amber-300/90">
                      {invoiceInfo.address}
                    </p>
                  )}
                </div>
              ) : (
                <p className="mt-1.5 font-semibold text-amber-800 dark:text-amber-200">
                  Bán cho người tiêu dùng (khách lẻ — không có thông tin công
                  ty)
                </p>
              )}

              <div className="mt-2.5 border-t border-amber-200/70 dark:border-amber-800/50 pt-2 text-xs text-slate-600 dark:text-slate-300">
                Hóa đơn gửi tới:{" "}
                <strong className="font-semibold text-slate-900 dark:text-slate-100">
                  {invoiceInfo.email || userInfo?.email || "email tài khoản"}
                </strong>
              </div>
            </div>

            {/* Warning Note */}
            <p className="mt-3 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Hóa đơn phát hành{" "}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">tự động</strong>{" "}
              và{" "}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                KHÔNG sửa được
              </strong>{" "}
              sau đó. Nếu cần xuất theo công ty/cá nhân hoặc đổi email nhận hóa
              đơn, bấm{" "}
              <strong className="font-semibold text-slate-700 dark:text-slate-200">
                “Cấu hình lại”
              </strong>{" "}
              để chỉnh thông tin trước.
            </p>

            {/* Footer Actions */}
            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => {
                  setShowConfirmModal(false);
                  setShowInvoiceConfig(true);
                }}
                className="h-10 rounded-xl border border-slate-200 dark:border-slate-600 bg-white dark:bg-slate-700 px-4 text-sm font-medium text-slate-700 dark:text-slate-200 transition-colors hover:border-slate-300 dark:hover:border-slate-500 hover:bg-slate-50 dark:hover:bg-slate-600 disabled:opacity-50"
              >
                Cấu hình lại
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={handleConfirmCreateTopup}
                className="inline-flex h-10 items-center justify-center rounded-xl px-4 text-sm font-semibold text-white shadow-[0_6px_16px_-4px_rgba(37,99,235,.5)] transition-all hover:-translate-y-px hover:shadow-[0_10px_22px_-6px_rgba(37,99,235,.6)] disabled:pointer-events-none disabled:opacity-50"
                style={BRAND_GRADIENT_STYLE}
              >
                {submitting ? "Đang tạo..." : "Xác nhận & tạo lệnh nạp"}
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default WalletPage;
