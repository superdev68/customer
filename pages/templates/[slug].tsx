import React, { useEffect, useMemo, useState } from "react";
import type { GetServerSideProps, NextPage } from "next";
import Head from "next/head";
import Link from "next/link";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { toast } from "react-toastify";
import {
  HiOutlineHeart,
  HiHeart,
  HiOutlineExternalLink,
  HiOutlineShare,
  HiOutlineChevronLeft,
  HiOutlineChevronRight,
  HiOutlineX,
  HiOutlineArrowsExpand,
  HiOutlineLink,
  HiOutlineGlobeAlt,
  HiOutlineDuplicate,
  HiOutlineShoppingBag,
} from "react-icons/hi";
import { FaFacebookF, FaTwitter } from "react-icons/fa";
import {
  formatCompactNumber,
  formatTemplatePrice,
  getRelatedTemplates,
  getTemplateBySlug,
  likeTemplate,
  recordTemplateUse,
  resolveImageUrl,
} from "../../services/templateService";
import { ITemplate } from "../../lib/types/template";
import { IUserInfoRootState } from "../../lib/types/user";
import TemplateCard from "../../components/templates/TemplateCard";
import TemplateOrderModal from "../../components/templates/TemplateOrderModal";
import InteractiveCanvasPreview, {
  ICanvasPage,
} from "../../components/templates/InteractiveCanvasPreview";

interface TemplateDetailPageProps {
  template: ITemplate | null;
  relatedTemplates: ITemplate[];
  error?: string;
}

