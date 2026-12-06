import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  HiOutlineCheckCircle,
  HiOutlineCreditCard,
  HiOutlineExternalLink,
  HiOutlineLockClosed,
  HiOutlinePhone,
  HiOutlineRefresh,
  HiOutlineShoppingBag,
  HiOutlineX,
} from "react-icons/hi";
import { ITemplate } from "../../lib/types/template";
import { IUserInfoRootState } from "../../lib/types/user";
import {
  formatTemplatePrice,
  ITemplateOrderResponse,
  orderTemplate,
  resolveImageUrl,
  TemplatePaymentMethod,
} from "../../services/templateService";
import { walletService } from "../../services/walletService";
import { getError } from "../../utilities/error";

interface TemplateOrderModalProps {
  open: boolean;
  template: ITemplate;
  onClose: () => void;
  onSuccess?: (res: ITemplateOrderResponse) => void;
}

const USD_TO_VND = 25000;
const EUR_TO_VND = 27000;

const computeTemplatePriceVnd = (price?: number, currency = "USD"): number => {
  const num = Number(price || 0);
  if (!Number.isFinite(num) || num <= 0) return 0;
  const cur = (currency || "USD").trim().toUpperCase();
  if (cur === "VND") return Math.round(num);
  if (cur === "EUR") return Math.round(num * EUR_TO_VND);
  return Math.round(num * USD_TO_VND);
};

const formatVnd = (amount: number): string =>
  `${Math.round(amount).toLocaleString("vi-VN")}đ`;

