import React, { useEffect, useState } from "react";
import Head from "next/head";
import Link from "next/link";
import { ICategoryV2 } from "../../lib/types/categories";
import { ITemplate } from "../../lib/types/template";
import {
  isExternalLink,
  resolveCategoryHref,
} from "../../services/categoryService";
import { getTemplatesByCategorySlugs } from "../../services/templateService";
import TemplateShowcase from "./TemplateShowcase";

export interface CategoryTemplateViewProps {
  slugs: string[];
  initialCategory: ICategoryV2 | null;
  initialAncestors: ICategoryV2[];
  initialSubCategories: ICategoryV2[];
  initialTemplates: ITemplate[];
}

const CategoryTemplateView: React.FC<CategoryTemplateViewProps> = ({
  slugs,
  initialCategory,
  initialAncestors = [],
  initialSubCategories = [],
  initialTemplates = [],
}) => {
  const [category, setCategory] = useState<ICategoryV2 | null>(initialCategory);
  const [ancestors, setAncestors] = useState<ICategoryV2[]>(initialAncestors);
  const [subCategories, setSubCategories] = useState<ICategoryV2[]>(initialSubCategories);
  const [templates, setTemplates] = useState<ITemplate[]>(initialTemplates);

  const slugsKey = slugs.join("/");

  useEffect(() => {
    setCategory(initialCategory);
    setAncestors(initialAncestors);
    setSubCategories(initialSubCategories);
    setTemplates(initialTemplates);
  }, [initialCategory, initialAncestors, initialSubCategories, initialTemplates]);

  useEffect(() => {
    if (!slugsKey) return;
    let isMounted = true;
    getTemplatesByCategorySlugs(slugsKey.split("/"))
      .then((res) => {
        if (!isMounted) return;
        setCategory(res.category);
        setAncestors(res.ancestors);
        setSubCategories(res.subCategories);
        setTemplates(res.templates);
      })
      .catch(() => {});
    return () => {
      isMounted = false;
    };
  }, [slugsKey]);

  const fallbackSlugTitle = slugs[slugs.length - 1] || "Danh mục";
  const categoryTitle = category?.title || fallbackSlugTitle;
  const categorySubtitle =
    category?.description ||
    `Khám phá các mẫu giao diện thuộc danh mục ${categoryTitle} — xem trước trực tiếp và sử dụng ngay.`;

  const basePathSegments = [
    ...ancestors.map((a) => a.slug?.current || a.title.toLowerCase()),
    category?.slug?.current || fallbackSlugTitle,
  ];

  return (
    <>
      <Head>
        <title>{categoryTitle} | Kho Website Templates</title>
        <meta name="description" content={categorySubtitle} />
      </Head>

      <div className="min-h-screen py-6">
        <div className="mx-auto px-4 xl:max-w-[1440px]">
          {/* Breadcrumb */}
          <nav className="flex flex-wrap items-center gap-2 text-xs sm:text-sm text-palette-mute dark:text-slate-400 mb-4">
            <Link href="/">
              <a className="hover:text-palette-primary transition-colors">
                Trang chủ
              </a>
            </Link>
            <span>/</span>
            <Link href="/templates">
              <a className="hover:text-palette-primary transition-colors">
                Templates
              </a>
            </Link>
            {ancestors.map((ancestor, idx) => {
              const ancestorPath =
                "/" +
                ancestors
                  .slice(0, idx + 1)
                  .map((a) => a.slug?.current || a.title.toLowerCase())
                  .join("/");
              const ancestorHref = resolveCategoryHref(
                ancestor.link,
                ancestorPath
              );
              return (
                <React.Fragment key={ancestor._id}>
                  <span>/</span>
                  <Link href={ancestorHref}>
                    <a className="hover:text-palette-primary transition-colors">
                      {ancestor.title}
                    </a>
                  </Link>
                </React.Fragment>
              );
            })}
            <span>/</span>
            <span className="text-palette-base dark:text-white font-semibold">
              {categoryTitle}
            </span>
          </nav>

          {/* Sub-categories navigation (if current category has children) */}
          {subCategories.length > 0 && (
            <div className="mb-2 flex flex-wrap items-center gap-2">
              <span className="text-xs font-medium text-palette-mute dark:text-slate-400 mr-1">
                Danh mục con:
              </span>
              {subCategories.map((sub) => {
                const subSlug = sub.slug?.current || sub.title.toLowerCase();
                const fallbackHref =
                  "/" + [...basePathSegments, subSlug].join("/");
                const subHref = resolveCategoryHref(sub.link, fallbackHref);
                const external = isExternalLink(subHref);

                if (external) {
                  return (
                    <a
                      key={sub._id}
                      href={subHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-palette-card border border-slate-200 dark:border-slate-700 text-palette-base dark:text-slate-200 hover:border-palette-primary hover:text-palette-primary transition-colors"
                    >
                      {sub.title}
                    </a>
                  );
                }

                return (
                  <Link key={sub._id} href={subHref}>
                    <a className="px-3.5 py-1.5 rounded-full text-xs sm:text-sm font-medium bg-palette-card border border-slate-200 dark:border-slate-700 text-palette-base dark:text-slate-200 hover:border-palette-primary hover:text-palette-primary transition-colors">
                      {sub.title}
                    </a>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <TemplateShowcase
          templates={templates}
          maxItems={0}
          showViewAllButton={false}
          hideSingleCategoryPill={true}
          title={categoryTitle}
          subtitle={categorySubtitle}
        />
      </div>
    </>
  );
};

export default CategoryTemplateView;
