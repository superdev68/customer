import React from "react";
import { resolveImageUrl } from "../../services/api";
import {
  getCategoryIcon,
  hasExplicitCategoryIcon,
} from "../../services/categoryService";

const ICONIFY_PATTERN = /^[a-z0-9-]+:[a-z0-9-]+$/i;

const isImageIcon = (val: string) => {
  const v = val.trim();
  return (
    /^https?:\/\//i.test(v) ||
    v.startsWith("/images/") ||
    v.startsWith("/uploads/") ||
    v.startsWith("/public/") ||
    v.startsWith("data:image/")
  );
};

interface CategoryIconProps {
  icon?: string | React.ComponentType<any>;
  fallbackKey?: string;
  className?: string;
  style?: React.CSSProperties;
}

const CategoryIcon: React.FC<CategoryIconProps> = ({
  icon,
  fallbackKey,
  className = "w-6 h-6 shrink-0",
  style,
}) => {
  // 1. React Component (từ mockMenuItems)
  if (typeof icon === "function") {
    const Comp = icon;
    return <Comp className={className} style={style} />;
  }

  const trimmed = typeof icon === "string" ? icon.trim() : "";

  if (trimmed) {
    // 2. Key icon có sẵn (laptop, mobile, fashion, ...)
    if (hasExplicitCategoryIcon(trimmed)) {
      const PresetIcon = getCategoryIcon(fallbackKey, trimmed);
      return <PresetIcon className={className} style={style} />;
    }

    // 3. Ảnh / SVG upload hoặc URL ngoài
    if (isImageIcon(trimmed)) {
      return (
        // eslint-disable-next-line @next/next/no-img-element
        <img
          src={resolveImageUrl(trimmed)}
          alt=""
          className={`${className} object-contain`}
          style={style}
        />
      );
    }

    // 4. Mã Iconify (VD: mdi:apple, lucide:cpu) — đổi màu tự động theo currentColor
    if (ICONIFY_PATTERN.test(trimmed)) {
      const [prefix, name] = trimmed.split(":");
      const svgUrl = `https://api.iconify.design/${encodeURIComponent(
        prefix
      )}/${encodeURIComponent(name)}.svg`;
      return (
        <span
          aria-hidden="true"
          className={`${className} inline-block`}
          style={{
            ...style,
            backgroundColor: "currentColor",
            WebkitMaskImage: `url("${svgUrl}")`,
            maskImage: `url("${svgUrl}")`,
            WebkitMaskRepeat: "no-repeat",
            maskRepeat: "no-repeat",
            WebkitMaskSize: "contain",
            maskSize: "contain",
            WebkitMaskPosition: "center",
            maskPosition: "center",
          }}
        />
      );
    }

    // 5. Emoji hoặc ký tự ngắn tuỳ chỉnh
    return (
      <span
        aria-hidden="true"
        className={`${className} inline-flex items-center justify-center leading-none text-lg`}
        style={style}
      >
        {trimmed}
      </span>
    );
  }

  // Fallback tự đoán icon theo tên / slug
  const FallbackIcon = getCategoryIcon(fallbackKey);
  return <FallbackIcon className={className} style={style} />;
};

export default CategoryIcon;
