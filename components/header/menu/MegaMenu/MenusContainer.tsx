import React, { useState, useEffect } from "react";
import { useDispatch } from "react-redux";
import { activeMenuItemActions } from "../../../../store/activeMenuItem-slice";
import MenuItems from "../../../UI/MenuItems/MenuItems";
import { IDropDown } from "../../../../lib/types/dropDown";
import mockMenuItems from "../../../../mock/menuItems";
import SubMenu from "./SubMenu";

const MenusContainer = () => {
  const [subMenuItems, setSubMenuItems] = useState<IDropDown[]>();
  const dispatch = useDispatch();

  function activeItem(
    submenuList: IDropDown[] | undefined,
    activeItemIndex: number,
    activeItemName: string
  ) {
    setSubMenuItems(submenuList);
    dispatch(activeMenuItemActions.setActiveMenuItemIndex(activeItemIndex));
    dispatch(activeMenuItemActions.setActiveMenuItemText(activeItemName));
  }

  useEffect(() => {
    if (mockMenuItems.length > 0) {
      if (mockMenuItems[0]?.productsGroup) {
        setSubMenuItems(mockMenuItems[0].productsGroup);
      } else {
        setSubMenuItems(undefined);
      }
      dispatch(activeMenuItemActions.setActiveMenuItemIndex(0));
      dispatch(
        activeMenuItemActions.setActiveMenuItemText(
          mockMenuItems[0]?.category || ""
        )
      );
    }
    return () => {
      dispatch(activeMenuItemActions.setActiveMenuItemIndex(0));
      dispatch(
        activeMenuItemActions.setActiveMenuItemText(
          mockMenuItems[0]?.category || ""
        )
      );
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className=" flex">
      <nav className="md:w-80 md:py-4 ltr:border-r-2 rtl:border-l-2 border-slate-300">
        <MenuItems onMouseOver={activeItem} />
      </nav>
      <SubMenu subMenuItems={subMenuItems} />
    </div>
  );
};

export default MenusContainer;