const TemplateOrderModal: React.FC<TemplateOrderModalProps> = ({
  open,
  template,
  onClose,
  onSuccess,
}) => {
  const router = useRouter();
  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );
  const resolvedUserId = Number(userInfo?.id ?? userInfo?._id);
  const isLoggedIn = Boolean(
    userInfo && Number.isFinite(resolvedUserId) && resolvedUserId > 0
  );
  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(
    `/templates/${template.slug}?openOrder=1`
  )}`;

  const [paymentMethod, setPaymentMethod] =
    useState<TemplatePaymentMethod>("WALLET");
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const [loadingWallet, setLoadingWallet] = useState(false);

  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmWalletStep, setConfirmWalletStep] = useState(false);
  const [submittedOrder, setSubmittedOrder] =
    useState<ITemplateOrderResponse | null>(null);
  const [isScrolling, setIsScrolling] = useState(false);
  const scrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleModalScroll = useCallback(() => {
    setIsScrolling(true);
    if (scrollTimerRef.current) {
      clearTimeout(scrollTimerRef.current);
    }
    scrollTimerRef.current = setTimeout(() => {
      setIsScrolling(false);
    }, 800);
  }, []);

  useEffect(() => {
    return () => {
      if (scrollTimerRef.current) {
        clearTimeout(scrollTimerRef.current);
      }
    };
  }, []);

  const priceVnd = useMemo(
    () => computeTemplatePriceVnd(template.price, template.currency),
    [template.price, template.currency]
  );

  const fetchWalletBalance = useCallback(async () => {
    if (!isLoggedIn) return;
    setLoadingWallet(true);
    try {
      const res = await walletService.getBalance(resolvedUserId);
      setWalletBalance(res.balance ?? 0);
    } catch {
      setWalletBalance(0);
    } finally {
      setLoadingWallet(false);
    }
  }, [isLoggedIn, resolvedUserId]);

  useEffect(() => {
    if (!open) return;
    setPaymentMethod("WALLET");
    setPhone("");
    setCustomerName(userInfo?.name || "");
    setEmail(userInfo?.email || "");
    setNote("");
    setErrorMessage("");
    setConfirmWalletStep(false);
    setSubmittedOrder(null);
    if (isLoggedIn) {
      fetchWalletBalance();
    }
  }, [open, template.id, userInfo?.name, userInfo?.email, isLoggedIn, fetchWalletBalance]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !submitting) {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [open, submitting, onClose]);

  if (!open) return null;

  const priceLabel = formatTemplatePrice(template.price, template.currency);
  const coverSrc = resolveImageUrl(template.coverUrl);
  const isCurrencyNonVnd =
    (template.currency || "USD").trim().toUpperCase() !== "VND" && priceVnd > 0;
  const safeBalance = walletBalance ?? 0;
  const hasEnoughBalance = safeBalance >= priceVnd;
  const shortfallVnd = Math.max(0, priceVnd - safeBalance);

  const executeOrder = async () => {
    const trimmedPhone = phone.trim();
    const trimmedEmail = email.trim();

    try {
      setSubmitting(true);
      const res = await orderTemplate(template.id, {
        userId: resolvedUserId,
        phone: trimmedPhone || undefined,
        customerName: customerName.trim() || undefined,
        email: trimmedEmail || undefined,
        note: note.trim() || undefined,
        paymentMethod,
      });

      setConfirmWalletStep(false);
      setSubmittedOrder(res);
      if (paymentMethod === "WALLET") {
        if (typeof res.balanceAfter === "number") {
          setWalletBalance(res.balanceAfter);
          if (typeof window !== "undefined") {
            window.dispatchEvent(
              new CustomEvent("wallet:balance-updated", {
                detail: { balance: res.balanceAfter },
              })
            );
          }
        } else if (typeof window !== "undefined") {
          window.dispatchEvent(new CustomEvent("wallet:balance-updated"));
        }
        toast.success(res.message || "Thanh toán bằng ví thành công!");
      } else {
        toast.success("Đặt hàng thành công! Bên ZiShop sẽ liên hệ bạn sau.");
      }

      if (onSuccess) {
        onSuccess(res);
      }
    } catch (err) {
      const msg =
        getError(err) ||
        "Không thể gửi yêu cầu đặt hàng. Vui lòng thử lại sau.";
      setConfirmWalletStep(false);
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (!isLoggedIn) {
      toast.info("Vui lòng đăng nhập để đặt template.");
      onClose();
      router.push(loginRedirectUrl);
      return;
    }

    if (paymentMethod === "WALLET" && !hasEnoughBalance) {
      setErrorMessage(
        `Số dư ví không đủ (còn thiếu ${formatVnd(shortfallVnd)}). Vui lòng nạp thêm tiền vào ví.`
      );
      return;
    }

    const trimmedPhone = phone.trim();
    if (paymentMethod === "CONTACT") {
      if (!trimmedPhone) {
        setErrorMessage("Vui lòng nhập số điện thoại để ZiShop liên hệ.");
        return;
      }
      const cleanPhone = trimmedPhone.replace(/[\s.\-()]+/g, "");
      if (!/^\+?\d{9,12}$/.test(cleanPhone)) {
        setErrorMessage(
          "Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số)."
        );
        return;
      }
    } else if (trimmedPhone) {
      const cleanPhone = trimmedPhone.replace(/[\s.\-()]+/g, "");
      if (!/^\+?\d{9,12}$/.test(cleanPhone)) {
        setErrorMessage(
          "Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số)."
        );
        return;
      }
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Email không đúng định dạng. Vui lòng kiểm tra lại.");
      return;
    }

    // Nếu thanh toán bằng ví -> đóng modal form & hiện modal xác nhận
    if (paymentMethod === "WALLET") {
      setConfirmWalletStep(true);
      return;
    }

    await executeOrder();
  };

  const isPaidByWalletResult = submittedOrder?.paymentMethod === "WALLET";

  // Modal xác nhận thanh toán bằng ví (thay thế modal mua để người dùng xác nhận lại)
  if (confirmWalletStep && !submittedOrder) {
    return (
      <div
        className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
        onClick={(e) => {
          if (e.target === e.currentTarget && !submitting) {
            setConfirmWalletStep(false);
          }
        }}
        role="dialog"
        aria-modal="true"
        aria-labelledby="wallet-pay-confirm-title"
      >
        <div className="w-full max-w-[420px] rounded-[16px] bg-white dark:bg-[#1E1E1E] border border-[#E6E6E6] dark:border-[#383838] shadow-2xl overflow-hidden">
          <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E6E6] dark:border-[#383838]">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-[8px] bg-[#2563eb]/10 text-[#2563eb] flex items-center justify-center">
                <HiOutlineCreditCard className="w-4 h-4" />
              </div>
              <h2
                id="wallet-pay-confirm-title"
                className="text-[16px] font-semibold text-[#1E1E1E] dark:text-white"
              >
                Xác nhận thanh toán
              </h2>
            </div>

            <button
              type="button"
              onClick={() => !submitting && setConfirmWalletStep(false)}
              disabled={submitting}
              className="w-8 h-8 rounded-[8px] text-[#6B6B6B] dark:text-[#A3A3A3] hover:bg-[#F5F5F5] dark:hover:bg-[#2C2C2C] flex items-center justify-center transition-colors disabled:opacity-40"
              aria-label="Đóng"
            >
              <HiOutlineX className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6">
            <p className="text-[14px] leading-relaxed text-[#555555] dark:text-[#CBD5E1]">
              Bạn có chắc chắn muốn thanh toán{" "}
              <strong className="font-semibold text-[#2563eb] dark:text-blue-400">
                {formatVnd(priceVnd)}
              </strong>{" "}
              từ số dư ví để mua template{" "}
              <strong className="font-semibold text-[#1E1E1E] dark:text-white">
                {template.title}
              </strong>{" "}
              không?
            </p>

            <div className="mt-4 rounded-[10px] bg-[#F8FAFC] dark:bg-[#262626] border border-[#E6E6E6] dark:border-[#383838] p-3.5 text-[13px] space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                  Số dư hiện tại
                </span>
                <span className="font-medium tabular-nums text-[#1E1E1E] dark:text-white">
                  {formatVnd(safeBalance)}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                  Thanh toán
                </span>
                <span className="font-semibold tabular-nums text-rose-600 dark:text-rose-400">
                  -{formatVnd(priceVnd)}
                </span>
              </div>
              <div className="flex items-center justify-between border-t border-[#E6E6E6] dark:border-[#383838] pt-2">
                <span className="font-medium text-[#1E1E1E] dark:text-white">
                  Số dư còn lại
                </span>
                <span className="font-bold tabular-nums text-emerald-600 dark:text-emerald-400">
                  {formatVnd(Math.max(0, safeBalance - priceVnd))}
                </span>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2.5">
              <button
                type="button"
                disabled={submitting}
                onClick={() => setConfirmWalletStep(false)}
                className="h-[42px] px-4 rounded-[8px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[14px] font-medium text-[#1E1E1E] dark:text-white transition-colors disabled:opacity-50"
              >
                Quay lại
              </button>
              <button
                type="button"
                disabled={submitting}
                onClick={executeOrder}
                className="flex-1 h-[42px] px-5 rounded-[8px] text-white text-[14px] font-semibold transition-all disabled:opacity-60"
                style={{
                  background:
                    "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
                }}
              >
                {submitting ? "Đang thanh toán..." : "Xác nhận thanh toán"}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="fixed inset-0 z-[9998] flex items-center justify-center bg-black/60 backdrop-blur-sm p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget && !submitting) {
          onClose();
        }
      }}
      role="dialog"
      aria-modal="true"
      aria-labelledby="template-order-modal-title"
    >
      <div className="w-full max-w-[520px] max-h-[92vh] flex flex-col rounded-[16px] bg-white dark:bg-[#1E1E1E] border border-[#E6E6E6] dark:border-[#383838] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E6E6] dark:border-[#383838] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#0D99FF]/10 text-[#0D99FF] flex items-center justify-center">
              <HiOutlineShoppingBag className="w-4 h-4" />
            </div>
            <h2
              id="template-order-modal-title"
              className="text-[16px] font-semibold text-[#1E1E1E] dark:text-white"
            >
              {submittedOrder
                ? isPaidByWalletResult
                  ? "Thanh toán thành công"
                  : "Đặt hàng thành công"
                : "Mua Template"}
            </h2>
          </div>

          <button
            type="button"
            onClick={() => !submitting && onClose()}
            disabled={submitting}
            className="w-8 h-8 rounded-[8px] text-[#6B6B6B] dark:text-[#A3A3A3] hover:bg-[#F5F5F5] dark:hover:bg-[#2C2C2C] flex items-center justify-center transition-colors disabled:opacity-40"
            aria-label="Đóng"
          >
            <HiOutlineX className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div
          onScroll={handleModalScroll}
          className={`p-6 overflow-y-auto modal-scrollbar ${
            isScrolling ? "is-scrolling" : ""
          }`}
        >
          {!isLoggedIn ? (
            <div className="text-center py-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#0D99FF]/10 text-[#0D99FF] flex items-center justify-center mb-4">
                <HiOutlineLockClosed className="w-7 h-7" />
              </div>

              <h3 className="text-[18px] font-semibold text-[#1E1E1E] dark:text-white mb-2">
                Vui lòng đăng nhập để mua template
              </h3>

              <p className="text-[14px] leading-relaxed text-[#555555] dark:text-[#CBD5E1] mb-6">
                Bạn cần đăng nhập tài khoản để thanh toán bằng ví hoặc gửi yêu
                cầu đặt mua template{" "}
                <strong className="text-[#1E1E1E] dark:text-white">
                  {template.title}
                </strong>
                .
              </p>

              <div className="flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={onClose}
                  className="h-[42px] px-4 rounded-[8px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[14px] font-medium text-[#1E1E1E] dark:text-white transition-colors"
                >
                  Đóng
                </button>
                <Link href={loginRedirectUrl}>
                  <a
                    onClick={onClose}
                    className="flex-1 h-[42px] px-5 rounded-[8px] bg-[#0D99FF] hover:bg-[#007BE5] text-white text-[14px] font-medium transition-colors inline-flex items-center justify-center"
                  >
                    Đăng nhập ngay
                  </a>
                </Link>
              </div>
            </div>
          ) : submittedOrder ? (
            <div className="text-center py-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-900/30 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mb-4">
                <HiOutlineCheckCircle className="w-9 h-9" />
              </div>

              <h3 className="text-[20px] font-semibold text-[#1E1E1E] dark:text-white mb-2">
                {isPaidByWalletResult
                  ? "Thanh toán bằng ví thành công!"
                  : "Đặt hàng thành công!"}
              </h3>

              <p className="text-[14px] leading-relaxed text-[#555555] dark:text-[#CBD5E1] mb-5">
                {isPaidByWalletResult ? (
                  <>
                    Bạn đã mua thành công template{" "}
                    <strong className="text-[#1E1E1E] dark:text-white">
                      {template.title}
                    </strong>{" "}
                    bằng số dư ví.
                  </>
                ) : (
                  <>
                    Cảm ơn bạn đã đặt template{" "}
                    <strong className="text-[#1E1E1E] dark:text-white">
                      {template.title}
                    </strong>
                    . Thông tin của bạn đã được ghi nhận và{" "}
                    <strong className="text-[#0D99FF]">
                      bên ZiShop sẽ liên hệ bạn sau
                    </strong>{" "}
                    trong thời gian sớm nhất.
                  </>
                )}
              </p>

              <div className="rounded-[10px] bg-[#F8FAFC] dark:bg-[#2C2C2C] border border-[#E6E6E6] dark:border-[#383838] p-3.5 text-left text-[13px] space-y-1.5 mb-6">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                    Template
                  </span>
                  <span className="font-medium text-[#1E1E1E] dark:text-white truncate max-w-[260px]">
                    {template.title}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                    {isPaidByWalletResult ? "Đã thanh toán" : "Giá"}
                  </span>
                  <span className="font-semibold text-[#0D99FF]">
                    {isPaidByWalletResult &&
                    typeof submittedOrder.paidAmountVnd === "number"
                      ? formatVnd(submittedOrder.paidAmountVnd)
                      : priceLabel}
                  </span>
                </div>
                {isPaidByWalletResult &&
                  typeof submittedOrder.balanceAfter === "number" && (
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                        Số dư ví còn lại
                      </span>
                      <span className="font-semibold text-emerald-600 dark:text-emerald-400">
                        {formatVnd(submittedOrder.balanceAfter)}
                      </span>
                    </div>
                  )}
                {!isPaidByWalletResult && (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                      Số điện thoại
                    </span>
                    <span className="font-medium text-[#1E1E1E] dark:text-white">
                      {submittedOrder.phone}
                    </span>
                  </div>
                )}
              </div>

              <div className="flex flex-col sm:flex-row gap-2.5">
                {isPaidByWalletResult && submittedOrder.sourceUrl && (
                  <a
                    href={submittedOrder.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 h-[42px] px-4 rounded-[8px] bg-emerald-600 hover:bg-emerald-700 text-white text-[14px] font-semibold transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    Mở / Tải Template ngay
                    <HiOutlineExternalLink className="w-4 h-4" />
                  </a>
                )}
                <button
                  type="button"
                  onClick={onClose}
                  className="flex-1 h-[42px] rounded-[8px] bg-[#0D99FF] hover:bg-[#007BE5] text-white text-[14px] font-medium transition-colors"
                >
                  Đóng
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Template preview card */}
              <div className="flex items-center gap-3.5 p-3 rounded-[10px] bg-[#F8FAFC] dark:bg-[#2C2C2C] border border-[#E6E6E6] dark:border-[#383838]">
                {coverSrc ? (
                  <img
                    src={coverSrc}
                    alt={template.title}
                    className="w-16 h-11 rounded-[6px] object-cover border border-black/10 shrink-0"
                  />
                ) : (
                  <div className="w-16 h-11 rounded-[6px] bg-[#EAEAEA] dark:bg-[#383838] shrink-0" />
                )}
                <div className="min-w-0 flex-1">
                  <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-white truncate">
                    {template.title}
                  </div>
                  <div className="flex items-center gap-2 mt-0.5">
                    <span className="text-[13px] font-semibold text-[#0D99FF]">
                      {priceLabel}
                    </span>
                    {isCurrencyNonVnd && (
                      <span className="text-[11px] text-[#6B6B6B] dark:text-[#A3A3A3]">
                        (≈ {formatVnd(priceVnd)})
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* 2 Options chọn phương thức mua */}
              <div>
                <p className="text-[13px] font-medium text-[#1E1E1E] dark:text-[#E5E5E5] mb-2">
                  Chọn phương thức mua
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {/* Option 1: Dùng ví */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("WALLET");
                      setErrorMessage("");
                    }}
                    className={`text-left rounded-[10px] border p-3 transition-all ${
                      paymentMethod === "WALLET"
                        ? "border-[#2563eb] bg-[#2563eb]/5 ring-2 ring-[#2563eb]/20"
                        : "border-[#E6E6E6] dark:border-[#383838] hover:border-[#2563eb]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E1E1E] dark:text-white">
                        <HiOutlineCreditCard className="w-4 h-4 text-[#2563eb]" />
                        Thanh toán bằng Ví
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          paymentMethod === "WALLET"
                            ? "border-[#2563eb]"
                            : "border-gray-300"
                        }`}
                      >
                        {paymentMethod === "WALLET" && (
                          <span className="w-2 h-2 rounded-full bg-[#2563eb]" />
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#6B6B6B] dark:text-[#A3A3A3]">
                      Trừ số dư ví &amp; nhận template ngay lập tức
                    </p>
                  </button>

                  {/* Option 2: Admin liên hệ sau */}
                  <button
                    type="button"
                    onClick={() => {
                      setPaymentMethod("CONTACT");
                      setErrorMessage("");
                    }}
                    className={`text-left rounded-[10px] border p-3 transition-all ${
                      paymentMethod === "CONTACT"
                        ? "border-[#0D99FF] bg-[#0D99FF]/5 ring-2 ring-[#0D99FF]/20"
                        : "border-[#E6E6E6] dark:border-[#383838] hover:border-[#0D99FF]/50"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-[#1E1E1E] dark:text-white">
                        <HiOutlinePhone className="w-4 h-4 text-[#0D99FF]" />
                        Admin liên hệ sau
                      </span>
                      <span
                        className={`w-4 h-4 rounded-full border flex items-center justify-center ${
                          paymentMethod === "CONTACT"
                            ? "border-[#0D99FF]"
                            : "border-gray-300"
                        }`}
                      >
                        {paymentMethod === "CONTACT" && (
                          <span className="w-2 h-2 rounded-full bg-[#0D99FF]" />
                        )}
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-[#6B6B6B] dark:text-[#A3A3A3]">
                      Để lại SĐT, ZiShop sẽ gọi tư vấn &amp; bàn giao
                    </p>
                  </button>
                </div>
              </div>

              {/* Box thông tin số dư ví khi chọn WALLET */}
              {paymentMethod === "WALLET" && (
                <div className="rounded-[10px] border border-[#E6E6E6] dark:border-[#383838] bg-[#F8FAFC] dark:bg-[#262626] p-3.5 space-y-2.5 text-[13px]">
                  <div className="flex items-center justify-between">
                    <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                      Số dư ví hiện tại
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="font-bold tabular-nums text-[#2563eb]">
                        {loadingWallet ? "Đang tải..." : formatVnd(safeBalance)}
                      </span>
                      <button
                        type="button"
                        onClick={fetchWalletBalance}
                        disabled={loadingWallet}
                        title="Cập nhật số dư"
                        className="p-1 rounded-md text-[#6B6B6B] hover:text-[#2563eb] hover:bg-white dark:hover:bg-[#333]"
                      >
                        <HiOutlineRefresh
                          className={`w-3.5 h-3.5 ${
                            loadingWallet ? "animate-spin" : ""
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E6E6E6] dark:border-[#383838] pt-2">
                    <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                      Cần thanh toán
                    </span>
                    <span className="font-bold tabular-nums text-[#1E1E1E] dark:text-white">
                      {formatVnd(priceVnd)}
                    </span>
                  </div>

                  {!loadingWallet && !hasEnoughBalance ? (
                    <div className="rounded-[8px] border border-amber-300 bg-amber-50 text-amber-800 dark:border-amber-500/40 dark:bg-amber-900/25 dark:text-amber-200 p-3 text-[12px] space-y-2.5">
                      <p className="leading-relaxed">
                        Số dư ví chưa đủ (còn thiếu{" "}
                        <strong className="font-semibold text-amber-900 dark:text-amber-100">
                          {formatVnd(shortfallVnd)}
                        </strong>
                        ). Vui lòng nạp thêm tiền vào ví rồi bấm nút cập nhật số
                        dư để thanh toán ngay.
                      </p>
                      <div className="flex flex-wrap items-center gap-2">
                        <a
                          href="/wallet"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-[7px] px-3 py-1.5 text-[12px] font-semibold text-white"
                          style={{
                            background:
                              "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
                          }}
                        >
                          Nạp tiền vào ví
                          <HiOutlineExternalLink className="w-3.5 h-3.5" />
                        </a>
                        <button
                          type="button"
                          onClick={fetchWalletBalance}
                          className="inline-flex items-center gap-1 rounded-[7px] border border-amber-300 bg-white text-amber-900 hover:bg-amber-100/60 dark:border-amber-500/40 dark:bg-[#2C2C2C] dark:text-amber-200 dark:hover:bg-[#383838] px-3 py-1.5 text-[12px] font-medium transition-colors"
                        >
                          <HiOutlineRefresh className="w-3.5 h-3.5" />
                          Kiểm tra lại số dư
                        </button>
                      </div>
                    </div>
                  ) : !loadingWallet ? (
                    <div className="flex items-center justify-between text-[12px] text-emerald-700 dark:text-emerald-300 bg-emerald-50 dark:bg-emerald-900/25 border border-emerald-200 dark:border-emerald-500/40 rounded-[8px] px-3 py-2">
                      <span>Số dư đủ để thanh toán ngay</span>
                      <span className="font-semibold tabular-nums">
                        Còn lại: {formatVnd(safeBalance - priceVnd)}
                      </span>
                    </div>
                  ) : null}
                </div>
              )}

              {/* Số điện thoại (Bắt buộc nếu CONTACT, tùy chọn nếu WALLET) */}
              <div>
                <label
                  htmlFor="template-order-phone"
                  className="block text-[13px] font-medium text-[#1E1E1E] dark:text-[#E5E5E5] mb-1.5"
                >
                  Số điện thoại{" "}
                  {paymentMethod === "CONTACT" ? (
                    <span className="text-rose-500">*</span>
                  ) : (
                    <span className="text-[11px] font-normal text-[#8C8C8C]">
                      (tùy chọn — để hỗ trợ khi cần)
                    </span>
                  )}
                </label>
                <div className="relative">
                  <HiOutlinePhone className="w-4 h-4 text-[#8C8C8C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="template-order-phone"
                    type="tel"
                    required={paymentMethod === "CONTACT"}
                    value={phone}
                    onChange={(e) => {
                      setPhone(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="Nhập số điện thoại của bạn (VD: 0912345678)"
                    disabled={submitting}
                    className="w-full h-[42px] pl-10 pr-3.5 rounded-[8px] border border-[#DCDCDC] dark:border-[#444444] bg-white dark:bg-[#2C2C2C] text-[14px] text-[#1E1E1E] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#0D99FF] focus:ring-2 focus:ring-[#0D99FF]/20 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Họ tên & Email (Tùy chọn) */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label
                    htmlFor="template-order-name"
                    className="block text-[13px] font-medium text-[#1E1E1E] dark:text-[#E5E5E5] mb-1.5"
                  >
                    Họ và tên{" "}
                    <span className="text-[11px] font-normal text-[#8C8C8C]">
                      (tùy chọn)
                    </span>
                  </label>
                  <input
                    id="template-order-name"
                    type="text"
                    value={customerName}
                    onChange={(e) => setCustomerName(e.target.value)}
                    placeholder="Nguyễn Văn A"
                    disabled={submitting}
                    className="w-full h-[40px] px-3.5 rounded-[8px] border border-[#DCDCDC] dark:border-[#444444] bg-white dark:bg-[#2C2C2C] text-[14px] text-[#1E1E1E] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#0D99FF] focus:ring-2 focus:ring-[#0D99FF]/20 transition-all disabled:opacity-60"
                  />
                </div>

                <div>
                  <label
                    htmlFor="template-order-email"
                    className="block text-[13px] font-medium text-[#1E1E1E] dark:text-[#E5E5E5] mb-1.5"
                  >
                    Email{" "}
                    <span className="text-[11px] font-normal text-[#8C8C8C]">
                      (tùy chọn)
                    </span>
                  </label>
                  <input
                    id="template-order-email"
                    type="email"
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (errorMessage) setErrorMessage("");
                    }}
                    placeholder="email@example.com"
                    disabled={submitting}
                    className="w-full h-[40px] px-3.5 rounded-[8px] border border-[#DCDCDC] dark:border-[#444444] bg-white dark:bg-[#2C2C2C] text-[14px] text-[#1E1E1E] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#0D99FF] focus:ring-2 focus:ring-[#0D99FF]/20 transition-all disabled:opacity-60"
                  />
                </div>
              </div>

              {/* Ghi chú */}
              <div>
                <label
                  htmlFor="template-order-note"
                  className="block text-[13px] font-medium text-[#1E1E1E] dark:text-[#E5E5E5] mb-1.5"
                >
                  Ghi chú{" "}
                  <span className="text-[11px] font-normal text-[#8C8C8C]">
                    (tùy chọn)
                  </span>
                </label>
                <textarea
                  id="template-order-note"
                  rows={2}
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  placeholder="Yêu cầu thêm hoặc khung giờ tiện nghe máy..."
                  disabled={submitting}
                  className="w-full px-3.5 py-2.5 rounded-[8px] border border-[#DCDCDC] dark:border-[#444444] bg-white dark:bg-[#2C2C2C] text-[14px] text-[#1E1E1E] dark:text-white placeholder-[#999999] focus:outline-none focus:border-[#0D99FF] focus:ring-2 focus:ring-[#0D99FF]/20 transition-all resize-none disabled:opacity-60"
                />
              </div>

              {errorMessage && (
                <div className="px-3.5 py-2.5 rounded-[8px] bg-rose-50 dark:bg-rose-900/25 border border-rose-200 dark:border-rose-500/40 text-[13px] text-rose-600 dark:text-rose-300">
                  {errorMessage}
                </div>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={onClose}
                  disabled={submitting}
                  className="h-[42px] px-4 rounded-[8px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[14px] font-medium text-[#1E1E1E] dark:text-white transition-colors disabled:opacity-50"
                >
                  Hủy
                </button>
                <button
                  type="submit"
                  disabled={
                    submitting ||
                    (paymentMethod === "WALLET" &&
                      (loadingWallet || !hasEnoughBalance))
                  }
                  className="flex-1 h-[42px] px-5 rounded-[8px] text-white text-[14px] font-semibold transition-all shadow-[0_1px_2px_rgba(0,0,0,0.06)] disabled:opacity-50"
                  style={
                    paymentMethod === "WALLET"
                      ? {
                          background:
                            "linear-gradient(135deg, #2563eb 0%, #06b6d4 100%)",
                        }
                      : { backgroundColor: "#0D99FF" }
                  }
                >
                  {submitting
                    ? "Đang xử lý..."
                    : paymentMethod === "WALLET"
                    ? `Thanh toán bằng ví (${formatVnd(priceVnd)})`
                    : "Gửi yêu cầu đặt hàng"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemplateOrderModal;
