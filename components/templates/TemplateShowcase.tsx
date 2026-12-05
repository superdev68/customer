import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { HiOutlineSearch, HiOutlineSparkles } from "react-icons/hi";
import { ITemplate } from "../../lib/types/template";
import TemplateCard from "./TemplateCard";

interface TemplateShowcaseProps {
  templates: ITemplate[];
  maxItems?: number;
  showViewAllButton?: boolean;
  title?: string;
  subtitle?: string;
  hideSingleCategoryPill?: boolean;
}

const TemplateShowcase: React.FC<TemplateShowcaseProps> = ({
  templates = [],
  maxItems = 12,
  showViewAllButton = true,
  title = "Kho Website Templates",
  subtitle = "Khám phá các mẫu thiết kế giao diện website, SaaS, Landing Page chất lượng cao.",
  hideSingleCategoryPill = false,
}) => {
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>("all");
  const [priceFilter, setPriceFilter] = useState<"all" | "free" | "paid">("all");
  const [sortBy, setSortBy] = useState<"featured" | "popular" | "newest">("featured");
  const [searchQuery, setSearchQuery] = useState<string>("");

  // Lấy danh sách danh mục thực tế có trong các templates
  const availableCategories = useMemo(() => {
    const map = new Map<string, string>();
    templates.forEach((tpl) => {
      if (tpl.category?.id && tpl.category?.name) {
        map.set(tpl.category.id, tpl.category.name);
      }
    });
    return Array.from(map.entries()).map(([id, name]) => ({ id, name }));
  }, [templates]);

  useEffect(() => {
    if (
      selectedCategoryId !== "all" &&
      !availableCategories.some((cat) => cat.id === selectedCategoryId)
    ) {
      setSelectedCategoryId("all");
    }
  }, [availableCategories, selectedCategoryId]);

  const showCategoryPills = hideSingleCategoryPill
    ? availableCategories.length > 1
    : true;

  const filteredTemplates = useMemo(() => {
    const kw = searchQuery.trim().toLowerCase();
    const list = templates.filter((tpl) => {
      if (selectedCategoryId !== "all" && tpl.category?.id !== selectedCategoryId) {
        return false;
      }
      const price = Number(tpl.price || 0);
      if (priceFilter === "free" && price > 0) return false;
      if (priceFilter === "paid" && price <= 0) return false;

      if (kw) {
        const matchTitle = tpl.title?.toLowerCase().includes(kw);
        const matchSummary = tpl.summary?.toLowerCase().includes(kw);
        const matchCreator = tpl.creator?.name?.toLowerCase().includes(kw);
        const matchCat = tpl.category?.name?.toLowerCase().includes(kw);
        const matchTag = tpl.tags?.some((t) => t.name?.toLowerCase().includes(kw));
        if (!matchTitle && !matchSummary && !matchCreator && !matchCat && !matchTag) {
          return false;
        }
      }
      return true;
    });

    const getFeaturedScore = (tpl: ITemplate) =>
      (tpl.useCount || 0) * 5 + (tpl.likeCount || 0) * 3 + (tpl.viewCount || 0);

    const getTimestamp = (tpl: ITemplate) =>
      new Date(tpl.publishedDate || tpl.createdDate || 0).getTime();

    const sorted = [...list];
    if (sortBy === "popular") {
      sorted.sort((a, b) => {
        const likeDiff = (b.likeCount || 0) - (a.likeCount || 0);
        if (likeDiff !== 0) return likeDiff;
        return getTimestamp(b) - getTimestamp(a);
      });
    } else if (sortBy === "newest") {
      sorted.sort((a, b) => getTimestamp(b) - getTimestamp(a));
      const newestLimit = maxItems > 0 ? Math.min(maxItems, 10) : 10;
      return sorted.slice(0, newestLimit);
    } else {
      sorted.sort((a, b) => {
        const featDiff = Number(Boolean(b.isFeatured)) - Number(Boolean(a.isFeatured));
        if (featDiff !== 0) return featDiff;
        const scoreDiff = getFeaturedScore(b) - getFeaturedScore(a);
        if (scoreDiff !== 0) return scoreDiff;
        return getTimestamp(b) - getTimestamp(a);
      });
    }

    return maxItems > 0 ? sorted.slice(0, maxItems) : sorted;
  }, [templates, selectedCategoryId, priceFilter, sortBy, searchQuery, maxItems]);

  return (
    <section className="mx-auto mt-4 mb-8 md:mt-6 md:mb-12 px-2 sm:px-4 xl:max-w-[1440px]">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
        <div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-palette-primary/10 text-palette-primary text-xs font-semibold mb-2">
            <HiOutlineSparkles className="w-3.5 h-3.5" />
            <span>Community Templates</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-extrabold text-palette-base dark:text-white tracking-tight">
            {title}
          </h2>
          {subtitle && (
            <p className="mt-1.5 text-sm md:text-base text-palette-mute dark:text-slate-400">
              {subtitle}
            </p>
          )}
        </div>

        {/* Search input */}
        <div className="relative w-full md:w-80">
          <HiOutlineSearch className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Tìm kiếm template, tác giả, tag..."
            className="w-full pl-10 pr-4 py-2.5 text-sm rounded-xl border border-slate-200 dark:border-slate-700 bg-palette-card text-palette-base dark:text-white focus:outline-none focus:border-palette-primary transition-colors"
          />
        </div>
      </div>

      {/* Filter Bar (Figma Community style pills + Price + Sort) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 mb-6 pb-4 border-b border-slate-200/70 dark:border-slate-700/70">
        {/* Category Pills */}
        {showCategoryPills ? (
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
            <button
              type="button"
              onClick={() => setSelectedCategoryId("all")}
              className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                selectedCategoryId === "all"
                  ? "bg-palette-primary text-white shadow-sm"
                  : "bg-slate-100 dark:bg-slate-800 text-palette-base dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              Tất cả
            </button>
            {availableCategories.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategoryId(cat.id)}
                className={`px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium whitespace-nowrap transition-colors ${
                  selectedCategoryId === cat.id
                    ? "bg-palette-primary text-white shadow-sm"
                    : "bg-slate-100 dark:bg-slate-800 text-palette-base dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700"
                }`}
              >
                {cat.name}
              </button>
            ))}
          </div>
        ) : (
          <div className="text-xs sm:text-sm text-palette-mute dark:text-slate-400">
            Hiển thị <strong className="text-palette-base dark:text-white">{filteredTemplates.length}</strong> template
          </div>
        )}

        {/* Right Controls: Price + Sort */}
        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <div className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-800 p-1">
            {(
              [
                { key: "all", label: "Tất cả" },
                { key: "free", label: "Miễn phí" },
                { key: "paid", label: "Trả phí" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setPriceFilter(opt.key)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  priceFilter === opt.key
                    ? "bg-white dark:bg-slate-700 text-palette-base dark:text-white shadow-sm"
                    : "text-palette-mute dark:text-slate-400 hover:text-palette-base"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-1.5 text-xs sm:text-sm font-medium rounded-xl border border-slate-200 dark:border-slate-700 bg-palette-card text-palette-base dark:text-slate-200 focus:outline-none focus:border-palette-primary"
          >
            <option value="featured">Nổi bật nhất</option>
            <option value="popular">Yêu thích nhiều nhất</option>
            <option value="newest">Mới nhất</option>
          </select>
        </div>
      </div>

      {/* Grid of Templates */}
      {filteredTemplates.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5 md:gap-6">
          {filteredTemplates.map((template) => (
            <TemplateCard key={template.id} template={template} />
          ))}
        </div>
      ) : (
        <div className="py-16 text-center rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-palette-card/50">
          <div className="text-4xl mb-3">🎨</div>
          <h3 className="text-lg font-semibold text-palette-base dark:text-white">
            Chưa tìm thấy template phù hợp
          </h3>
          <p className="mt-1 text-sm text-palette-mute dark:text-slate-400">
            Hãy thử thay đổi từ khóa tìm kiếm hoặc bộ lọc danh mục khác.
          </p>
        </div>
      )}

      {/* View All Button */}
      {showViewAllButton && templates.length > 0 && (
        <div className="text-center mt-8">
          <Link href="/templates">
            <a className="inline-flex items-center gap-2 py-3 px-8 md:px-10 text-sm md:text-base font-semibold bg-palette-primary text-palette-side rounded-xl shadow-lg hover:opacity-95 transition-opacity">
              Khám phá tất cả Template ({templates.length})
              <span aria-hidden="true">→</span>
            </a>
          </Link>
        </div>
      )}
    </section>
  );
};

export default TemplateShowcase;
