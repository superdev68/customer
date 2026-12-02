import React from "react";
import { useRouter } from "next/router";
import { useSelector } from "react-redux";
import { useLanguage } from "../../hooks/useLanguage";
import { useWindowDimensions } from "../../hooks/useWindowDimensions";
import { MdCategory } from "react-icons/md";
import mockMenuItems from "../../mock/menuItems";

const SubmenuCategory = () => {
  const { t } = useLanguage();
  const router = useRouter();
  const { width } = useWindowDimensions();
  const iconFontSize = width <= 768 ? "1.5rem" : "2.5rem";
  const category = (router.query.category as string) || "";

  const menuItemsFromStore = useSelector(
    (state: any) => state.category?.menuItems
  );
  const menuItems =
    menuItemsFromStore && menuItemsFromStore.length > 0
      ? menuItemsFromStore
      : mockMenuItems;

  const cleanCategory = category.toLowerCase();
  const selectedCategory = menuItems.find(
    (item: any) =>
      item.category?.toLowerCase() === cleanCategory ||
      item.slug?.toLowerCase() === cleanCategory ||
      item.title?.toLowerCase() === cleanCategory
  );

  const subCategories = selectedCategory?.productsGroup?.map((item: any) => ({
    title: item.title,
    displayTitle: item.displayTitle || item.title,
    icon: item.icon || MdCategory,
  }));

  function onClickHandler(subCategory: string) {
    if (selectedCategory?.category) {
      router.push(`/${selectedCategory.category}/${subCategory}`);
    }
  }

  return subCategories && subCategories.length > 0 ? (
    <div className="flex md:items-center flex-col mb-6">
      <h3 className="text-center md:text-2xl mb-3 md:mb-6">{t.categories}</h3>
      <div className="flex justify-center flex-wrap">
        {subCategories.map((subCategory: any) => {
          const IconComp = subCategory.icon;
          return (
            <div
              className="flex flex-col items-center py-2 md:py-4 px-2 sm:px-3 md:px-6 bg-palette-card shadow-lg rounded-lg mx-1 my-1 md:mx-3 w-[5rem] sm:w-auto flex-grow cursor-pointer"
              key={subCategory.title}
              onClick={() => onClickHandler(subCategory.title)}
            >
              <IconComp style={{ fontSize: iconFontSize }} />
              <h4 className="text-center text-[12px] md:text-base md:pt-3">
                {t[subCategory.title] || subCategory.displayTitle}
              </h4>
            </div>
          );
        })}
      </div>
    </div>
  ) : null;
};

export default SubmenuCategory;
