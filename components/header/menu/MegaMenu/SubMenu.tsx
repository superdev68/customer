import React from "react";
import Link from "next/link";
import { useLanguage } from "../../../../hooks/useLanguage";
import { IDropDown } from "../../../../lib/types/dropDown";
import { ITemplate } from "../../../../lib/types/template";
import { useDispatch, useSelector } from "react-redux";
import { megaMenuActions } from "../../../../store/megaMenu-slice";
import { IActiveMenuItemRootState } from "../../../../lib/types/activeMenuItem";
import { HiChevronRight, HiChevronLeft } from "react-icons/hi";
import {
  isExternalLink,
  resolveCategoryHref,
} from "../../../../services/categoryService";
import { resolveImageUrl } from "../../../../services/templateService";

interface Props {
  subMenuItems: IDropDown[] | undefined;
  activeItemHref?: string;
  templates?: ITemplate[];
  loadingTemplates?: boolean;
}

const getTemplateExcerpt = (template: ITemplate): string => {
  const raw = template.summary || template.description || "";
  const cleaned = raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
  if (cleaned) return cleaned;
  return template.category?.name || "";
};

const SubMenu: React.FC<Props> = ({
  subMenuItems,
  activeItemHref,
  templates = [],
  loadingTemplates = false,
}) => {
  const { t, locale } = useLanguage();
  const ArrowDirection = locale === "fa" ? HiChevronLeft : HiChevronRight;
  const dispatch = useDispatch();

  const activeMenuItemText = useSelector(
    (state: IActiveMenuItemRootState) => state.activeMenuItem.activeMenuItemText
  );

  const rootHref = resolveCategoryHref(
    activeItemHref,
    `/${activeMenuItemText}`
  );
  const rootIsExternal = isExternalLink(rootHref);

  const closeMenu = () => dispatch(megaMenuActions.closeMegaMenu());

  const hasTemplates = templates.length > 0;

  return (
    <div className="flex flex-col px-6 py-5 w-full max-h-[75vh] overflow-y-auto">
      {/* Header link: Xem tất cả */}
      <div className="flex items-center justify-between shrink-0 mb-4">
        <div className="flex items-center hover:text-palette-primary transition-colors duration-200">
          {activeMenuItemText ? (
            <>
              {rootIsExternal ? (
                <a
                  href={rootHref}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block rtl:ml-2 ltr:mr-2 text-[15px] font-medium"
                  onClick={closeMenu}
                >
                  {t.seeAllProduct}
                </a>
              ) : (
                <Link href={rootHref}>
                  <a
                    className="block rtl:ml-2 ltr:mr-2 text-[15px] font-medium"
                    onClick={closeMenu}
                  >
                    {t.seeAllProduct}
                  </a>
                </Link>
              )}
              <ArrowDirection style={{ fontSize: "1rem", color: "inherit" }} />
            </>
          ) : null}
        </div>
      </div>

      {/* Nội dung chính: Danh sách Template cards */}
      <div className="relative grow min-h-[380px]">
        {loadingTemplates ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {[0, 1, 2, 3].map((item) => (
              <div
                key={item}
                className="flex items-stretch justify-between h-[128px] rounded-xl border border-slate-200/80 dark:border-slate-700/70 bg-white dark:bg-slate-800/50 overflow-hidden animate-pulse"
              >
                <div className="flex flex-col justify-center gap-2.5 p-5 flex-1">
                  <div className="h-4 w-2/3 rounded bg-slate-200 dark:bg-slate-700" />
                  <div className="h-3 w-full rounded bg-slate-100 dark:bg-slate-700/60" />
                  <div className="h-3 w-4/5 rounded bg-slate-100 dark:bg-slate-700/60" />
                </div>
                <div className="w-[42%] max-w-[180px] relative">
                  <div className="absolute -right-2 -bottom-2 top-4 left-2 rounded-tl-xl bg-slate-200 dark:bg-slate-700 -rotate-3" />
                </div>
              </div>
            ))}
          </div>
        ) : hasTemplates ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 pb-2">
            {templates.map((template) => {
              const coverSrc = resolveImageUrl(template.coverUrl);
              const excerpt = getTemplateExcerpt(template);

              return (
                <Link key={template.id} href={`/templates/${template.slug}`}>
                  <a
                    onClick={closeMenu}
                    className="group relative flex items-stretch justify-between h-[128px] rounded-xl border border-slate-200/90 dark:border-slate-700/80 bg-white dark:bg-slate-800/75 hover:border-palette-primary/60 dark:hover:border-palette-primary/60 hover:shadow-[0_8px_24px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_8px_24px_rgba(0,0,0,0.35)] transition-all duration-200 overflow-hidden"
                  >
                    {/* Bên trái: Tiêu đề + Mô tả ngắn */}
                    <div className="flex flex-col justify-center px-5 py-4 min-w-0 flex-1 pr-3">
                      <h4 className="text-[15px] font-semibold text-slate-900 dark:text-slate-100 group-hover:text-palette-primary transition-colors truncate">
                        {template.title}
                      </h4>
                      {excerpt && (
                        <p
                          className="mt-1.5 text-[13px] leading-[1.45] text-slate-500 dark:text-slate-400"
                          style={{
                            display: "-webkit-box",
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: "vertical",
                            overflow: "hidden",
                          }}
                        >
                          {excerpt}
                        </p>
                      )}
                    </div>

                    {/* Bên phải: Ảnh preview bo góc nghiêng nhẹ, crop gọn ở góc dưới phải */}
                    <div className="relative w-[42%] max-w-[185px] shrink-0 overflow-hidden">
                      <div className="absolute -right-2 -bottom-2 top-3.5 left-1.5 rounded-tl-[12px] rounded-tr-[6px] overflow-hidden shadow-[0_6px_18px_rgba(0,0,0,0.18)] border border-slate-200/80 dark:border-slate-600/60 bg-slate-100 dark:bg-slate-900 transform -rotate-3 transition-transform duration-300 ease-out group-hover:-rotate-1 group-hover:-translate-y-1 group-hover:scale-[1.03]">
                        {coverSrc ? (
                          <img
                            src={coverSrc}
                            alt={template.title}
                            loading="lazy"
                            className="w-full h-full object-cover object-top"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center text-[11px] text-slate-400">
                            No preview
                          </div>
                        )}
                      </div>
                    </div>
                  </a>
                </Link>
              );
            })}
          </div>
        ) : (
          <div className="flex items-center justify-center h-[360px]">
            <p className="text-sm text-palette-mute text-center">
              {t.noProduct}
            </p>
          </div>
        )}
      </div>
    </div>
  );
};

export default SubMenu;
