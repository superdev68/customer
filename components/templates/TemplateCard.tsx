import React from "react";
import Link from "next/link";
import { HiOutlineHeart, HiOutlineDuplicate } from "react-icons/hi";
import { ITemplate } from "../../lib/types/template";
import {
  formatCompactNumber,
  formatTemplatePrice,
  resolveImageUrl,
} from "../../services/templateService";

interface TemplateCardProps {
  template: ITemplate;
}

const TemplateCard: React.FC<TemplateCardProps> = ({ template }) => {
  const isFree = Number(template.price || 0) <= 0;
  const priceLabel = formatTemplatePrice(template.price, template.currency);
  const coverSrc = resolveImageUrl(template.coverUrl);
  const avatarSrc = template.creator?.avatarUrl
    ? resolveImageUrl(template.creator.avatarUrl)
    : "";

  return (
    <Link href={`/templates/${template.slug}`}>
      <a className="group flex flex-col">
        {/* Thumbnail khung phẳng chuẩn Figma Community */}
        <div className="relative aspect-[16/10] w-full overflow-hidden rounded-[10px] border border-[#E6E6E6] dark:border-[#383838] bg-[#F5F5F5] dark:bg-[#2C2C2C] transition-all duration-200 group-hover:shadow-[0_4px_16px_rgba(0,0,0,0.08)]">
          {coverSrc ? (
            <img
              src={coverSrc}
              alt={template.title}
              loading="lazy"
              className="w-full h-full object-cover transition-transform duration-300 ease-out group-hover:scale-[1.03]"
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#999999] text-xs">
              No preview
            </div>
          )}

          {template.isFeatured && (
            <span className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-[5px] text-[11px] font-medium bg-black/75 text-white backdrop-blur-sm">
              Featured
            </span>
          )}
        </div>

        {/* Info dưới ảnh (2 dòng gọn gàng đúng chuẩn Figma Community) */}
        <div className="pt-2.5 flex flex-col gap-1">
          {/* Dòng 1: Tiêu đề + Giá / Free */}
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-[14px] font-semibold text-[#1E1E1E] dark:text-white leading-[1.35] line-clamp-1 group-hover:text-[#0D99FF] transition-colors">
              {template.title}
            </h3>
            <span
              className={`shrink-0 text-[12px] font-medium ${
                isFree
                  ? "text-[#6B6B6B] dark:text-[#A3A3A3]"
                  : "text-[#1E1E1E] dark:text-white font-semibold"
              }`}
            >
              {isFree ? "Free" : priceLabel}
            </span>
          </div>

          {/* Dòng 2: Creator + Likes & Uses */}
          <div className="flex items-center justify-between gap-2 text-[12px] text-[#6B6B6B] dark:text-[#A3A3A3]">
            <div className="flex items-center gap-1.5 min-w-0">
              {avatarSrc ? (
                <img
                  src={avatarSrc}
                  alt={template.creator?.name || "Creator"}
                  className="w-[18px] h-[18px] rounded-full object-cover shrink-0 border border-black/10"
                />
              ) : (
                <div className="w-[18px] h-[18px] rounded-full bg-[#E6E6E6] dark:bg-[#383838] text-[#1E1E1E] dark:text-white text-[10px] font-semibold flex items-center justify-center shrink-0">
                  {template.creator?.name?.charAt(0)?.toUpperCase() || "C"}
                </div>
              )}
              <span className="truncate">
                by {template.creator?.name || "Community"}
              </span>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <span className="inline-flex items-center gap-1" title="Likes">
                <HiOutlineHeart className="w-3.5 h-3.5" />
                {formatCompactNumber(template.likeCount)}
              </span>
              <span className="inline-flex items-center gap-1" title="Users">
                <HiOutlineDuplicate className="w-3.5 h-3.5" />
                {formatCompactNumber(template.useCount)}
              </span>
            </div>
          </div>
        </div>
      </a>
    </Link>
  );
};

export default TemplateCard;
