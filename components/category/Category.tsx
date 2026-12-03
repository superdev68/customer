import React from "react";
import Image from "next/image";
import Link from "next/link";
import { useSelector } from "react-redux";
import CategorySmBox from "./CategorySmBox";
import CategoryLgBox from "./CategoryLgBox";
import SectionTitle from "../UI/SectionTitle";
import { categorySmContent } from "../../mock/category-sm";
import { categoryLgContent } from "../../mock/category-lg";
import { ICategoryV2 } from "../../lib/types/categories";
import {
  isExternalLink,
  resolveCategoryHref,
} from "../../services/categoryService";
import CategoryIcon from "../UI/CategoryIcon";
import { useLanguage } from "../../hooks/useLanguage";

const getIconAndBgcBySlug = (slug: string) => {
  const s = (slug || "").toLowerCase();
  if (s.includes("fashion") || s.includes("cloth")) {
    return { bgc: "fashionCategory", imgSrc: "fashion-category.webp" };
  }
  if (s.includes("beauty") || s.includes("cosmetic")) {
    return { bgc: "beautyCategory", imgSrc: "beauty-category.webp" };
  }
  if (s.includes("sport")) {
    return { bgc: "sportCategory", imgSrc: "sport-category.webp" };
  }
  if (s.includes("house") || s.includes("home")) {
    return { bgc: "houseCategory", imgSrc: "house-category.webp" };
  }
  if (s.includes("toy")) {
    return { bgc: "toyCategory", imgSrc: "toy-category.webp" };
  }
  if (s.includes("book") || s.includes("stationery")) {
    return { bgc: "stationeryCategory", imgSrc: "stationery-category.webp" };
  }
  return { bgc: "digitalCategory", imgSrc: "digital-category.webp" };
};

const Category = () => {
  const { t } = useLanguage();
  const categoriesFromApi = useSelector(
    (state: any) => state.category?.categories,
  ) as ICategoryV2[] | undefined;

  const rootCategories =
    categoriesFromApi && categoriesFromApi.length > 0
      ? categoriesFromApi.filter((c) => !c.parents || c.parents.length === 0)
      : [];

  if (rootCategories.length === 0) {
    return (
      <div className="flex flex-col items-center my-4 md:my-8">
        <SectionTitle title={"CategoryOfGoods"} />

        {/* 📱 sm and md break point */}
        <div className="flex flex-wrap justify-around items-center lg:hidden">
          {categorySmContent.map((categoryItem) => (
            <CategorySmBox
              bgc={categoryItem.bgc}
              imgSrc={categoryItem.imgSrc}
              categoryTitle={categoryItem.categoryTitle}
              href={categoryItem.href}
              key={categoryItem.categoryTitle}
            />
          ))}
        </div>

        {/* 💻lg break point */}
        <div className="hidden lg:grid gap-4 grid-rows-9 grid-cols-2 md:grid-cols-9 w-full xl:max-w-[2100px] mx-auto">
          {categoryLgContent.map(
            ({
              name,
              title,
              description,
              styles,
              href,
              imgSrc,
              imgWidth,
              imgHeight,
            }) => (
              <CategoryLgBox
                key={name}
                name={name}
                title={title}
                description={description}
                styles={styles}
                href={href}
                imgSrc={imgSrc}
                imgWidth={imgWidth}
                imgHeight={imgHeight}
              />
            )
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-center my-4 md:my-8">
      <SectionTitle title={"CategoryOfGoods"} />

      {/* 📱 sm and md break point */}
      <div className="flex flex-wrap justify-around items-center lg:hidden">
        {rootCategories.map((cat) => {
          const slug = cat.slug?.current || cat.title.toLowerCase();
          const { bgc, imgSrc } = getIconAndBgcBySlug(slug);
          const href = resolveCategoryHref(cat.link, `/${slug}`);
          return (
            <CategorySmBox
              bgc={bgc}
              imgSrc={imgSrc}
              categoryTitle={cat.title}
              href={href}
              key={cat._id || cat.title}
            />
          );
        })}
      </div>

      {/* 💻lg break point */}
      <div className="hidden lg:grid gap-6 grid-cols-2 md:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5 w-full xl:max-w-[2100px] mx-auto px-4">
        {rootCategories.map((cat) => {
          const slug = cat.slug?.current || cat.title.toLowerCase();
          const { imgSrc } = getIconAndBgcBySlug(slug);
          const displayTitle = t[slug] || cat.title;
          const href = resolveCategoryHref(cat.link, `/${slug}`);
          const external = isExternalLink(href);

          return (
            <div
              key={cat._id || cat.title}
              className="flex flex-col justify-between p-6 rounded-2xl shadow-md hover:shadow-xl transition-all duration-300 bg-palette-card group hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-14 h-14 rounded-xl flex items-center justify-center bg-palette-primary/10 text-palette-primary group-hover:bg-palette-primary group-hover:text-palette-side transition-colors duration-300">
                  <CategoryIcon
                    icon={typeof cat.icon === "string" ? cat.icon : undefined}
                    fallbackKey={slug || cat.title}
                    className="w-7 h-7 shrink-0"
                  />
                </div>
                <div className="w-16 h-16 relative">
                  <Image
                    src={`/images/category-img/${imgSrc}`}
                    alt={cat.title}
                    width={64}
                    height={64}
                    objectFit="contain"
                    className="drop-shadow-md group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
              </div>
              <div>
                <h3 className="text-lg font-bold text-palette-base group-hover:text-palette-primary transition-colors">
                  {displayTitle}
                </h3>
                <p className="text-xs text-palette-mute mt-1.5 line-clamp-2">
                  {cat.description || t.seeAllProducts}
                </p>
                {external ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-semibold text-palette-primary mt-4 group/link"
                  >
                    <span>{t.seeAllProducts}</span>
                    <span className="transition-transform group-hover/link:translate-x-1">
                      &rarr;
                    </span>
                  </a>
                ) : (
                  <Link href={href}>
                    <a className="inline-flex items-center gap-2 text-xs font-semibold text-palette-primary mt-4 group/link">
                      <span>{t.seeAllProducts}</span>
                      <span className="transition-transform group-hover/link:translate-x-1">
                        &rarr;
                      </span>
                    </a>
                  </Link>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Category;