const TemplateDetailPage: NextPage<TemplateDetailPageProps> = ({
  template,
  relatedTemplates = [],
  error,
}) => {
  const router = useRouter();
  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );
  const resolvedUserId = Number(userInfo?.id ?? userInfo?._id);
  const isLoggedIn = Boolean(userInfo && Number.isFinite(resolvedUserId) && resolvedUserId > 0);

  const [activeImageIdx, setActiveImageIdx] = useState<number>(0);
  const [lightboxOpen, setLightboxOpen] = useState<boolean>(false);
  const [zoomLevel, setZoomLevel] = useState<number>(1);
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [didDrag, setDidDrag] = useState<boolean>(false);
  const [likeCount, setLikeCount] = useState<number>(template?.likeCount || 0);
  const [useCount, setUseCount] = useState<number>(template?.useCount || 0);
  const [hasLiked, setHasLiked] = useState<boolean>(false);
  const [liking, setLiking] = useState<boolean>(false);
  const [orderModalOpen, setOrderModalOpen] = useState<boolean>(false);

  const resetZoom = () => {
    setZoomLevel(1);
    setPanOffset({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const openZoomViewer = (initialZoom = 1.5) => {
    setLightboxOpen(true);
    setZoomLevel(initialZoom);
    setPanOffset({ x: 0, y: 0 });
    setIsDragging(false);
  };

  const handleZoomIn = () => {
    setZoomLevel((prev) => Math.min(3.5, Number((prev + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoomLevel((prev) => {
      const next = Math.max(0.5, Number((prev - 0.25).toFixed(2)));
      if (next <= 1) setPanOffset({ x: 0, y: 0 });
      return next;
    });
  };

  useEffect(() => {
    setActiveImageIdx(0);
    setLightboxOpen(false);
    setOrderModalOpen(false);
    resetZoom();
    setLikeCount(template?.likeCount || 0);
    setUseCount(template?.useCount || 0);
    if (template?.id && typeof window !== "undefined") {
      try {
        setHasLiked(Boolean(localStorage.getItem(`template_liked_${template.id}`)));
      } catch {
        setHasLiked(false);
      }
    }
  }, [template?.id, template?.likeCount, template?.useCount]);

  // Tự động mở modal đặt hàng khi vừa đăng nhập quay lại từ ?openOrder=1
  useEffect(() => {
    if (
      router.isReady &&
      router.query.openOrder === "1" &&
      isLoggedIn &&
      template &&
      Number(template.price || 0) > 0
    ) {
      setOrderModalOpen(true);
      router.replace(`/templates/${template.slug}`, undefined, { shallow: true });
    }
  }, [router, isLoggedIn, template]);

  // Hỗ trợ phím tắt ESC, mũi tên, +, -, 0 và khóa scroll nền khi mở Zoom Viewer
  useEffect(() => {
    if (!lightboxOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLightboxOpen(false);
      else if (e.key === "ArrowLeft") handlePrevImage();
      else if (e.key === "ArrowRight") handleNextImage();
      else if (e.key === "+" || e.key === "=") handleZoomIn();
      else if (e.key === "-") handleZoomOut();
      else if (e.key === "0") resetZoom();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  });

  const galleryImages = useMemo(() => {
    if (!template) return [];
    const list: { url: string; alt: string }[] = [];
    if (template.coverUrl) {
      list.push({ url: resolveImageUrl(template.coverUrl), alt: template.title });
    }
    if (Array.isArray(template.images)) {
      template.images.forEach((img, idx) => {
        const resolved = resolveImageUrl(img.url);
        if (resolved && !list.some((item) => item.url === resolved)) {
          list.push({
            url: resolved,
            alt: img.alt || `${template.title} - preview ${idx + 1}`,
          });
        }
      });
    }
    return list;
  }, [template]);

  // Danh sách các Page cho Interactive Canvas (lấy tên page từ cột alt của template_images)
  const canvasPages: ICanvasPage[] = useMemo(() => {
    if (!template) return [];
    const pages: ICanvasPage[] = [];
    if (Array.isArray(template.images) && template.images.length > 0) {
      template.images.forEach((img, idx) => {
        const resolved = resolveImageUrl(img.url);
        if (resolved) {
          pages.push({
            url: resolved,
            label: img.alt?.trim() || (idx === 0 ? "Overview" : `Page ${idx + 1}`),
          });
        }
      });
    }
    if (pages.length === 0 && template.coverUrl) {
      pages.push({
        url: resolveImageUrl(template.coverUrl),
        label: "Overview",
      });
    }
    return pages;
  }, [template]);

  if (error || !template) {
    return (
      <div className="min-h-[60vh] bg-white dark:bg-[#1E1E1E] flex flex-col items-center justify-center px-6 py-24 text-center">
        <h1 className="text-[24px] font-semibold text-[#1E1E1E] dark:text-white mb-2">
          Không tìm thấy Template
        </h1>
        <p className="text-[14px] text-[#6B6B6B] dark:text-[#A3A3A3] mb-6 max-w-md">
          {error || "Template bạn đang tìm kiếm không tồn tại hoặc đã bị gỡ bỏ."}
        </p>
        <Link href="/">
          <a className="inline-flex items-center justify-center h-[40px] px-5 rounded-[8px] bg-[#0D99FF] hover:bg-[#007BE5] text-white text-[14px] font-medium transition-colors">
            ← Quay lại trang chủ
          </a>
        </Link>
      </div>
    );
  }

  const isFree = Number(template.price || 0) <= 0;
  const priceLabel = formatTemplatePrice(template.price, template.currency);
  const avatarSrc = template.creator?.avatarUrl
    ? resolveImageUrl(template.creator.avatarUrl)
    : "";

  const handleLike = async () => {
    if (hasLiked || liking) return;
    try {
      setLiking(true);
      const res = await likeTemplate(template.id);
      setLikeCount(res?.likeCount ?? likeCount + 1);
      setHasLiked(true);
      try {
        localStorage.setItem(`template_liked_${template.id}`, "1");
      } catch {
        // ignore
      }
      toast.success("Đã yêu thích template!");
    } catch {
      toast.error("Không thể ghi nhận lượt thích lúc này.");
    } finally {
      setLiking(false);
    }
  };

  const handleUseTemplate = () => {
    if (!isFree) {
      if (!isLoggedIn) {
        toast.info("Vui lòng đăng nhập để đặt template.");
        const redirectTarget = `/templates/${template.slug}?openOrder=1`;
        router.push(`/login?redirect=${encodeURIComponent(redirectTarget)}`);
        return;
      }
      setOrderModalOpen(true);
      return;
    }

    recordTemplateUse(template.id)
      .then((res) => {
        if (res?.useCount) setUseCount(res.useCount);
      })
      .catch(() => {});

    if (template.sourceUrl) {
      window.open(template.sourceUrl, "_blank", "noopener,noreferrer");
    }
  };

  const handleShare = async (channel: "copy" | "facebook" | "twitter" = "copy") => {
    const currentUrl = typeof window !== "undefined" ? window.location.href : "";
    if (!currentUrl) return;

    if (channel === "copy") {
      try {
        if (navigator?.clipboard) {
          await navigator.clipboard.writeText(currentUrl);
          toast.success("Đã sao chép liên kết!");
        }
      } catch {
        toast.info("Hãy sao chép đường dẫn trên thanh địa chỉ.");
      }
      return;
    }

    if (channel === "facebook") {
      window.open(
        `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(currentUrl)}`,
        "_blank",
        "width=600,height=420"
      );
    } else if (channel === "twitter") {
      window.open(
        `https://twitter.com/intent/tweet?url=${encodeURIComponent(currentUrl)}&text=${encodeURIComponent(template.title)}`,
        "_blank",
        "width=600,height=420"
      );
    }
  };

  const handlePrevImage = () => {
    resetZoom();
    setActiveImageIdx((prev) =>
      prev === 0 ? Math.max(0, galleryImages.length - 1) : prev - 1
    );
  };

  const handleNextImage = () => {
    resetZoom();
    setActiveImageIdx((prev) =>
      prev >= galleryImages.length - 1 ? 0 : prev + 1
    );
  };

  const handleViewerWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.deltaY < 0) {
      setZoomLevel((prev) => Math.min(3.5, Number((prev + 0.15).toFixed(2))));
    } else {
      setZoomLevel((prev) => {
        const next = Math.max(0.5, Number((prev - 0.15).toFixed(2)));
        if (next <= 1) setPanOffset({ x: 0, y: 0 });
        return next;
      });
    }
  };

  const handleViewerMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomLevel <= 1) return;
    e.preventDefault();
    setIsDragging(true);
    setDidDrag(false);
    setDragStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
  };

  const handleViewerMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!isDragging) return;
    const nextX = e.clientX - dragStart.x;
    const nextY = e.clientY - dragStart.y;
    if (Math.abs(nextX - panOffset.x) > 3 || Math.abs(nextY - panOffset.y) > 3) {
      setDidDrag(true);
    }
    setPanOffset({ x: nextX, y: nextY });
  };

  const handleViewerMouseUp = () => {
    setIsDragging(false);
  };

  const handleImageClickInViewer = (e: React.MouseEvent<HTMLImageElement>) => {
    e.stopPropagation();
    if (didDrag) {
      setDidDrag(false);
      return;
    }
    if (zoomLevel > 1) {
      resetZoom();
    } else {
      setZoomLevel(2);
    }
  };

  const formattedDate =
    template.publishedDate || template.createdDate
      ? new Date(template.publishedDate || template.createdDate || "").toLocaleDateString(
          "vi-VN",
          { day: "2-digit", month: "2-digit", year: "numeric" }
        )
      : null;

  return (
    <>
      <Head>
        <title>{template.title} | Community Template</title>
        <meta
          name="description"
          content={template.summary || `Xem chi tiết và mở template ${template.title}`}
        />
      </Head>

      {/* Figma Community File Detail Wrapper */}
      <div className="figma-detail-page min-h-screen bg-white dark:bg-palette-fill text-[#1E1E1E] dark:text-slate-100 transition-colors">
        <style>{`
          .figma-detail-page {
            font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
          }
          .figma-about-content {
            font-size: 15px;
            line-height: 1.7;
            color: #333333;
          }
          .figma-about-content *:not(pre):not(code):not(mark) {
            background-color: transparent !important;
          }
          .dark .figma-about-content {
            color: #CBD5E1;
          }
          .dark .figma-about-content *:not(pre):not(code):not(a) {
            background-color: transparent !important;
            color: #CBD5E1 !important;
          }
          .figma-about-content h1,
          .figma-about-content h2,
          .figma-about-content h3,
          .figma-about-content h4 {
            font-weight: 600;
            color: #1E1E1E;
            margin-top: 1.5em;
            margin-bottom: 0.6em;
            letter-spacing: -0.015em;
          }
          .dark .figma-about-content h1,
          .dark .figma-about-content h2,
          .dark .figma-about-content h3,
          .dark .figma-about-content h4,
          .dark .figma-about-content strong,
          .dark .figma-about-content b {
            color: #F8FAFC !important;
          }
          .figma-about-content h2 { font-size: 20px; }
          .figma-about-content h3 { font-size: 17px; }
          .figma-about-content p { margin-bottom: 1em; }
          .figma-about-content ul,
          .figma-about-content ol {
            padding-left: 1.4em;
            margin-bottom: 1em;
          }
          .figma-about-content ul { list-style-type: disc; }
          .figma-about-content ol { list-style-type: decimal; }
          .figma-about-content li { margin-bottom: 0.35em; }
          .figma-about-content a {
            color: #0D99FF !important;
            text-decoration: none;
          }
          .figma-about-content a:hover {
            text-decoration: underline;
          }
          .figma-about-content img {
            max-width: 100%;
            height: auto;
            border-radius: 10px;
            border: 1px solid #E6E6E6;
            margin: 1.25em 0;
          }
          .dark .figma-about-content img {
            border-color: #334155;
          }
          .figma-about-content blockquote {
            border-left: 3px solid #E6E6E6;
            padding-left: 16px;
            color: #6B6B6B;
            margin: 1.25em 0;
          }
          .dark .figma-about-content blockquote {
            border-left-color: #475569;
            color: #94A3B8 !important;
          }
          .figma-about-content pre,
          .figma-about-content code {
            font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
            font-size: 13px;
            background: #F5F5F5 !important;
            border-radius: 6px;
          }
          .figma-about-content code { padding: 2px 6px; }
          .figma-about-content pre { padding: 14px 16px; overflow-x: auto; margin: 1.25em 0; }
          .dark .figma-about-content pre,
          .dark .figma-about-content code {
            background: #1E293B !important;
            color: #E2E8F0 !important;
          }
        `}</style>

        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 lg:px-10 pt-6 pb-20">
          {/* 1. Breadcrumb mảnh chuẩn Figma Community */}
          <nav className="flex flex-wrap items-center gap-1.5 text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3] mb-6">
            <Link href="/templates">
              <a className="hover:text-[#1E1E1E] dark:hover:text-white hover:underline transition-colors">
                Website templates
              </a>
            </Link>
            {template.category?.name && (
              <>
                <span className="text-[#CCCCCC] dark:text-[#555555]">/</span>
                <span className="hover:text-[#1E1E1E] dark:hover:text-white">
                  {template.category.name}
                </span>
              </>
            )}
            <span className="text-[#CCCCCC] dark:text-[#555555]">/</span>
            <span className="text-[#1E1E1E] dark:text-white font-medium truncate max-w-[280px] sm:max-w-md">
              {template.title}
            </span>
          </nav>

          {/* 2. Top Header: Trái (Creator + Title + Meta) | Phải (CTA Buttons) */}
          <div className="flex flex-col lg:flex-row lg:items-end lg:justify-between gap-6 mb-7">
            <div className="min-w-0 flex-1 space-y-2.5">
              {/* Creator row */}
              {template.creator && (
                <div className="flex items-center gap-2">
                  {avatarSrc ? (
                    <img
                      src={avatarSrc}
                      alt={template.creator.name}
                      className="w-6 h-6 rounded-full object-cover border border-black/10 dark:border-white/10 shrink-0"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-[#1E1E1E] dark:bg-white text-white dark:text-[#1E1E1E] text-[11px] font-semibold flex items-center justify-center shrink-0">
                      {template.creator.name.charAt(0).toUpperCase()}
                    </div>
                  )}

                  {template.creator.profileUrl ? (
                    <a
                      href={template.creator.profileUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[14px] font-medium text-[#1E1E1E] dark:text-white hover:underline"
                    >
                      {template.creator.name}
                    </a>
                  ) : (
                    <span className="text-[14px] font-medium text-[#1E1E1E] dark:text-white">
                      {template.creator.name}
                    </span>
                  )}
                </div>
              )}

              {/* Title */}
              <h1 className="text-[28px] sm:text-[34px] font-semibold tracking-[-0.025em] leading-[1.18] text-[#1E1E1E] dark:text-white">
                {template.title}
              </h1>

              {/* Meta line: Design file • Free • Likes • Users */}
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[13px] text-[#6B6B6B] dark:text-[#A3A3A3] pt-0.5">
                <span className="inline-flex items-center gap-1.5 font-medium text-[#1E1E1E] dark:text-[#E5E5E5]">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 38 57" fill="none">
                    <path d="M19 28.5A9.5 9.5 0 1 1 38 28.5A9.5 9.5 0 1 1 19 28.5Z" fill="#1ABCFE" />
                    <path d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19V47.5A9.5 9.5 0 1 1 0 47.5Z" fill="#0ACF83" />
                    <path d="M19 0V19H28.5A9.5 9.5 0 1 0 19 0Z" fill="#FF7262" />
                    <path d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5Z" fill="#F24E1E" />
                    <path d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5Z" fill="#A259FF" />
                  </svg>
                  Design file
                </span>

                <span className="text-[#D4D4D4] dark:text-[#555555]">•</span>

                <span
                  className={`font-medium ${
                    isFree ? "text-[#1E1E1E] dark:text-[#E5E5E5]" : "text-[#0D99FF] font-semibold"
                  }`}
                >
                  {isFree ? "Free" : priceLabel}
                </span>

                <span className="text-[#D4D4D4] dark:text-[#555555]">•</span>

                <span className="inline-flex items-center gap-1">
                  <HiOutlineHeart className="w-3.5 h-3.5" />
                  {formatCompactNumber(likeCount)}
                </span>

                <span className="text-[#D4D4D4] dark:text-[#555555]">•</span>

                <span className="inline-flex items-center gap-1">
                  <HiOutlineDuplicate className="w-3.5 h-3.5" />
                  {formatCompactNumber(useCount)} users
                </span>
              </div>
            </div>

            {/* Action Buttons Row (Figma #0D99FF Primary + Outlined Secondary) */}
            <div className="flex flex-wrap items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleUseTemplate}
                className="inline-flex items-center justify-center gap-2 h-[40px] px-5 rounded-[8px] bg-[#0D99FF] hover:bg-[#007BE5] active:bg-[#0066CC] text-white text-[14px] font-medium transition-colors shadow-[0_1px_2px_rgba(0,0,0,0.06)]"
              >
                <span>{isFree ? "Open in Figma" : `Đặt hàng (${priceLabel})`}</span>
                {isFree ? (
                  <HiOutlineExternalLink className="w-4 h-4" />
                ) : (
                  <HiOutlineShoppingBag className="w-4 h-4" />
                )}
              </button>

              {template.previewUrl && (
                <a
                  href={template.previewUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-1.5 h-[40px] px-4 rounded-[8px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[#1E1E1E] dark:text-white text-[14px] font-medium transition-colors"
                >
                  <HiOutlineGlobeAlt className="w-4 h-4" />
                  <span>Preview</span>
                </a>
              )}

              <button
                type="button"
                onClick={handleLike}
                disabled={hasLiked || liking}
                className={`inline-flex items-center justify-center gap-1.5 h-[40px] px-3.5 rounded-[8px] border text-[14px] font-medium transition-colors ${
                  hasLiked
                    ? "border-[#FFCDD8] bg-[#FFF0F3] text-[#F24822] dark:bg-[#3B1E24] dark:border-[#6B2D38] dark:text-[#FF6B6B]"
                    : "border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[#1E1E1E] dark:text-white"
                }`}
                title="Like this template"
              >
                {hasLiked ? (
                  <HiHeart className="w-[18px] h-[18px] text-[#F24822]" />
                ) : (
                  <HiOutlineHeart className="w-[18px] h-[18px]" />
                )}
                <span>{formatCompactNumber(likeCount)}</span>
              </button>

              <button
                type="button"
                onClick={() => handleShare("copy")}
                className="inline-flex items-center justify-center w-[40px] h-[40px] rounded-[8px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[#1E1E1E] dark:text-white transition-colors"
                title="Copy link"
                aria-label="Share"
              >
                <HiOutlineShare className="w-[18px] h-[18px]" />
              </button>
            </div>
          </div>

          {/* 3. Interactive Preview Frame Full-Width (Figma Canvas Style) */}
          {galleryImages.length > 0 && (
            <div className="mb-9">
              <div className="group relative w-full rounded-[12px] overflow-hidden border border-[#E6E6E6] dark:border-[#383838] bg-[#F5F5F5] dark:bg-[#2C2C2C]">
                <div
                  className="aspect-[16/9] w-full flex items-center justify-center cursor-zoom-in overflow-hidden"
                  onClick={() => openZoomViewer(1.5)}
                >
                  <img
                    src={galleryImages[activeImageIdx]?.url}
                    alt={galleryImages[activeImageIdx]?.alt || template.title}
                    className="w-full h-full object-contain sm:object-cover select-none transition-transform duration-300 group-hover:scale-[1.01]"
                  />
                </div>

                {/* Prev / Next buttons */}
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePrevImage();
                      }}
                      className="absolute left-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-[#2C2C2C]/95 border border-[#E6E6E6] dark:border-[#444444] text-[#1E1E1E] dark:text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center opacity-90 hover:opacity-100 hover:scale-105 transition-all"
                      aria-label="Previous preview"
                    >
                      <HiOutlineChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleNextImage();
                      }}
                      className="absolute right-4 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/95 dark:bg-[#2C2C2C]/95 border border-[#E6E6E6] dark:border-[#444444] text-[#1E1E1E] dark:text-white shadow-[0_2px_8px_rgba(0,0,0,0.12)] flex items-center justify-center opacity-90 hover:opacity-100 hover:scale-105 transition-all"
                      aria-label="Next preview"
                    >
                      <HiOutlineChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Floating Bottom-Right Control Bar (Slide counter + Fullscreen) */}
                <div className="absolute bottom-3.5 right-3.5 flex items-center gap-1.5">
                  {galleryImages.length > 1 && (
                    <span className="h-[32px] px-2.5 rounded-[8px] bg-white/95 dark:bg-[#1E1E1E]/90 border border-[#E6E6E6] dark:border-[#444444] text-[12px] font-medium text-[#1E1E1E] dark:text-white inline-flex items-center shadow-sm">
                      {activeImageIdx + 1} / {galleryImages.length}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      openZoomViewer(1);
                    }}
                    className="h-[32px] px-2.5 rounded-[8px] bg-white/95 dark:bg-[#1E1E1E]/90 border border-[#E6E6E6] dark:border-[#444444] text-[12px] font-medium text-[#1E1E1E] dark:text-white inline-flex items-center gap-1.5 shadow-sm hover:bg-white dark:hover:bg-[#2C2C2C] transition-colors"
                    title="Xem toàn màn hình"
                  >
                    <HiOutlineArrowsExpand className="w-3.5 h-3.5" />
                    <span className="hidden sm:inline">Expand</span>
                  </button>
                </div>
              </div>

              {/* Thumbnail Strip */}
              {galleryImages.length > 1 && (
                <div className="mt-3.5 flex items-center gap-2.5 overflow-x-auto pb-1">
                  {galleryImages.map((img, idx) => (
                    <button
                      key={`${img.url}-${idx}`}
                      type="button"
                      onClick={() => setActiveImageIdx(idx)}
                      className={`relative w-[108px] sm:w-[128px] aspect-[16/10] rounded-[8px] overflow-hidden shrink-0 border-2 transition-all bg-[#F5F5F5] dark:bg-[#2C2C2C] ${
                        activeImageIdx === idx
                          ? "border-[#0D99FF] opacity-100"
                          : "border-transparent opacity-65 hover:opacity-100"
                      }`}
                    >
                      <img
                        src={img.url}
                        alt={img.alt}
                        className="w-full h-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. Divider Tab Bar (Chỉ có About — đã bỏ Comments theo yêu cầu) */}
          <div className="border-b border-[#E6E6E6] dark:border-[#383838] mb-8">
            <div className="flex items-center gap-6">
              <span className="inline-block pb-3 text-[14px] font-semibold text-[#1E1E1E] dark:text-white border-b-2 border-[#1E1E1E] dark:border-white -mb-[1px]">
                About
              </span>
            </div>
          </div>

          {/* 5. Main 2-Column Content (Flat Figma Community Layout) */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
            {/* Cột trái (8 cols): Description / About */}
            <div className="lg:col-span-8 min-w-0">
              {template.summary && (
                <p className="text-[16px] leading-[1.65] font-normal text-[#1E1E1E] dark:text-[#F0F0F0] mb-6">
                  {template.summary}
                </p>
              )}

              {template.description ? (
                <div
                  className="figma-about-content"
                  dangerouslySetInnerHTML={{ __html: template.description }}
                />
              ) : (
                !template.summary && (
                  <p className="text-[14px] text-[#6B6B6B] dark:text-[#A3A3A3]">
                    Mẫu giao diện thiết kế chuyên nghiệp, tối ưu bố cục và dễ dàng tùy chỉnh.
                  </p>
                )
              )}

              {/* Interactive Canvas Preview (Page dropdown + Zoom -/%/+ + Fullscreen / Figma Embed) */}
              <InteractiveCanvasPreview
                title={template.title}
                previewUrl={template.previewUrl}
                pages={canvasPages}
                onOpenFullscreen={(pageIdx) => {
                  const targetUrl = canvasPages[pageIdx]?.url;
                  const galleryIdx = galleryImages.findIndex((g) => g.url === targetUrl);
                  if (galleryIdx >= 0) {
                    setActiveImageIdx(galleryIdx);
                  }
                  openZoomViewer(1);
                }}
              />
            </div>

            {/* Cột phải (4 cols): Flat Metadata Sidebar chuẩn Figma Community */}
            <aside className="lg:col-span-4 space-y-6">
              {/* Tags */}
              {template.tags && template.tags.length > 0 && (
                <div>
                  <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B] dark:text-[#A3A3A3] mb-3">
                    Tags
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {template.tags.map((tag) => (
                      <Link
                        key={tag.id}
                        href={`/templates?tag=${encodeURIComponent(tag.slug)}`}
                      >
                        <a className="px-3 py-1.5 rounded-[6px] text-[13px] font-medium bg-[#F5F5F5] dark:bg-[#2C2C2C] text-[#1E1E1E] dark:text-[#E5E5E5] hover:bg-[#EAEAEA] dark:hover:bg-[#383838] transition-colors">
                          #{tag.name}
                        </a>
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              {/* Share */}
              <div className={template.tags && template.tags.length > 0 ? "pt-6 border-t border-[#E6E6E6] dark:border-[#383838]" : ""}>
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B] dark:text-[#A3A3A3] mb-3">
                  Share
                </h3>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleShare("copy")}
                    className="inline-flex items-center gap-1.5 h-[34px] px-3 rounded-[6px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[13px] font-medium text-[#1E1E1E] dark:text-white transition-colors"
                  >
                    <HiOutlineLink className="w-4 h-4" />
                    <span>Copy link</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare("facebook")}
                    className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-[6px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[#1E1E1E] dark:text-white transition-colors"
                    title="Share on Facebook"
                    aria-label="Share on Facebook"
                  >
                    <FaFacebookF className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleShare("twitter")}
                    className="inline-flex items-center justify-center w-[34px] h-[34px] rounded-[6px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[#1E1E1E] dark:text-white transition-colors"
                    title="Share on X"
                    aria-label="Share on X"
                  >
                    <FaTwitter className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Details */}
              <div className="pt-6 border-t border-[#E6E6E6] dark:border-[#383838] space-y-2.5 text-[13px]">
                <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B] dark:text-[#A3A3A3] mb-3">
                  Chi tiết
                </h3>

                {template.category?.name && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Danh mục</span>
                    <span className="font-medium text-[#1E1E1E] dark:text-white">
                      {template.category.name}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Giá</span>
                  <span className="font-medium text-[#1E1E1E] dark:text-white">
                    {isFree ? "Miễn phí" : priceLabel}
                  </span>
                </div>

                {formattedDate && (
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Cập nhật lần cuối</span>
                    <span className="font-medium text-[#1E1E1E] dark:text-white">
                      {formattedDate}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Người sử dụng</span>
                  <span className="font-medium text-[#1E1E1E] dark:text-white">
                    {useCount.toLocaleString("vi-VN")} người dùng
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Lượt xem</span>
                  <span className="font-medium text-[#1E1E1E] dark:text-white">
                    {(template.viewCount || 0).toLocaleString("vi-VN")}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3">
                  <span className="text-[#6B6B6B] dark:text-[#A3A3A3]">Giấy phép</span>
                  <span className="font-medium text-[#1E1E1E] dark:text-white">
                    {isFree ? "CC BY 4.0" : "Giấy phép tiêu chuẩn"}
                  </span>
                </div>
              </div>

              {/* Creator */}
              {template.creator && (
                <div className="pt-6 border-t border-[#E6E6E6] dark:border-[#383838]">
                  <h3 className="text-[12px] font-semibold uppercase tracking-[0.04em] text-[#6B6B6B] dark:text-[#A3A3A3] mb-3">
                    Tác giả
                  </h3>
                  <div className="flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                      {avatarSrc ? (
                        <img
                          src={avatarSrc}
                          alt={template.creator.name}
                          className="w-9 h-9 rounded-full object-cover border border-black/10 shrink-0"
                        />
                      ) : (
                        <div className="w-9 h-9 rounded-full bg-[#1E1E1E] dark:bg-white text-white dark:text-[#1E1E1E] font-semibold text-[13px] flex items-center justify-center shrink-0">
                          {template.creator.name.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <div className="text-[14px] font-semibold text-[#1E1E1E] dark:text-white truncate">
                          {template.creator.name}
                        </div>
                        <div className="text-[12px] text-[#6B6B6B] dark:text-[#A3A3A3] truncate">
                          @{template.creator.slug}
                        </div>
                      </div>
                    </div>

                    {template.creator.profileUrl && (
                      <a
                        href={template.creator.profileUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 h-[32px] px-3 rounded-[6px] border border-[#E6E6E6] dark:border-[#383838] bg-white dark:bg-[#2C2C2C] hover:bg-[#F5F5F5] dark:hover:bg-[#383838] text-[12px] font-medium text-[#1E1E1E] dark:text-white inline-flex items-center transition-colors"
                      >
                        Trang cá nhân
                      </a>
                    )}
                  </div>
                </div>
              )}
            </aside>
          </div>

          {/* 6. More like this (Related Templates) */}
          {relatedTemplates.length > 0 && (
            <section className="mt-16 pt-10 border-t border-[#E6E6E6] dark:border-[#383838]">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-[20px] font-semibold tracking-[-0.015em] text-[#1E1E1E] dark:text-white">
                  More like this
                </h2>
                <Link href="/templates">
                  <a className="text-[13px] font-medium text-[#0D99FF] hover:underline">
                    See all →
                  </a>
                </Link>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {relatedTemplates.map((item) => (
                  <TemplateCard key={item.id} template={item} />
                ))}
              </div>
            </section>
          )}
        </div>
      </div>

      {/* Paid Template Order Modal */}
      {!isFree && (
        <TemplateOrderModal
          open={orderModalOpen}
          template={template}
          onClose={() => setOrderModalOpen(false)}
          onSuccess={(res) => {
            if (res?.useCount) {
              setUseCount(res.useCount);
            }
          }}
        />
      )}

      {/* Figma-style Interactive Zoom & Pan Lightbox */}
      {lightboxOpen && galleryImages[activeImageIdx] && (
        <div
          className="fixed inset-0 z-[9999] bg-[#161616]/95 backdrop-blur-md flex flex-col select-none"
          onWheel={handleViewerWheel}
          onMouseMove={handleViewerMouseMove}
          onMouseUp={handleViewerMouseUp}
          onMouseLeave={handleViewerMouseUp}
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-white/10 bg-[#1E1E1E]/90 text-white shrink-0 z-20">
            <div className="flex items-center gap-3 min-w-0">
              <span className="text-[14px] font-medium truncate max-w-[220px] sm:max-w-md">
                {galleryImages[activeImageIdx].alt || template.title}
              </span>
              {galleryImages.length > 1 && (
                <span className="px-2 py-0.5 rounded-[5px] bg-white/10 text-[12px] text-white/80 shrink-0">
                  {activeImageIdx + 1} / {galleryImages.length}
                </span>
              )}
            </div>

            <div className="flex items-center gap-2">
              <span className="hidden md:inline text-[12px] text-white/50 mr-2">
                Cuộn chuột để zoom · Kéo ảnh để di chuyển · Click để phóng to/thu nhỏ
              </span>
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                className="w-9 h-9 rounded-[8px] bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors"
                aria-label="Đóng"
                title="Đóng (ESC)"
              >
                <HiOutlineX className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Canvas Area */}
          <div
            className={`relative flex-1 overflow-hidden flex items-center justify-center ${
              zoomLevel > 1
                ? isDragging
                  ? "cursor-grabbing"
                  : "cursor-grab"
                : "cursor-zoom-in"
            }`}
            onMouseDown={handleViewerMouseDown}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setLightboxOpen(false);
              }
            }}
          >
            {galleryImages.length > 1 && (
              <>
                <button
                  type="button"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    handlePrevImage();
                  }}
                  className="absolute left-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#2C2C2C]/90 hover:bg-[#383838] border border-white/15 text-white flex items-center justify-center shadow-lg transition-colors"
                  aria-label="Ảnh trước"
                >
                  <HiOutlineChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onMouseDown={(e) => e.stopPropagation()}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleNextImage();
                  }}
                  className="absolute right-4 top-1/2 -translate-y-1/2 z-20 w-10 h-10 rounded-full bg-[#2C2C2C]/90 hover:bg-[#383838] border border-white/15 text-white flex items-center justify-center shadow-lg transition-colors"
                  aria-label="Ảnh tiếp theo"
                >
                  <HiOutlineChevronRight className="w-5 h-5" />
                </button>
              </>
            )}

            <img
              src={galleryImages[activeImageIdx].url}
              alt={galleryImages[activeImageIdx].alt}
              draggable={false}
              onClick={handleImageClickInViewer}
              style={{
                transform: `translate3d(${panOffset.x}px, ${panOffset.y}px, 0) scale(${zoomLevel})`,
                transition: isDragging ? "none" : "transform 160ms ease-out",
              }}
              className="max-w-[90vw] max-h-[80vh] rounded-[8px] object-contain shadow-2xl will-change-transform"
            />
          </div>

          {/* Bottom Floating Figma Zoom Controls */}
          <div className="pointer-events-none fixed bottom-6 left-1/2 -translate-x-1/2 z-30">
            <div className="pointer-events-auto flex items-center gap-1 px-2 py-1.5 rounded-[10px] bg-[#2C2C2C]/95 border border-white/15 text-white shadow-2xl">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoomLevel <= 0.5}
                className="w-8 h-8 rounded-[6px] hover:bg-white/15 disabled:opacity-40 flex items-center justify-center text-[16px] font-medium transition-colors"
                title="Thu nhỏ (-)"
              >
                −
              </button>
              <span className="min-w-[54px] text-center text-[13px] font-medium tabular-nums">
                {Math.round(zoomLevel * 100)}%
              </span>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoomLevel >= 3.5}
                className="w-8 h-8 rounded-[6px] hover:bg-white/15 disabled:opacity-40 flex items-center justify-center text-[16px] font-medium transition-colors"
                title="Phóng to (+)"
              >
                +
              </button>
              <div className="w-[1px] h-4 bg-white/15 mx-1" />
              <button
                type="button"
                onClick={resetZoom}
                className="px-2.5 h-8 rounded-[6px] hover:bg-white/15 text-[12px] font-medium transition-colors"
                title="Đặt lại 100% (Phím 0)"
              >
                Fit
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export const getServerSideProps: GetServerSideProps = async (context) => {
  const slug = typeof context.params?.slug === "string" ? context.params.slug : "";
  if (!slug) {
    return { props: { template: null, relatedTemplates: [], error: "Slug không hợp lệ." } };
  }

  try {
    const template = await getTemplateBySlug(slug);
    const relatedTemplates = template?.id
      ? await getRelatedTemplates(template.id, 4).catch(() => [])
      : [];

    return {
      props: {
        template,
        relatedTemplates,
      },
    };
  } catch (err: any) {
    return {
      props: {
        template: null,
        relatedTemplates: [],
        error: err?.response?.data?.message || "Không tìm thấy template này.",
      },
    };
  }
};

export default TemplateDetailPage;
