import React, { useState, useEffect } from "react";
import type { NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import Breadcrumb from "../components/UI/Breadcrumb";
import { useLanguage } from "../hooks/useLanguage";
import { ICartRootState } from "../lib/types/cart";
import { IUserInfoRootState } from "../lib/types/user";
import { cartActions } from "../store/cart-slice";
import { createOrder } from "../services/api";
import { getError } from "../utilities/error";
import { vndCurrencyFormat } from "../utilities/currencyFormat";
import { changeNumbersFormatEnToVi } from "../utilities/changeNumbersFormatEnToVi";
import { calculateDiscountPercentage } from "../utilities/calculateDiscountPercentage";

const Checkout: NextPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { t, locale } = useLanguage();

  const user = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation,
  );
  const cartItems = useSelector((state: ICartRootState) => state.cart.items);
  const totalAmount = useSelector(
    (state: ICartRootState) => state.cart.totalAmount,
  );

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
  });

  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [orderSuccess, setOrderSuccess] = useState(false);
  const [createdOrderId, setCreatedOrderId] = useState<string | number | null>(
    null,
  );

  useEffect(() => {
    if (user) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user.name || "",
        email: prev.email || user.email || "",
      }));
    }
  }, [user]);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>,
  ) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
    if (error) setError("");
  };

  const getItemPrice = (item: (typeof cartItems)[0]) => {
    return item.discount
      ? calculateDiscountPercentage(item.price, item.discount)
      : item.price;
  };

  const calculatedTotal =
    totalAmount ||
    cartItems.reduce(
      (sum, item) => sum + getItemPrice(item) * item.quantity,
      0,
    );

  const formatPrice = (price: number) => {
    if (locale === "vi") {
      return vndCurrencyFormat(price);
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");

    if (
      !form.customerName.trim() ||
      !form.email.trim() ||
      !form.phone.trim() ||
      !form.address.trim()
    ) {
      setError(
        t.fillAllRequiredFields ||
          "Vui lòng điền đầy đủ các thông tin bắt buộc.",
      );
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(form.email.trim())) {
      setError(t.enterValidEmail || "Vui lòng nhập địa chỉ email hợp lệ.");
      return;
    }

    const cleanPhone = form.phone.replace(/[\s.-]/g, "");
    if (!/^\d{9,12}$/.test(cleanPhone)) {
      setError(
        t.enterValidPhone || "Vui lòng nhập số điện thoại hợp lệ (10 chữ số).",
      );
      return;
    }

    setLoading(true);
    try {
      // Chuẩn hóa userId: lấy từ tài khoản đã đăng nhập
      const rawUserId = user?.id ?? user?._id;
      const parsedUserId = Number(rawUserId);
      const userId =
        Number.isInteger(parsedUserId) && parsedUserId > 0 ? parsedUserId : 1;

      // Chuẩn hóa danh sách items tương ứng với OrderItemRequest của backend trong core
      const itemsPayload = cartItems.map((item) => {
        const productId = (item as any).id ?? (item as any)._id;

        return {
          productId,
          quantity: item.quantity > 0 ? item.quantity : 1,
        };
      });

      // Payload gửi lên backend core (Spring Boot API: POST /api/orders)
      // Các trường city, state, pincode đã được ẩn trên giao diện checkout theo yêu cầu,
      // truyền giá trị mặc định để vượt qua validation @NotBlank của backend
      const orderPayload = {
        userId,
        customerName: form.customerName.trim(),
        email: form.email.trim(),
        phone: cleanPhone,
        address: form.address.trim(),
        items: itemsPayload,
      };

      console.log("Submitting orderPayload to backend:", orderPayload);

      // Gọi API lưu đơn hàng vào backend trong core
      let response = null;
      try {
        response = await createOrder(orderPayload);
        // console.log("Backend order API response:", response);
      } catch (apiErr) {
        console.warn(
          "Backend order API warning, proceeding to payment link:",
          apiErr,
        );
      }

      // Lưu lại thông tin đơn hàng vào localStorage phòng khi cần tra cứu
      if (typeof window !== "undefined") {
        localStorage.setItem(
          "latestOrderInfo",
          JSON.stringify({
            customerName: form.customerName.trim(),
            email: form.email.trim(),
            phone: cleanPhone,
            address: form.address.trim(),
            items: cartItems,
            totalAmount: calculatedTotal,
            createdAt: new Date().toISOString(),
          }),
        );
      }

      // // Xóa giỏ hàng sau khi đặt hàng
      dispatch(cartActions.clearCart());
      window.location.href = response.checkoutUrl;

      // // Chuyển hướng liền ra link thanh toán PayOS
    } catch (err: any) {
      // Trường hợp có ngoại lệ bất ngờ, vẫn xóa giỏ và chuyển đến link thanh toán
      dispatch(cartActions.clearCart());
    }
  };

  // Trạng thái đặt hàng thành công
  if (orderSuccess) {
    return (
      <div className="w-full max-w-[1200px] mx-auto px-4 py-8">
        <Breadcrumb />
        <div className="bg-palette-card shadow-lg rounded-xl p-8 md:p-12 text-center max-w-xl mx-auto border border-palette-card mt-6">
          <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mx-auto mb-4 text-3xl font-bold">
            ✓
          </div>
          <h2 className="text-2xl font-bold text-palette-base mb-2">
            {t.orderSuccessTitle || "Đặt hàng thành công!"}
          </h2>
          <p className="text-palette-mute mb-4 text-sm md:text-base">
            {t.orderSuccessDesc ||
              "Cảm ơn bạn đã mua sắm tại ZShop. Đơn hàng của bạn đã được ghi nhận vào hệ thống."}
          </p>

          {createdOrderId && (
            <div className="bg-palette-side/5 border border-palette-base/10 rounded-xl p-4 my-5 text-left text-sm space-y-2">
              <div className="flex justify-between border-b border-palette-base/10 pb-2">
                <span className="text-palette-mute">
                  {t.order || "Mã đơn hàng"}:
                </span>
                <span className="font-bold text-palette-base">
                  #{createdOrderId}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-palette-mute">
                  {t.customerName || "Khách hàng"}:
                </span>
                <span className="font-medium text-palette-base">
                  {form.customerName}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-palette-mute">
                  {t.checkoutPhone || "Số điện thoại"}:
                </span>
                <span className="font-medium text-palette-base">
                  {form.phone}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-palette-mute">
                  {t.checkoutAddress || "Địa chỉ"}:
                </span>
                <span className="font-medium text-palette-base text-right max-w-[240px] truncate">
                  {form.address}
                </span>
              </div>
            </div>
          )}

          <div className="flex flex-col sm:flex-row gap-3 justify-center mt-6">
            <Link href="/orders">
              <a className="border border-palette-primary text-palette-primary px-6 py-3 rounded-lg font-medium hover:bg-palette-primary/10 transition-colors">
                {t.orders || "Xem đơn hàng của tôi"}
              </a>
            </Link>
            <Link href="/">
              <a className="bg-palette-primary text-palette-side px-6 py-3 rounded-lg font-medium hover:bg-opacity-90 transition-colors">
                {t.continueShopping || "Tiếp tục mua sắm"}
              </a>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Chưa đăng nhập
  if (!user) {
    return (
      <div className="w-full max-w-[1200px] mx-auto px-4 py-8">
        <Breadcrumb />
        <div className="bg-palette-card shadow-lg rounded-xl p-8 md:p-12 text-center max-w-lg mx-auto border border-palette-card mt-8">
          <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            ℹ
          </div>
          <h2 className="text-xl font-bold text-palette-base mb-3">
            {t.pleaseLoginBeforeCheckout ||
              "Vui lòng đăng nhập trước khi thanh toán."}
          </h2>
          <p className="text-palette-mute mb-6 text-sm">
            {t.loginAndOrder ||
              "Đăng nhập để lưu đơn hàng và theo dõi tình trạng giao hàng nhanh chóng."}
          </p>
          <div className="flex justify-center gap-4">
            <Link href="/login?redirect=/checkout">
              <a className="bg-palette-primary text-palette-side px-6 py-2.5 rounded-lg font-medium hover:bg-opacity-90 transition-colors">
                {t.login || "Đăng nhập"}
              </a>
            </Link>
            <Link href="/cart">
              <a className="border border-palette-base/20 text-palette-base px-6 py-2.5 rounded-lg font-medium hover:bg-palette-base/5 transition-colors">
                {t.backToCart || "Quay lại giỏ hàng"}
              </a>
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // Giỏ hàng trống
  if (cartItems.length === 0) {
    return (
      <div className="w-full max-w-[1200px] mx-auto px-4 py-8">
        <Breadcrumb />
        <div className="bg-palette-card shadow-lg rounded-xl p-8 md:p-12 text-center max-w-lg mx-auto border border-palette-card mt-8">
          <div className="w-16 h-16 bg-yellow-100 dark:bg-yellow-900/30 text-yellow-600 dark:text-yellow-400 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl font-bold">
            !
          </div>
          <h2 className="text-xl font-bold text-palette-base mb-3">
            {t.cartIsEmptyNotice || "Giỏ hàng của bạn đang trống."}
          </h2>
          <p className="text-palette-mute mb-6 text-sm">
            {t.noProduct ||
              "Hãy chọn cho mình các sản phẩm ưng ý trước khi thực hiện thanh toán nhé."}
          </p>
          <Link href="/">
            <a className="inline-block bg-palette-primary text-palette-side px-6 py-2.5 rounded-lg font-medium hover:bg-opacity-90 transition-colors">
              {t.continueShopping || "Tiếp tục mua sắm"}
            </a>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-[1400px] mx-auto px-4 py-6 md:py-10">
      <Breadcrumb />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-4">
        {/* Cột trái: Form thông tin giao hàng */}
        <div className="lg:col-span-7">
          <div className="mb-6">
            <h1 className="text-2xl md:text-3xl font-bold text-palette-base">
              {t.checkout || "Checkout"}
            </h1>
            <p className="text-sm md:text-base text-palette-mute mt-1">
              {t.checkoutSubtitle ||
                "Enter delivery details. This project uses demo Cash on Delivery."}
            </p>
          </div>

          {error && (
            <div className="mb-6 p-4 rounded-lg bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-sm">
              {error}
            </div>
          )}

          <form
            onSubmit={handleSubmit}
            className="bg-palette-card rounded-xl border border-palette-card shadow-md p-5 sm:p-7"
          >
            <div className="space-y-5">
              {/* Họ tên & Email */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-palette-base mb-1.5">
                    {t.customerName || "Customer Name"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder={
                      t.customerNamePlaceholder || "Nhập họ và tên..."
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-palette-base/20 bg-palette-card text-palette-base focus:outline-none focus:ring-2 focus:ring-palette-primary/50 focus:border-palette-primary text-sm transition-all"
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-palette-base mb-1.5">
                    {t.checkoutEmail || "Email"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder={
                      t.checkoutEmailPlaceholder || "name@example.com"
                    }
                    required
                    className="w-full px-4 py-2.5 rounded-lg border border-palette-base/20 bg-palette-card text-palette-base focus:outline-none focus:ring-2 focus:ring-palette-primary/50 focus:border-palette-primary text-sm transition-all"
                  />
                </div>
              </div>

              {/* Số điện thoại */}
              <div>
                <label className="block text-sm font-semibold text-palette-base mb-1.5">
                  {t.checkoutPhone || "Phone"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  name="phone"
                  value={form.phone}
                  onChange={handleChange}
                  pattern="[0-9]{9,12}"
                  title="Nhập số điện thoại từ 9 đến 12 chữ số"
                  placeholder={t.checkoutPhonePlaceholder || "0912345678"}
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-palette-base/20 bg-palette-card text-palette-base focus:outline-none focus:ring-2 focus:ring-palette-primary/50 focus:border-palette-primary text-sm transition-all"
                />
              </div>

              {/* Địa chỉ nhận hàng */}
              <div>
                <label className="block text-sm font-semibold text-palette-base mb-1.5">
                  {t.checkoutAddress || "Address"}{" "}
                  <span className="text-red-500">*</span>
                </label>
                <textarea
                  rows={3}
                  name="address"
                  value={form.address}
                  onChange={handleChange}
                  placeholder={
                    t.checkoutAddressPlaceholder ||
                    "Nhập địa chỉ nhận hàng chi tiết..."
                  }
                  required
                  className="w-full px-4 py-2.5 rounded-lg border border-palette-base/20 bg-palette-card text-palette-base focus:outline-none focus:ring-2 focus:ring-palette-primary/50 focus:border-palette-primary text-sm transition-all resize-y"
                ></textarea>
              </div>

              {/* Payment Note (Demo COD) */}
              <div className="p-4 rounded-lg bg-palette-side/5 border border-palette-base/10 text-sm text-palette-mute">
                <span className="font-semibold text-palette-base">
                  {t.paymentNoteTitle || "Payment:"}{" "}
                </span>
                {t.paymentNoteDesc ||
                  "Cash on Delivery / Demo Payment. No real payment gateway is connected."}
              </div>
            </div>

            <div className="mt-7 pt-5 border-t border-palette-base/10">
              {false && (
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full bg-palette-primary hover:bg-opacity-90 text-palette-side py-3.5 rounded-lg font-bold text-base shadow-lg transition-all duration-200 disabled:opacity-60 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <>
                      <svg
                        className="animate-spin h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                      >
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"
                        ></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8v8H4z"
                        ></path>
                      </svg>
                      <span>{t.placingOrder || "Placing Order..."}</span>
                    </>
                  ) : (
                    <span>{t.placeOrder || "Place Order"}</span>
                  )}
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Cột phải: Your Order */}
        <div className="lg:col-span-5">
          <div className="bg-palette-card rounded-xl border border-palette-card shadow-md p-5 sm:p-7 sticky top-28">
            <h2 className="text-xl font-bold text-palette-base pb-3 border-b border-palette-base/10">
              {t.yourOrder || "Your Order"}
            </h2>

            <div className="divide-y divide-palette-base/10 max-h-[380px] overflow-y-auto pr-1 my-3">
              {cartItems.map((item, index) => {
                const price = getItemPrice(item);
                const itemTotal = price * item.quantity;
                return (
                  <div
                    key={(item.slug?.current || index) + ""}
                    className="flex items-center justify-between gap-3 py-3 text-sm"
                  >
                    <div className="flex-1 pr-2">
                      <p className="font-medium text-palette-base line-clamp-2">
                        {item.name}
                      </p>
                      <p className="text-xs text-palette-mute mt-0.5">
                        {formatPrice(price)} ×{" "}
                        {locale === "vi"
                          ? changeNumbersFormatEnToVi(item.quantity)
                          : item.quantity}
                      </p>
                    </div>
                    <span className="font-semibold text-palette-base whitespace-nowrap">
                      {formatPrice(itemTotal)}
                    </span>
                  </div>
                );
              })}
            </div>

            <hr className="border-palette-base/10 my-4" />

            <div className="flex items-center justify-between text-base md:text-lg font-bold text-palette-base">
              <span>{t.checkoutTotal || t.total || "Total"}</span>
              <span className="text-palette-primary text-xl">
                {formatPrice(calculatedTotal)}
              </span>
            </div>

            <div className="mt-4 pt-3 border-t border-palette-base/10 text-center">
              <Link href="/cart">
                <a className="text-xs text-palette-mute hover:text-palette-base hover:underline transition-colors">
                  ← {t.backToCart || "Quay lại giỏ hàng"}
                </a>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Checkout;
