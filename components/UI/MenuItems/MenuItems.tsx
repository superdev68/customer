import React from "react";
import Link from "next/link";
import { useDispatch, useSelector } from "react-redux";
import { megaMenuActions } from "../../../store/megaMenu-slice";
import { sideNavBarActions } from "../../../store/sideNavBar-slice";
import { useLanguage } from "../../../hooks/useLanguage";
import { HiChevronRight, HiChevronLeft } from "react-icons/hi";
import { IDropDown } from "../../../lib/types/dropDown";
import { useWindowDimensions } from "../../../hooks/useWindowDimensions";
import { IActiveMenuItemRootState } from "../../../lib/types/activeMenuItem";
import mockMenuItems from "../../../mock/menuItems";
import {
  isExternalLink,
  resolveCategoryHref,
} from "../../../services/categoryService";
import CategoryIcon from "../CategoryIcon";

interface Props {
  onClick?: (
    submenu: IDropDown[] | undefined,
    activeItemName: string,
    index: number
  ) => void;
  onMouseOver?: (
    submenu: IDropDown[] | undefined,
    index: number,
    activeItemName: string
  ) => void;
}

const MenuItems: React.FC<Props> = (props) => {
  const { t, locale } = useLanguage();
  const dispatch = useDispatch();
  const { width } = useWindowDimensions();
  const ArrowDirection = locale === "fa" ? HiChevronLeft : HiChevronRight;

  const menuItemsFromStore = useSelector(
    (state: any) => state.category?.menuItems
  );
  const itemsToRender =
    menuItemsFromStore && menuItemsFromStore.length > 0
      ? menuItemsFromStore
      : mockMenuItems;

  function onMenuItemClickHandler(
    productsGroup: IDropDown[] | undefined,
    category: string,
    index: number
  ) {
    props.onClick && props.onClick(productsGroup, category, index);
    width >= 768 && dispatch(megaMenuActions.closeMegaMenu());
  }

  const activeMenuItemIndex = useSelector(
    (state: IActiveMenuItemRootState) =>
      state.activeMenuItem.activeMenuItemIndex
  );

  return (
    <ul className="rounded-lg">
      {itemsToRender.map((item: any, index: number) => {
        const iconProp =
          typeof item.icon === "function"
            ? item.icon
            : item.iconName ||
              (typeof item.icon === "string" ? item.icon : undefined);
        const categoryName = t[item.category] || item.title || item.category;
        const itemHref = resolveCategoryHref(item.href, `/${item.category}`);
        const external = isExternalLink(itemHref);
        const hasSubMenu =
          Array.isArray(item.productsGroup) && item.productsGroup.length > 0;

        const isActive = index === activeMenuItemIndex;
        const rowClassName = `flex items-center mt-3 px-5 cursor-pointer text-sm ${
          isActive ? "md:text-palette-primary" : ""
        }`;

        const rowContent = (
          <>
            <CategoryIcon
              icon={iconProp}
              fallbackKey={item.slug || item.category || item.title}
              className="w-6 h-6 shrink-0"
            />
            <div
              className={`mx-4 grow ${
                isActive
                  ? "font-semibold md:text-palette-primary"
                  : !hasSubMenu
                  ? "text-palette-mute font-medium"
                  : ""
              }`}
            >
              {categoryName}
            </div>
            {hasSubMenu ? (
              <ArrowDirection style={{ fontSize: "1rem" }} />
            ) : null}
          </>
        );

        return (
          <li
            className="py-3 md:py-3 transition-color duration-300 hover:text-palette-primary font-bold"
            key={`${item.category}-${index}`}
          >
            {width <= 768 && hasSubMenu ? (
              <div
                className={rowClassName}
                onClick={() =>
                  onMenuItemClickHandler(
                    item.productsGroup,
                    item.category,
                    index
                  )
                }
                onMouseOver={() =>
                  props.onMouseOver?.(item.productsGroup, index, item.category)
                }
              >
                {rowContent}
              </div>
            ) : external ? (
              <a
                href={itemHref}
                target="_blank"
                rel="noopener noreferrer"
                className={rowClassName}
                onClick={() => {
                  dispatch(megaMenuActions.closeMegaMenu());
                  dispatch(sideNavBarActions.closeNavbar());
                }}
                onMouseOver={() =>
                  props.onMouseOver?.(item.productsGroup, index, item.category)
                }
              >
                {rowContent}
              </a>
            ) : (
              <Link href={itemHref}>
                <a
                  className={rowClassName}
                  onClick={() => {
                    if (width <= 768) {
                      dispatch(sideNavBarActions.closeNavbar());
                    } else {
                      onMenuItemClickHandler(
                        item.productsGroup,
                        item.category,
                        index
                      );
                    }
                  }}
                  onMouseOver={() =>
                    props.onMouseOver?.(
                      item.productsGroup,
                      index,
                      item.category
                    )
                  }
                >
                  {rowContent}
                </a>
              </Link>
            )}
          </li>
        );
      })}
    </ul>
  );
};

export default MenuItems;
