import React, { useState, useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { activeMenuItemActions } from "../../../../store/activeMenuItem-slice";
import MenuItems from "../../../UI/MenuItems/MenuItems";
import { IDropDown } from "../../../../lib/types/dropDown";
import mockMenuItems from "../../../../mock/menuItems";
import SubMenu from "./SubMenu";
import { resolveCategoryHref } from "../../../../services/categoryService";

const MenusContainer = () => {
  const [subMenuItems, setSubMenuItems] = useState<IDropDown[]>();
  const [activeItemHref, setActiveItemHref] = useState<string>("");
  const dispatch = useDispatch();

  const menuItemsFromStore = useSelector(
    (state: any) => state.category?.menuItems
  );
  const currentMenuItems =
    menuItemsFromStore && menuItemsFromStore.length > 0
      ? menuItemsFromStore
      : mockMenuItems;

  function activeItem(
    submenuList: IDropDown[] | undefined,
    activeItemIndex: number,
    activeItemName: string
  ) {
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

  return (
    <div className="flex md:min-h-[492px] max-h-[75vh] overflow-hidden">
      <nav className="md:w-80 md:py-4 ltr:border-r-2 rtl:border-l-2 border-slate-300 overflow-y-auto shrink-0">
        <MenuItems onMouseOver={activeItem} />
      </nav>
      <SubMenu subMenuItems={subMenuItems} activeItemHref={activeItemHref} />
    </div>
  );
};

export default MenusContainer;
