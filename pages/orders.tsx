import React, { useState, useEffect, useCallback } from "react";
import type { NextPage } from "next";
import Link from "next/link";
import { useRouter } from "next/router";
import { useDispatch, useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  HiOutlineSearch,
  HiOutlineMail,
  HiOutlineRefresh,
  HiOutlineShoppingBag,
  HiOutlineLocationMarker,
  HiOutlinePhone,
  HiOutlineUser,
  HiOutlineCalendar,
  HiOutlineChevronDown,
  HiOutlineChevronUp,
  HiOutlineExternalLink,
  HiOutlineClipboardCopy,
} from "react-icons/hi";
import Breadcrumb from "../components/UI/Breadcrumb";
import { useLanguage } from "../hooks/useLanguage";
import { IUserInfoRootState } from "../lib/types/user";
import { IOrder, IOrdersPaginatedResponse } from "../lib/types/order";
import { getOrdersV2 } from "../services/api";
import { vndCurrencyFormat } from "../utilities/currencyFormat";
import { changeNumbersFormatEnToVi } from "../utilities/changeNumbersFormatEnToVi";
import { cartActions } from "../store/cart-slice";

const STATUS_TABS = [
  { key: "ALL", labelKey: "statusAll", defaultLabel: "Tất cả đơn" },
  { key: "PENDING", labelKey: "statusPending", defaultLabel: "Chờ xử lý" },
  { key: "CONFIRMED", labelKey: "statusConfirmed", defaultLabel: "Đã xác nhận" },
  { key: "SHIPPED", labelKey: "statusShipping", defaultLabel: "Đang giao" },
  { key: "DELIVERED", labelKey: "statusDelivered", defaultLabel: "Đã giao" },
  { key: "CANCELLED", labelKey: "statusCancelled", defaultLabel: "Đã hủy" },
];

const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1526738549149-8e07eca6c147?auto=format&fit=crop&w=400&q=80";

