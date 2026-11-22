import React from "react";
import { useSelector } from "react-redux";
import { categorySmContent } from "../../mock/category-sm";
import CategorySmBox from "./CategorySmBox";
import { categoryLgContent } from "../../mock/category-lg";
import CategoryLgBox from "./CategoryLgBox";
import SectionTitle from "../UI/SectionTitle";
import { ICategoryV2 } from "../../lib/types/categories";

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
  const categoriesFromApi = useSelector(
    (state: any) => state.category?.categories
  ) as ICategoryV2[] | undefined;

  // Lấy các danh mục từ API nếu có, nếu chưa thì dùng mock
  const smItems =
    categoriesFromApi && categoriesFromApi.length > 0
      ? categoriesFromApi
          .filter((c) => !c.parents || c.parents.length === 0)
          .map((cat) => {
            const slug = cat.slug?.current || cat.title.toLowerCase();
            const { bgc, imgSrc } = getIconAndBgcBySlug(slug);
            return {
              bgc,
              imgSrc,
              categoryTitle: cat.title,
              href: `/${slug}`,
            };
          })
      : categorySmContent;

  return (
    <div className="flex flex-col items-center my-4 md:my-8">
      <SectionTitle title={"CategoryOfGoods"} />

      {/* 📱 sm and md break point */}
      <div className="flex flex-wrap justify-around items-center lg:hidden">
        {smItems.map((categoryItem) => {
          return (
            <CategorySmBox
              bgc={categoryItem.bgc}
              imgSrc={categoryItem.imgSrc}
              categoryTitle={categoryItem.categoryTitle}
              href={categoryItem.href}
              key={categoryItem.categoryTitle}
            />
          );
        })}
      </div>

      {/* 💻lg break point */}
      <div className="hidden lg:grid  gap-4 grid-rows-9 grid-cols-2 md:grid-cols-9 w-full xl:max-w-[2100px] mx-auto">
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
          }) => {
            return (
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
            );
          }
        )}
      </div>
    </div>
  );
};

export default Category;
