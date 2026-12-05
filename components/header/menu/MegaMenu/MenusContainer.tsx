import React, { useState, useEffect, useMemo } from "react";
import { useDispatch, useSelector } from "react-redux";
import { activeMenuItemActions } from "../../../../store/activeMenuItem-slice";
import MenuItems from "../../../UI/MenuItems/MenuItems";
import { IDropDown } from "../../../../lib/types/dropDown";
import { ICategoryV2 } from "../../../../lib/types/categories";
import { ITemplate } from "../../../../lib/types/template";
import mockMenuItems from "../../../../mock/menuItems";
import SubMenu from "./SubMenu";
import {
  getCategoryAndDescendantIds,
  resolveCategoryHref,
} from "../../../../services/categoryService";
import { getPublicTemplates } from "../../../../services/templateService";

let cachedTemplates: ITemplate[] | null = null;
let templatesPromise: Promise<ITemplate[]> | null = null;

const loadPublicTemplates = async (): Promise<ITemplate[]> => {
  if (cachedTemplates) {
    return cachedTemplates;
  }
  if (!templatesPromise) {
    templatesPromise = getPublicTemplates()
      .then((data) => {
        cachedTemplates = Array.isArray(data) ? data : [];
        return cachedTemplates;
      })
      .catch((err) => {
        templatesPromise = null;
        throw err;
      });
  }
  return templatesPromise;
};

const MenusContainer = () => {
  const [subMenuItems, setSubMenuItems] = useState<IDropDown[]>();
  const [activeItemHref, setActiveItemHref] = useState<string>("");
  const [activeIndex, setActiveIndex] = useState<number>(0);
  const [allTemplates, setAllTemplates] = useState<ITemplate[]>(
    cachedTemplates || []
  );
  const [loadingTemplates, setLoadingTemplates] = useState<boolean>(
    !cachedTemplates
  );
  const dispatch = useDispatch();

  const menuItemsFromStore = useSelector(
    (state: any) => state.category?.menuItems
  );
  const allCategories: ICategoryV2[] = useSelector(
    (state: any) => state.category?.categories || []
  );
  const currentMenuItems =
    menuItemsFromStore && menuItemsFromStore.length > 0
      ? menuItemsFromStore
      : mockMenuItems;

  useEffect(() => {
    let isMounted = true;
    if (cachedTemplates) {
      setAllTemplates(cachedTemplates);
      setLoadingTemplates(false);
      return;
    }

    setLoadingTemplates(true);
    loadPublicTemplates()
      .then((list) => {
        if (!isMounted) return;
        setAllTemplates(list);
      })
      .catch(() => {
        if (!isMounted) return;
        setAllTemplates([]);
      })
      .finally(() => {
        if (isMounted) setLoadingTemplates(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  function activeItem(
    submenuList: IDropDown[] | undefined,
    activeItemIndex: number,
    activeItemName: string
  ) {
    setActiveIndex(activeItemIndex);
    setSubMenuItems(submenuList);
    const matchedItem = currentMenuItems[activeItemIndex];
    setActiveItemHref(
      resolveCategoryHref(matchedItem?.href, `/${activeItemName}`)
    );
    dispatch(activeMenuItemActions.setActiveMenuItemIndex(activeItemIndex));
    dispatch(activeMenuItemActions.setActiveMenuItemText(activeItemName));
  }

  useEffect(() => {
    if (currentMenuItems.length > 0) {
      const firstItem = currentMenuItems[0];
      setActiveIndex(0);
      if (firstItem?.productsGroup) {
        setSubMenuItems(firstItem.productsGroup);
      } else {
        setSubMenuItems(undefined);
      }
      setActiveItemHref(
        resolveCategoryHref(firstItem?.href, `/${firstItem?.category || ""}`)
      );
      dispatch(activeMenuItemActions.setActiveMenuItemIndex(0));
      dispatch(
        activeMenuItemActions.setActiveMenuItemText(firstItem?.category || "")
      );
    }
    return () => {
      dispatch(activeMenuItemActions.setActiveMenuItemIndex(0));
      dispatch(
        activeMenuItemActions.setActiveMenuItemText(
          currentMenuItems[0]?.category || ""
        )
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [currentMenuItems]);

  const activeTemplates = useMemo(() => {
    if (!allTemplates.length || !currentMenuItems.length) return [];
    const matchedItem = currentMenuItems[activeIndex] || currentMenuItems[0];
    if (!matchedItem) return [];

    let categoryId: string | undefined = matchedItem.id
      ? String(matchedItem.id)
      : undefined;

    if (!categoryId && allCategories.length > 0) {
      const targetSlug = (matchedItem.slug || matchedItem.category || "")
        .trim()
        .toLowerCase();
      const targetTitle = (matchedItem.title || "").trim().toLowerCase();
      const found = allCategories.find(
        (cat) =>
          (cat.slug?.current || "").trim().toLowerCase() === targetSlug ||
          (cat.title || "").trim().toLowerCase() === targetTitle
      );
      if (found?._id) {
        categoryId = String(found._id);
      }
    }

    if (categoryId && allCategories.length > 0) {
      const allowedIds = getCategoryAndDescendantIds(categoryId, allCategories);
      return allTemplates.filter(
        (tpl) => tpl.category?.id && allowedIds.has(String(tpl.category.id))
      );
    }

    const fallbackKeys = [
      matchedItem.title,
      matchedItem.category,
      matchedItem.slug,
    ]
      .filter(Boolean)
      .map((s) => String(s).trim().toLowerCase());

    return allTemplates.filter((tpl) => {
      const catName = (tpl.category?.name || "").trim().toLowerCase();
      return Boolean(catName && fallbackKeys.includes(catName));
    });
  }, [allTemplates, allCategories, currentMenuItems, activeIndex]);

  return (
    <div className="flex md:min-h-[492px] max-h-[75vh] overflow-hidden">
      <nav className="md:w-80 md:py-4 ltr:border-r-2 rtl:border-l-2 border-slate-300 dark:border-slate-700 overflow-y-auto shrink-0">
        <MenuItems onMouseOver={activeItem} />
      </nav>
      <SubMenu
        subMenuItems={subMenuItems}
        activeItemHref={activeItemHref}
        templates={activeTemplates}
        loadingTemplates={loadingTemplates}
      />
    </div>
  );
};

export default MenusContainer;
