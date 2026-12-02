import React, { useEffect, useRef, useState } from "react";
import { HiOutlineArrowsExpand, HiOutlineChevronDown } from "react-icons/hi";

export interface ICanvasPage {
  url: string;
  label: string;
}

interface InteractiveCanvasPreviewProps {
  title: string;
  previewUrl?: string | null;
  pages: ICanvasPage[];
  onOpenFullscreen?: (pageIndex: number) => void;
}

const isFigmaEmbeddableUrl = (url?: string | null): boolean => {
  if (!url) return false;
  return /^https?:\/\/(www\.)?figma\.com\/(file|design|proto|board)\//i.test(url.trim());
};

const InteractiveCanvasPreview: React.FC<InteractiveCanvasPreviewProps> = ({
  title,
  previewUrl,
  pages = [],
  onOpenFullscreen,
}) => {
  const canEmbedFigma = isFigmaEmbeddableUrl(previewUrl);
  const [mode, setMode] = useState<"figma" | "images">(canEmbedFigma ? "figma" : "images");
  const [activeIdx, setActiveIdx] = useState<number>(0);
  const [menuOpen, setMenuOpen] = useState<boolean>(false);
  const [zoom, setZoom] = useState<number>(1);
  const [pan, setPan] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [dragging, setDragging] = useState<boolean>(false);
  const [dragStart, setDragStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMode(isFigmaEmbeddableUrl(previewUrl) ? "figma" : "images");
    setActiveIdx(0);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMenuOpen(false);
  }, [previewUrl, title]);

  // Đóng dropdown khi click ra ngoài
  useEffect(() => {
    if (!menuOpen) return;
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [menuOpen]);

  if (!canEmbedFigma && pages.length === 0) {
    return null;
  }

  const currentPage = pages[activeIdx] || pages[0];

  const handleSelectPage = (idx: number) => {
    setActiveIdx(idx);
    setZoom(1);
    setPan({ x: 0, y: 0 });
    setMenuOpen(false);
  };

  const handleZoomIn = () => {
    setZoom((prev) => Math.min(3, Number((prev + 0.25).toFixed(2))));
  };

  const handleZoomOut = () => {
    setZoom((prev) => {
      const next = Math.max(0.25, Number((prev - 0.25).toFixed(2)));
      if (next <= 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const handleResetView = () => {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(true);
    setDragStart({ x: e.clientX - pan.x, y: e.clientY - pan.y });
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!dragging) return;
    setPan({ x: e.clientX - dragStart.x, y: e.clientY - dragStart.y });
  };

  const handleMouseUp = () => {
    setDragging(false);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    if (e.deltaY < 0) {
      setZoom((prev) => Math.min(3, Number((prev + 0.1).toFixed(2))));
    } else {
      setZoom((prev) => {
        const next = Math.max(0.25, Number((prev - 0.1).toFixed(2)));
        if (next <= 1) setPan({ x: 0, y: 0 });
        return next;
      });
    }
  };

  const figmaEmbedSrc = canEmbedFigma
    ? `https://www.figma.com/embed?embed_host=share&url=${encodeURIComponent(previewUrl!.trim())}`
    : "";

  return (
    <div className="mt-8">
      {/* Thanh chuyển chế độ (chỉ hiện nếu vừa có Figma Embed vừa có ảnh pages) */}
      {canEmbedFigma && pages.length > 0 && (
        <div className="flex items-center justify-end gap-1.5 mb-2.5">
          <button
            type="button"
            onClick={() => setMode("figma")}
            className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
              mode === "figma"
                ? "bg-[#1E1E1E] text-white dark:bg-white dark:text-[#1E1E1E]"
                : "bg-[#F5F5F5] text-[#6B6B6B] hover:text-[#1E1E1E] dark:bg-[#2C2C2C] dark:text-[#A3A3A3]"
            }`}
          >
            Figma Live Canvas
          </button>
          <button
            type="button"
            onClick={() => setMode("images")}
            className={`px-3 py-1 rounded-[6px] text-[12px] font-medium transition-colors ${
              mode === "images"
                ? "bg-[#1E1E1E] text-white dark:bg-white dark:text-[#1E1E1E]"
                : "bg-[#F5F5F5] text-[#6B6B6B] hover:text-[#1E1E1E] dark:bg-[#2C2C2C] dark:text-[#A3A3A3]"
            }`}
          >
            Pages ({pages.length})
          </button>
        </div>
      )}

      {/* Chế độ 1: Nhúng Figma Embed thật */}
      {mode === "figma" && canEmbedFigma ? (
        <div className="relative w-full h-[460px] sm:h-[540px] rounded-[12px] overflow-hidden border border-[#E6E6E6] dark:border-slate-700 bg-[#E5E5E5] dark:bg-slate-900/70">
          <iframe
            title={`${title} - Figma Preview`}
            src={figmaEmbedSrc}
            className="w-full h-full border-0"
            allowFullScreen
          />
        </div>
      ) : (
        /* Chế độ 2: Interactive Image Canvas (Page dropdown + Zoom -/%/+ + Fullscreen) */
        <div
          className="relative w-full h-[440px] sm:h-[540px] rounded-[12px] overflow-hidden border border-[#E6E6E6] dark:border-slate-700 bg-[#E5E5E5] dark:bg-slate-900/70 select-none"
          onWheel={handleWheel}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseUp}
        >
          {/* Canvas viewport */}
          <div
            className={`w-full h-full flex items-center justify-center p-6 sm:p-10 ${
              dragging ? "cursor-grabbing" : "cursor-grab"
            }`}
            onMouseDown={handleMouseDown}
            onDoubleClick={handleResetView}
          >
            {currentPage && (
              <img
                src={currentPage.url}
                alt={currentPage.label}
                draggable={false}
                style={{
                  transform: `translate3d(${pan.x}px, ${pan.y}px, 0) scale(${zoom})`,
                  transition: dragging ? "none" : "transform 150ms ease-out",
                }}
                className="max-w-full max-h-full object-contain rounded-[4px] shadow-[0_8px_30px_rgba(0,0,0,0.14)] will-change-transform"
              />
            )}
          </div>

          {/* Góc dưới trái: Dropdown Page: Overview ▾ (giống 100% Figma Canvas) */}
          <div ref={dropdownRef} className="absolute bottom-3.5 left-3.5 z-20">
            {menuOpen && pages.length > 0 && (
              <div className="absolute bottom-full left-0 mb-2 min-w-[200px] max-w-[260px] max-h-[260px] overflow-y-auto rounded-[8px] bg-[#1E1E1E] border border-white/10 py-1.5 shadow-[0_10px_30px_rgba(0,0,0,0.35)]">
                {pages.map((page, idx) => {
                  const isActive = idx === activeIdx;
                  return (
                    <button
                      key={`${page.url}-${idx}`}
                      type="button"
                      onClick={() => handleSelectPage(idx)}
                      className={`w-full text-left px-3.5 py-2 text-[13px] truncate transition-colors flex items-center justify-between gap-2 ${
                        isActive
                          ? "bg-white/15 text-white font-medium"
                          : "text-white/80 hover:bg-white/10 hover:text-white"
                      }`}
                    >
                      <span className="truncate">{page.label}</span>
                      {isActive && (
                        <span className="w-1.5 h-1.5 rounded-full bg-[#0D99FF] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setMenuOpen((prev) => !prev)}
              className="h-[34px] px-3 rounded-[6px] bg-[#1E1E1E]/95 hover:bg-[#2C2C2C] text-white text-[13px] font-medium inline-flex items-center gap-2 shadow-[0_2px_10px_rgba(0,0,0,0.25)] border border-white/10 transition-colors"
            >
              <span className="truncate max-w-[170px]">
                Page: {currentPage?.label || "Overview"}
              </span>
              <HiOutlineChevronDown
                className={`w-3.5 h-3.5 text-white/75 transition-transform duration-150 ${
                  menuOpen ? "rotate-180" : ""
                }`}
              />
            </button>
          </div>

          {/* Góc dưới phải: Cụm Zoom (- | % | +) và nút Fullscreen (⤢) */}
          <div className="absolute bottom-3.5 right-3.5 z-20 flex items-center gap-2">
            <div className="h-[34px] rounded-[6px] bg-[#1E1E1E]/95 border border-white/10 text-white inline-flex items-center shadow-[0_2px_10px_rgba(0,0,0,0.25)] overflow-hidden">
              <button
                type="button"
                onClick={handleZoomOut}
                disabled={zoom <= 0.25}
                className="w-[32px] h-full hover:bg-white/15 disabled:opacity-40 flex items-center justify-center text-[15px] transition-colors"
                title="Thu nhỏ"
              >
                −
              </button>
              <button
                type="button"
                onClick={handleResetView}
                className="px-2.5 h-full hover:bg-white/10 text-[12px] font-medium tabular-nums border-x border-white/10 transition-colors"
                title="Đặt lại 100%"
              >
                {Math.round(zoom * 100)}%
              </button>
              <button
                type="button"
                onClick={handleZoomIn}
                disabled={zoom >= 3}
                className="w-[32px] h-full hover:bg-white/15 disabled:opacity-40 flex items-center justify-center text-[15px] transition-colors"
                title="Phóng to"
              >
                +
              </button>
            </div>

            {onOpenFullscreen && (
              <button
                type="button"
                onClick={() => onOpenFullscreen(activeIdx)}
                className="w-[34px] h-[34px] rounded-[6px] bg-[#1E1E1E]/95 hover:bg-[#2C2C2C] border border-white/10 text-white flex items-center justify-center shadow-[0_2px_10px_rgba(0,0,0,0.25)] transition-colors"
                title="Mở toàn màn hình"
                aria-label="Mở toàn màn hình"
              >
                <HiOutlineArrowsExpand className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InteractiveCanvasPreview;