const OrdersPage: NextPage = () => {
  const router = useRouter();
  const dispatch = useDispatch();
  const { t, locale } = useLanguage();

  const user = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  // Filter states
  const [emailInput, setEmailInput] = useState<string>("");
  const [appliedEmail, setAppliedEmail] = useState<string>("");
  const [searchInput, setSearchInput] = useState<string>("");
  const [appliedSearch, setAppliedSearch] = useState<string>("");
  const [selectedStatus, setSelectedStatus] = useState<string>("ALL");
  const [page, setPage] = useState<number>(0);
  const [size, setSize] = useState<number>(10);

  // Data states
  const [ordersData, setOrdersData] =
    useState<IOrdersPaginatedResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [expandedOrderIds, setExpandedOrderIds] = useState<
    Record<string | number, boolean>
  >({});
  const [initialized, setInitialized] = useState<boolean>(false);

  // Khởi tạo email mặc định từ query URL, tài khoản đăng nhập hoặc đơn hàng gần nhất trong localStorage
  useEffect(() => {
    if (!router.isReady || initialized) return;

    const queryEmail =
      (router.query.emails as string) || (router.query.email as string) || "";
    const querySearch = (router.query.search as string) || "";
    const queryStatus = (router.query.statuses as string) || "ALL";

    let defaultEmail = queryEmail.trim();

    if (!defaultEmail && user?.email) {
      defaultEmail = user.email.trim();
    }

    if (!defaultEmail && typeof window !== "undefined") {
      try {
        const latestOrderRaw = localStorage.getItem("latestOrderInfo");
        if (latestOrderRaw) {
          const parsed = JSON.parse(latestOrderRaw);
          if (parsed?.email) {
            defaultEmail = String(parsed.email).trim();
          }
        }
      } catch {
        // ignore JSON error
      }
    }

    setEmailInput(defaultEmail);
    setAppliedEmail(defaultEmail);
    if (querySearch) {
      setSearchInput(querySearch);
      setAppliedSearch(querySearch);
    }
    if (queryStatus) {
      setSelectedStatus(queryStatus.toUpperCase());
    }
    setInitialized(true);
  }, [router.isReady, router.query, user, initialized]);

  // Nếu user vừa đăng nhập sau khi trang đã mount mà chưa có email lọc
  useEffect(() => {
    if (initialized && user?.email && !appliedEmail && !emailInput) {
      setEmailInput(user.email);
      setAppliedEmail(user.email);
    }
  }, [initialized, user, appliedEmail, emailInput]);

  const fetchOrders = useCallback(async () => {
    if (!initialized) return;

    // Nếu chưa nhập email nào thì không gọi hoặc xóa danh sách để nhắc người dùng nhập email
    if (!appliedEmail.trim()) {
      setOrdersData(null);
      return;
    }

    setLoading(true);
    setError("");
    try {
      const data = await getOrdersV2({
        page,
        size,
        emails: appliedEmail.trim(),
        search: appliedSearch.trim() || undefined,
        statuses: selectedStatus !== "ALL" ? selectedStatus : undefined,
      });
      setOrdersData(data);
    } catch (err: any) {
      console.error("Failed to fetch orders:", err);
      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Không thể tải danh sách đơn hàng. Vui lòng thử lại sau."
      );
    } finally {
      setLoading(false);
    }
  }, [initialized, appliedEmail, appliedSearch, selectedStatus, page, size]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleFilterSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setPage(0);
    setAppliedEmail(emailInput.trim());
    setAppliedSearch(searchInput.trim());
  };

  const handleStatusChange = (statusKey: string) => {
    setSelectedStatus(statusKey);
    setPage(0);
  };

  const handleResetFilters = () => {
    const defaultEmail = user?.email || "";
    setEmailInput(defaultEmail);
    setAppliedEmail(defaultEmail);
    setSearchInput("");
    setAppliedSearch("");
    setSelectedStatus("ALL");
    setPage(0);
  };

  const toggleOrderDetails = (orderId: string | number) => {
    setExpandedOrderIds((prev) => ({
      ...prev,
      [orderId]: !prev[orderId],
    }));
  };

  const handleCopyOrderCode = (orderCode: string | number) => {
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      navigator.clipboard.writeText(String(orderCode));
      toast.success(
        locale === "vi"
          ? `Đã sao chép mã đơn #${orderCode}`
          : `Copied order code #${orderCode}`,
        { autoClose: 1800 }
      );
    }
  };

  const handleBuyAgain = (order: IOrder) => {
    if (!order.items || order.items.length === 0) return;

    order.items.forEach((orderItem) => {
      const prod = orderItem.product;
      if (!prod) return;

      const cartProduct: any = {
        id: prod.id,
        _id: String(prod.id),
        name: prod.name,
        price: prod.price ?? orderItem.price,
        image: prod.imageUrl ? [prod.imageUrl] : [],
        imageUrl: prod.imageUrl || FALLBACK_IMAGE,
        category: prod.category?.name || "Digital",
        discount: 0,
        registerDate: prod.createdDate || new Date().toISOString(),
        slug: {
          _type: "slug",
          current: String(prod.id),
        },
        brand: prod.category?.name || "ZShop",
        details: [],
      };

      dispatch(
        cartActions.addItemToCart({
          product: cartProduct,
          quantity: orderItem.quantity > 0 ? orderItem.quantity : 1,
        })
      );
    });

    toast.success(
      locale === "vi"
        ? "Đã thêm các sản phẩm của đơn hàng vào giỏ hàng!"
        : "Order items added to your cart!",
      { autoClose: 2000 }
    );
    router.push("/cart");
  };

  const formatPrice = (price: number) => {
    if (locale === "vi") {
      return vndCurrencyFormat(price);
    }
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price);
  };

  const formatDate = (dateStr?: string) => {
    if (!dateStr) return "—";
    const date = new Date(dateStr);
    if (isNaN(date.getTime())) return dateStr;
    return new Intl.DateTimeFormat(locale === "vi" ? "vi-VN" : "en-US", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    }).format(date);
  };

  const getStatusBadgeConfig = (status?: string) => {
    const normalized = (status || "PENDING").toUpperCase();
    switch (normalized) {
      case "PAID":
      case "COMPLETED":
      case "DELIVERED":
        return {
          label:
            normalized === "PAID"
              ? t.statusPaid || "Đã thanh toán"
              : normalized === "DELIVERED"
                ? t.statusDelivered || "Đã giao"
                : t.statusCompleted || "Hoàn thành",
          bgClass:
            "bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800",
          dotClass: "bg-emerald-500",
        };
      case "CONFIRMED":
      case "PROCESSING":
      case "SHIPPED":
        return {
          label:
            normalized === "SHIPPED"
              ? t.statusShipping || "Đang giao"
              : t.statusConfirmed || "Đã xác nhận",
          bgClass:
            "bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800",
          dotClass: "bg-blue-500",
        };
      case "CANCELLED":
      case "CANCELED":
      case "FAILED":
        return {
          label: t.statusCancelled || "Đã hủy",
          bgClass:
            "bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800",
          dotClass: "bg-rose-500",
        };
      case "PENDING":
      default:
        return {
          label: t.statusPending || "Chờ xử lý",
          bgClass:
            "bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800",
          dotClass: "bg-amber-500",
        };
    }
  };

  const formatAddress = (order: IOrder) => {
    const parts = [order.address, order.city, order.state, order.pincode]
      .map((p) => (p ? String(p).trim() : ""))
      .filter((p) => p && p !== "t" && p !== "000000" && p !== "N/A");
    return parts.length > 0 ? parts.join(", ") : order.address || "—";
  };

  const truncateText = (
    text?: string | number | null,
    maxLength: number = 80
  ): string => {
    if (text === null || text === undefined) return "";
    const str = String(text).trim();
    if (str.length <= maxLength) return str;
    return `${str.slice(0, maxLength).trim()}...`;
  };

  const orders = ordersData?.content || [];
  const totalElements = ordersData?.totalElements ?? 0;
  const totalPages = ordersData?.totalPages ?? 0;
  const currentPage = ordersData?.number ?? page;

  return (
    <div className="w-full max-w-[1280px] mx-auto px-4 sm:px-6 py-6 md:py-10">
      <Breadcrumb />

      {/* Page Header (ReadymadeUI Order History Header) */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mt-2 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-palette-base tracking-tight">
              {t.orderHistoryTitle || "Lịch sử đơn hàng"}
            </h1>
            {appliedEmail && ordersData && (
              <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-semibold bg-palette-primary/10 text-palette-primary">
                {totalElements} {t.ordersUnit || "đơn hàng"}
              </span>
            )}
          </div>
          <p className="text-sm sm:text-base text-palette-mute mt-1">
            {t.orderHistorySubtitle ||
              "Tra cứu và theo dõi tất cả các đơn hàng đã đặt theo email của bạn"}
          </p>
        </div>

        {user?.email && appliedEmail !== user.email && (
          <button
            type="button"
            onClick={() => {
              setEmailInput(user.email);
              setAppliedEmail(user.email);
              setPage(0);
            }}
            className="self-start md:self-auto text-xs sm:text-sm font-medium text-palette-primary hover:underline flex items-center gap-1.5"
          >
            <HiOutlineMail className="text-base" />
            <span>
              {locale === "vi"
                ? `Lọc theo email của tôi (${user.email})`
                : `Use my account email (${user.email})`}
            </span>
          </button>
        )}
      </div>

      {/* Filter Bar (Email + Order Code Search) */}
      <div className="bg-palette-card rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-4 sm:p-6 mb-6">
        <form
          onSubmit={handleFilterSubmit}
          className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end"
        >
          {/* Email filter */}
          <div className="md:col-span-5">
            <label className="block text-xs sm:text-sm font-semibold text-palette-base mb-1.5">
              {t.filterByEmail || "Lọc theo Email"}{" "}
              <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <HiOutlineMail className="w-5 h-5 text-palette-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder={
                  t.enterEmailToFilter ||
                  "Nhập email đặt hàng (VD: admin@example.com)..."
                }
                required
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-palette-fill/60 dark:bg-slate-900/60 text-palette-base text-sm focus:outline-none focus:ring-2 focus:ring-palette-primary/40 focus:border-palette-primary transition-all"
              />
            </div>
          </div>

          {/* Search Order Code */}
          <div className="md:col-span-4">
            <label className="block text-xs sm:text-sm font-semibold text-palette-base mb-1.5">
              {t.searchOrderCode || "Tìm mã đơn hàng"}
            </label>
            <div className="relative">
              <HiOutlineSearch className="w-5 h-5 text-palette-mute absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder={
                  t.searchOrderPlaceholder ||
                  "Nhập mã đơn hàng (VD: 1794559412)..."
                }
                className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-palette-fill/60 dark:bg-slate-900/60 text-palette-base text-sm focus:outline-none focus:ring-2 focus:ring-palette-primary/40 focus:border-palette-primary transition-all"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="md:col-span-3 flex items-center gap-2">
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-palette-primary hover:bg-opacity-90 text-palette-side font-semibold text-sm py-2.5 px-4 rounded-xl shadow-sm transition-all flex items-center justify-center gap-1.5 disabled:opacity-60"
            >
              <HiOutlineSearch className="w-4 h-4 shrink-0" />
              <span>{t.searchBtn || "Tìm kiếm"}</span>
            </button>

            <button
              type="button"
              onClick={handleResetFilters}
              title={t.resetFilter || "Đặt lại"}
              className="p-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-palette-mute hover:text-palette-base hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
            >
              <HiOutlineRefresh className="w-5 h-5" />
            </button>
          </div>
        </form>

        {/* Status Filter Tabs (ReadymadeUI E-commerce Order History Filter Tabs) */}
        <div className="mt-5 pt-4 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            {STATUS_TABS.map((tab) => {
              const isActive = selectedStatus === tab.key;
              return (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => handleStatusChange(tab.key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-all ${
                    isActive
                      ? "bg-palette-primary text-palette-side shadow-sm"
                      : "bg-gray-100/80 dark:bg-slate-800 text-palette-mute hover:text-palette-base hover:bg-gray-200/70 dark:hover:bg-slate-700"
                  }`}
                >
                  {t[tab.labelKey] || tab.defaultLabel}
                </button>
              );
            })}
          </div>

          {/* Page Size Selector */}
          <div className="flex items-center gap-2 text-xs text-palette-mute ml-auto">
            <span>{locale === "vi" ? "Hiển thị:" : "Show:"}</span>
            <select
              value={size}
              onChange={(e) => {
                setSize(Number(e.target.value));
                setPage(0);
              }}
              className="rounded-lg border border-gray-200 dark:border-gray-700 bg-palette-fill dark:bg-slate-800 text-palette-base px-2.5 py-1 text-xs focus:outline-none focus:border-palette-primary"
            >
              <option value={5}>5 / {t.pageLabel || "trang"}</option>
              <option value={10}>10 / {t.pageLabel || "trang"}</option>
              <option value={20}>20 / {t.pageLabel || "trang"}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="mb-6 p-4 rounded-xl bg-rose-50 dark:bg-rose-900/20 border border-rose-200 dark:border-rose-800 text-rose-600 dark:text-rose-300 text-sm flex items-center justify-between gap-4">
          <span>{error}</span>
          <button
            type="button"
            onClick={fetchOrders}
            className="px-3 py-1.5 rounded-lg bg-rose-100 dark:bg-rose-800/40 font-semibold text-xs hover:bg-rose-200 transition-colors shrink-0"
          >
            {locale === "vi" ? "Thử lại" : "Retry"}
          </button>
        </div>
      )}

      {/* Prompt when no email entered */}
      {!appliedEmail.trim() && !loading && (
        <div className="bg-palette-card rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-8 sm:p-12 text-center max-w-xl mx-auto my-6">
          <div className="w-16 h-16 rounded-full bg-palette-primary/10 text-palette-primary flex items-center justify-center mx-auto mb-4">
            <HiOutlineMail className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-palette-base mb-2">
            {t.enterEmailPromptTitle || "Nhập email để tra cứu đơn hàng"}
          </h2>
          <p className="text-sm text-palette-mute mb-6">
            {t.enterEmailPromptDesc ||
              "Vui lòng nhập địa chỉ email bạn đã dùng khi đặt hàng hoặc đăng nhập tài khoản để xem lịch sử đơn hàng."}
          </p>
          {!user && (
            <Link href="/login?redirect=/orders">
              <a className="inline-flex items-center justify-center bg-palette-primary text-palette-side px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-opacity-90 transition-all shadow-sm">
                {t.login || "Đăng nhập"}
              </a>
            </Link>
          )}
        </div>
      )}

      {/* Loading Skeleton */}
      {loading && (
        <div className="space-y-5">
          {[1, 2, 3].map((skeleton) => (
            <div
              key={skeleton}
              className="bg-palette-card rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm overflow-hidden animate-pulse"
            >
              <div className="bg-gray-100/70 dark:bg-slate-800/50 px-6 py-4 flex flex-wrap gap-6 justify-between">
                <div className="h-10 w-36 bg-gray-200 dark:bg-slate-700 rounded-lg" />
                <div className="h-10 w-36 bg-gray-200 dark:bg-slate-700 rounded-lg" />
                <div className="h-10 w-28 bg-gray-200 dark:bg-slate-700 rounded-lg" />
                <div className="h-8 w-28 bg-gray-200 dark:bg-slate-700 rounded-full" />
              </div>
              <div className="p-6 flex gap-4 items-center">
                <div className="w-20 h-20 bg-gray-200 dark:bg-slate-700 rounded-xl shrink-0" />
                <div className="flex-1 space-y-2.5">
                  <div className="h-4 w-1/3 bg-gray-200 dark:bg-slate-700 rounded" />
                  <div className="h-3 w-2/3 bg-gray-200 dark:bg-slate-700 rounded" />
                  <div className="h-3 w-24 bg-gray-200 dark:bg-slate-700 rounded" />
                </div>
                <div className="h-6 w-24 bg-gray-200 dark:bg-slate-700 rounded" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Empty State when email is applied but no orders match */}
      {!loading && appliedEmail.trim() && orders.length === 0 && !error && (
        <div className="bg-palette-card rounded-2xl border border-gray-200/80 dark:border-gray-800 shadow-sm p-8 sm:p-12 text-center max-w-xl mx-auto my-6">
          <div className="w-16 h-16 rounded-full bg-gray-100 dark:bg-slate-800 text-palette-mute flex items-center justify-center mx-auto mb-4">
            <HiOutlineShoppingBag className="w-8 h-8" />
          </div>
          <h2 className="text-lg sm:text-xl font-bold text-palette-base mb-2">
            {t.noOrdersFoundTitle || "Không tìm thấy đơn hàng nào"}
          </h2>
          <p className="text-sm text-palette-mute mb-2">
            {t.noOrdersFoundDesc ||
              "Chưa có đơn hàng nào khớp với bộ lọc hiện tại. Hãy thử kiểm tra lại địa chỉ email hoặc từ khóa tìm kiếm."}
          </p>
          <p className="text-xs text-palette-mute mb-6">
            Email: <strong className="text-palette-base">{appliedEmail}</strong>
            {appliedSearch && (
              <>
                {" "}
                • Mã đơn:{" "}
                <strong className="text-palette-base">{appliedSearch}</strong>
              </>
            )}
            {selectedStatus !== "ALL" && (
              <>
                {" "}
                • Trạng thái:{" "}
                <strong className="text-palette-base">{selectedStatus}</strong>
              </>
            )}
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {(appliedSearch || selectedStatus !== "ALL") && (
              <button
                type="button"
                onClick={() => {
                  setSearchInput("");
                  setAppliedSearch("");
                  setSelectedStatus("ALL");
                  setPage(0);
                }}
                className="px-5 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-sm font-medium text-palette-base hover:bg-gray-100 dark:hover:bg-slate-800 transition-colors"
              >
                {t.resetFilter || "Xóa bộ lọc mã đơn / trạng thái"}
              </button>
            )}
            <Link href="/">
              <a className="bg-palette-primary text-palette-side px-6 py-2.5 rounded-xl font-semibold text-sm hover:bg-opacity-90 transition-colors">
                {t.continueShopping || "Tiếp tục mua sắm"}
              </a>
            </Link>
          </div>
        </div>
      )}

      {/* Order Cards List (ReadymadeUI Tailwind E-commerce Order History Layout) */}
      {!loading && orders.length > 0 && (
        <div className="space-y-6">
          {orders.map((order) => {
            const statusBadge = getStatusBadgeConfig(order.status);
            const isExpanded = !!expandedOrderIds[order.id];
            const displayCode = order.orderCode ?? order.id;
            const totalItemsCount =
              order.items?.reduce((sum, item) => sum + (item.quantity || 0), 0) ||
              0;

            return (
              <div
                key={order.id}
                className="bg-palette-card rounded-2xl border border-gray-200/90 dark:border-gray-800 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
              >
                {/* Order Summary Header Bar */}
                <div className="bg-gray-50/90 dark:bg-slate-800/60 border-b border-gray-200/80 dark:border-gray-800 px-4 sm:px-6 py-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-x-8 gap-y-3 flex-1">
                      {/* Order Code */}
                      <div>
                        <p className="text-xs text-palette-mute font-medium">
                          {t.orderIdLabel || "Mã đơn hàng"}
                        </p>
                        <div className="flex items-center gap-1.5 mt-0.5">
                          <span className="text-sm sm:text-base font-bold text-palette-base font-mono">
                            #{displayCode}
                          </span>
                          <button
                            type="button"
                            onClick={() => handleCopyOrderCode(displayCode)}
                            title="Sao chép mã đơn hàng"
                            className="text-palette-mute hover:text-palette-primary transition-colors p-0.5"
                          >
                            <HiOutlineClipboardCopy className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Order Date */}
                      <div>
                        <p className="text-xs text-palette-mute font-medium">
                          {t.orderDateLabel || "Ngày đặt"}
                        </p>
                        <p className="text-xs sm:text-sm font-semibold text-palette-base mt-0.5 flex items-center gap-1">
                          <HiOutlineCalendar className="w-4 h-4 text-palette-mute hidden sm:inline" />
                          <span>
                            {formatDate(order.orderDate || order.createdDate)}
                          </span>
                        </p>
                      </div>

                      {/* Customer Email */}
                      <div className="col-span-2 sm:col-span-1 min-w-0">
                        <p className="text-xs text-palette-mute font-medium">
                          Email
                        </p>
                        <p
                          className="text-xs sm:text-sm font-medium text-palette-base mt-0.5 truncate max-w-[200px]"
                          title={order.email}
                        >
                          {truncateText(order.email, 28)}
                        </p>
                      </div>

                      {/* Total Amount */}
                      <div>
                        <p className="text-xs text-palette-mute font-medium">
                          {t.orderTotalLabel || "Tổng cộng"} ({totalItemsCount}{" "}
                          {locale === "vi" ? "SP" : "items"})
                        </p>
                        <p className="text-sm sm:text-base font-bold text-palette-primary mt-0.5">
                          {formatPrice(order.totalAmount)}
                        </p>
                      </div>
                    </div>

                    {/* Status Badge */}
                    <div className="flex items-center gap-2">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold border ${statusBadge.bgClass}`}
                      >
                        <span
                          className={`w-2 h-2 rounded-full ${statusBadge.dotClass}`}
                        />
                        {statusBadge.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Order Items List */}
                <div className="divide-y divide-gray-100 dark:divide-gray-800 px-4 sm:px-6">
                  {order.items && order.items.length > 0 ? (
                    order.items.map((item) => {
                      const product = item.product;
                      const unitPrice = item.price ?? product?.price ?? 0;
                      const lineTotal = unitPrice * (item.quantity || 1);

                      return (
                        <div
                          key={item.id}
                          className="py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                        >
                          <div className="flex items-start sm:items-center gap-4 flex-1 min-w-0">
                            {/* Product Image */}
                            <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden bg-gray-50 dark:bg-slate-800 shrink-0 flex items-center justify-center">
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                              <img
                                src={product?.imageUrl || FALLBACK_IMAGE}
                                alt={product?.name || "Product"}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  (e.target as HTMLImageElement).src =
                                    FALLBACK_IMAGE;
                                }}
                              />
                            </div>

                            {/* Product Info */}
                            <div className="flex-1 min-w-0 overflow-hidden">
                              {product?.category?.name && (
                                <span
                                  className="inline-block max-w-[180px] truncate text-[11px] font-medium px-2 py-0.5 rounded-md bg-palette-primary/10 text-palette-primary mb-1"
                                  title={product.category.name}
                                >
                                  {truncateText(product.category.name, 25)}
                                </span>
                              )}

                              <h3
                                className="text-sm sm:text-base font-bold text-palette-base truncate max-w-xl"
                                title={
                                  product?.name ||
                                  `Sản phẩm #${product?.id || item.id}`
                                }
                              >
                                {truncateText(
                                  product?.name ||
                                    `Sản phẩm #${product?.id || item.id}`,
                                  65
                                )}
                              </h3>

                              {product?.description && (
                                <p
                                  className="text-xs text-palette-mute mt-1 max-w-xl truncate"
                                  title={product.description}
                                >
                                  {truncateText(product.description, 90)}
                                </p>
                              )}

                              <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-xs sm:text-sm text-palette-mute">
                                <span>
                                  {t.unitPriceLabel || "Đơn giá"}:{" "}
                                  <strong className="text-palette-base font-medium">
                                    {formatPrice(unitPrice)}
                                  </strong>
                                </span>
                                <span>•</span>
                                <span>
                                  {t.quantityShort || "SL"}:{" "}
                                  <strong className="text-palette-base font-medium">
                                    {locale === "vi"
                                      ? changeNumbersFormatEnToVi(item.quantity)
                                      : item.quantity}
                                  </strong>
                                </span>
                              </div>
                            </div>
                          </div>

                          {/* Item Subtotal */}
                          <div className="flex sm:flex-col items-center sm:items-end justify-between border-t sm:border-t-0 pt-3 sm:pt-0 border-gray-100 dark:border-gray-800 shrink-0">
                            <span className="text-xs text-palette-mute sm:mb-1">
                              {locale === "vi" ? "Thành tiền" : "Subtotal"}
                            </span>
                            <span className="text-sm sm:text-base font-bold text-palette-base">
                              {formatPrice(lineTotal)}
                            </span>
                          </div>
                        </div>
                      );
                    })
                  ) : (
                    <div className="py-6 text-sm text-palette-mute text-center">
                      {locale === "vi"
                        ? "Không có chi tiết sản phẩm."
                        : "No item details available."}
                    </div>
                  )}
                </div>

                {/* Expandable Customer & Delivery Details */}
                {isExpanded && (
                  <div className="bg-gray-50/60 dark:bg-slate-800/30 border-t border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-4 text-xs sm:text-sm">
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                      <div className="flex items-start gap-2.5 min-w-0">
                        <HiOutlineUser className="w-4 h-4 text-palette-primary mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-palette-mute text-xs">
                            {t.recipientLabel || "Người nhận"}
                          </p>
                          <p
                            className="font-semibold text-palette-base mt-0.5 truncate"
                            title={order.customerName || "—"}
                          >
                            {truncateText(order.customerName || "—", 35)}
                          </p>
                          <p
                            className="text-palette-mute text-xs mt-0.5 truncate"
                            title={order.email}
                          >
                            {truncateText(order.email, 35)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 min-w-0">
                        <HiOutlinePhone className="w-4 h-4 text-palette-primary mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-palette-mute text-xs">
                            {t.checkoutPhone || "Số điện thoại"}
                          </p>
                          <p
                            className="font-semibold text-palette-base mt-0.5 truncate"
                            title={order.phone || "—"}
                          >
                            {truncateText(order.phone || "—", 20)}
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-2.5 sm:col-span-2 lg:col-span-1 min-w-0">
                        <HiOutlineLocationMarker className="w-4 h-4 text-palette-primary mt-0.5 shrink-0" />
                        <div className="min-w-0 flex-1">
                          <p className="text-palette-mute text-xs">
                            {t.shippingAddressLabel || "Địa chỉ giao hàng"}
                          </p>
                          <p
                            className="font-semibold text-palette-base mt-0.5 truncate"
                            title={formatAddress(order)}
                          >
                            {truncateText(formatAddress(order), 55)}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )}

                {/* Order Card Footer Actions */}
                <div className="bg-palette-card border-t border-gray-100 dark:border-gray-800 px-4 sm:px-6 py-3.5 flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-palette-mute min-w-0 max-w-[260px] sm:max-w-xs">
                    <HiOutlineUser className="w-4 h-4 text-palette-mute shrink-0" />
                    <span
                      className="truncate"
                      title={`${order.customerName} • ${order.phone}`}
                    >
                      {truncateText(order.customerName, 25)} • {order.phone}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 ml-auto">
                    <button
                      type="button"
                      onClick={() => toggleOrderDetails(order.id)}
                      className="px-3.5 py-2 rounded-xl border border-gray-200 dark:border-gray-700 text-xs sm:text-sm font-medium text-palette-base hover:bg-gray-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1.5"
                    >
                      <span>
                        {isExpanded
                          ? t.hideOrderDetails || "Thu gọn chi tiết"
                          : t.viewOrderDetails || "Chi tiết đơn hàng"}
                      </span>
                      {isExpanded ? (
                        <HiOutlineChevronUp className="w-4 h-4" />
                      ) : (
                        <HiOutlineChevronDown className="w-4 h-4" />
                      )}
                    </button>

                    {order.checkoutUrl &&
                      order.status?.toUpperCase() === "PENDING" && (
                        <a
                          href={order.checkoutUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs sm:text-sm font-semibold transition-colors flex items-center gap-1.5 shadow-sm"
                        >
                          <span>{t.payNow || "Thanh toán ngay"}</span>
                          <HiOutlineExternalLink className="w-4 h-4" />
                        </a>
                      )}

                    <button
                      type="button"
                      onClick={() => handleBuyAgain(order)}
                      className="px-4 py-2 rounded-xl bg-palette-primary hover:bg-opacity-90 text-palette-side text-xs sm:text-sm font-semibold transition-colors shadow-sm"
                    >
                      {t.buyAgain || "Mua lại"}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination Bar */}
      {!loading && totalPages > 1 && (
        <div className="mt-8 flex flex-col sm:flex-row items-center justify-between gap-4 bg-palette-card rounded-2xl border border-gray-200/80 dark:border-gray-800 px-5 py-4 shadow-sm">
          <p className="text-xs sm:text-sm text-palette-mute">
            {t.pageLabel || "Trang"}{" "}
            <strong className="text-palette-base">{currentPage + 1}</strong> /{" "}
            <strong className="text-palette-base">{totalPages}</strong> (
            {totalElements} {t.ordersUnit || "đơn hàng"})
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
              className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs sm:text-sm font-medium text-palette-base hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {t.prevPage || "Trước"}
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx)
              .filter(
                (idx) =>
                  idx === 0 ||
                  idx === totalPages - 1 ||
                  Math.abs(idx - currentPage) <= 2
              )
              .map((pageIdx, arrIdx, arr) => {
                const prevIdx = arr[arrIdx - 1];
                const showEllipsis =
                  typeof prevIdx === "number" && pageIdx - prevIdx > 1;

                return (
                  <React.Fragment key={pageIdx}>
                    {showEllipsis && (
                      <span className="px-2 text-palette-mute text-xs">
                        ...
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setPage(pageIdx)}
                      className={`w-9 h-9 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                        pageIdx === currentPage
                          ? "bg-palette-primary text-palette-side shadow-sm"
                          : "border border-gray-200 dark:border-gray-700 text-palette-base hover:bg-gray-100 dark:hover:bg-slate-800"
                      }`}
                    >
                      {pageIdx + 1}
                    </button>
                  </React.Fragment>
                );
              })}

            <button
              type="button"
              disabled={currentPage >= totalPages - 1}
              onClick={() => setPage((p) => Math.min(totalPages - 1, p + 1))}
              className="px-3.5 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 text-xs sm:text-sm font-medium text-palette-base hover:bg-gray-100 dark:hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
            >
              {t.nextPage || "Sau"}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default OrdersPage;

