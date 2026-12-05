import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  HiOutlineCheckCircle,
  HiOutlineLockClosed,
  HiOutlinePhone,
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
} from "../../services/templateService";
import { getError } from "../../utilities/error";

interface TemplateOrderModalProps {
  open: boolean;
  template: ITemplate;
  onClose: () => void;
  onSuccess?: (res: ITemplateOrderResponse) => void;
}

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
  const isLoggedIn = Boolean(userInfo && Number.isFinite(resolvedUserId) && resolvedUserId > 0);
  const loginRedirectUrl = `/login?redirect=${encodeURIComponent(
    `/templates/${template.slug}?openOrder=1`
  )}`;

  const [phone, setPhone] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [email, setEmail] = useState("");
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");
  const [submittedOrder, setSubmittedOrder] =
    useState<ITemplateOrderResponse | null>(null);

  useEffect(() => {
    if (!open) return;
    setPhone("");
    setCustomerName(userInfo?.name || "");
    setEmail(userInfo?.email || "");
    setNote("");
    setErrorMessage("");
    setSubmittedOrder(null);
  }, [open, template.id, userInfo?.name, userInfo?.email]);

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

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setErrorMessage("");

    if (!isLoggedIn) {
      toast.info("Vui lòng đăng nhập để đặt template.");
      onClose();
      router.push(loginRedirectUrl);
      return;
    }

    const trimmedPhone = phone.trim();
    if (!trimmedPhone) {
      setErrorMessage("Vui lòng nhập số điện thoại để ZiShop liên hệ.");
      return;
    }

    const cleanPhone = trimmedPhone.replace(/[\s.\-()]+/g, "");
    if (!/^\+?\d{9,12}$/.test(cleanPhone)) {
      setErrorMessage("Số điện thoại không hợp lệ (cần từ 9 đến 12 chữ số).");
      return;
    }

    const trimmedEmail = email.trim();
    if (trimmedEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      setErrorMessage("Email không đúng định dạng. Vui lòng kiểm tra lại.");
      return;
    }

    try {
      setSubmitting(true);
      const res = await orderTemplate(template.id, {
        userId: resolvedUserId,
        phone: trimmedPhone,
        customerName: customerName.trim() || undefined,
        email: trimmedEmail || undefined,
        note: note.trim() || undefined,
      });

      setSubmittedOrder(res);
      toast.success("Đặt hàng thành công! Bên ZiShop sẽ liên hệ bạn sau.");
      if (onSuccess) {
        onSuccess(res);
      }
    } catch (err) {
      const msg =
        getError(err) || "Không thể gửi yêu cầu đặt hàng. Vui lòng thử lại sau.";
      setErrorMessage(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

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
      <div className="w-full max-w-[480px] rounded-[16px] bg-white dark:bg-[#1E1E1E] border border-[#E6E6E6] dark:border-[#383838] shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6E6E6] dark:border-[#383838]">
          <div className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-[8px] bg-[#0D99FF]/10 text-[#0D99FF] flex items-center justify-center">
              <HiOutlineShoppingBag className="w-4 h-4" />
            </div>
            <h2
              id="template-order-modal-title"
              className="text-[16px] font-semibold text-[#1E1E1E] dark:text-white"
            >
              {submittedOrder ? "Đặt hàng thành công" : "Đặt hàng Template"}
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
        <div className="p-6">
          {!isLoggedIn ? (
            <div className="text-center py-2">
              <div className="mx-auto w-14 h-14 rounded-full bg-[#0D99FF]/10 text-[#0D99FF] flex items-center justify-center mb-4">
                <HiOutlineLockClosed className="w-7 h-7" />
              </div>

              <h3 className="text-[18px] font-semibold text-[#1E1E1E] dark:text-white mb-2">
                Vui lòng đăng nhập để đặt template
              </h3>

              <p className="text-[14px] leading-relaxed text-[#555555] dark:text-[#CBD5E1] mb-6">
                Bạn cần đăng nhập tài khoản để gửi yêu cầu đặt mua template{" "}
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
                Đặt hàng thành công!
              </h3>

              <p className="text-[14px] leading-relaxed text-[#555555] dark:text-[#CBD5E1] mb-5">
                Cảm ơn bạn đã đặt template{" "}
                <strong className="text-[#1E1E1E] dark:text-white">
                  {template.title}
                </strong>
                . Thông tin của bạn đã được ghi nhận và{" "}
                <strong className="text-[#0D99FF]">
                  bên ZiShop sẽ liên hệ bạn sau
                </strong>{" "}
                trong thời gian sớm nhất.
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
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Giá</span>
                  <span className="font-semibold text-[#0D99FF]">
                    {priceLabel}
                  </span>
                </div>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">
                    Số điện thoại
                  </span>
                  <span className="font-medium text-[#1E1E1E] dark:text-white">
                    {submittedOrder.phone}
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="w-full h-[42px] rounded-[8px] bg-[#0D99FF] hover:bg-[#007BE5] text-white text-[14px] font-medium transition-colors"
              >
                Đóng
              </button>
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
                  <div className="text-[13px] font-semibold text-[#0D99FF] mt-0.5">
                    {priceLabel}
                  </div>
                </div>
              </div>

              <p className="text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3] leading-relaxed">
                Vui lòng để lại số điện thoại của bạn. Đội ngũ{" "}
                <strong className="text-[#1E1E1E] dark:text-white">
                  ZiShop
                </strong>{" "}
                sẽ liên hệ tư vấn và bàn giao template nhanh chóng.
              </p>

              {/* Số điện thoại (Bắt buộc) */}
              <div>
                <label
                  htmlFor="template-order-phone"
                  className="block text-[13px] font-medium text-[#1E1E1E] dark:text-[#E5E5E5] mb-1.5"
                >
                  Số điện thoại <span className="text-rose-500">*</span>
                </label>
                <div className="relative">
                  <HiOutlinePhone className="w-4 h-4 text-[#8C8C8C] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    id="template-order-phone"
                    type="tel"
                    autoFocus
                    required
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
                <div className="px-3.5 py-2.5 rounded-[8px] bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-[13px] text-rose-600 dark:text-rose-300">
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
                  disabled={submitting}
                  className="flex-1 h-[42px] px-5 rounded-[8px] bg-[#0D99FF] hover:bg-[#007BE5] active:bg-[#0066CC] text-white text-[14px] font-medium transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.06)] disabled:opacity-60"
                >
                  {submitting ? "Đang gửi..." : "Gửi yêu cầu đặt hàng"}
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
