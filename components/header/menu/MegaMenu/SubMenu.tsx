import React from "react";
import Link from "next/link";
import { useLanguage } from "../../../../hooks/useLanguage";
import { IDropDown } from "../../../../lib/types/dropDown";
import { useDispatch, useSelector } from "react-redux";
import { megaMenuActions } from "../../../../store/megaMenu-slice";
import { IActiveMenuItemRootState } from "../../../../lib/types/activeMenuItem";
import { HiChevronRight, HiChevronLeft } from "react-icons/hi";

interface Props {
  subMenuItems: IDropDown[] | undefined;
}
const SubMenu: React.FC<Props> = ({ subMenuItems }) => {
  const { t, locale } = useLanguage();
  const ArrowDirection = locale === "en" ? HiChevronRight : HiChevronLeft;
  const dispatch = useDispatch();

  const activeMenuItemText = useSelector(
    (state: IActiveMenuItemRootState) => state.activeMenuItem.activeMenuItemText
  );

  return (
    <div className="flex flex-col px-6 py-5 w-full">
      <div className="flex items-center hover:text-palette-primary transition-color duration-300">
        {activeMenuItemText ? (
          <>
            <Link href={`/${activeMenuItemText}`}>
              <a
                className="block rtl:ml-4 lrt:mr-4 text-[16px] font-medium"
                onClick={() => dispatch(megaMenuActions.closeMegaMenu())}
              >
                {t.seeAllProduct}
              </a>
            </Link>
            <ArrowDirection style={{ fontSize: "1rem", color: "inherit" }} />
          </>
        ) : null}
      </div>
      <br />
      <div className="relative grow md:columns-[188px] xl:columns-3 xl:max-w-4xl    ">
        {subMenuItems && subMenuItems.length > 0 && activeMenuItemText ? (
          <>
            {subMenuItems.map((menuTitle: any, index: number) => {
              const displayTitle =
                t[`${menuTitle.title}`] || menuTitle.displayTitle || menuTitle.title;

              return (
                <div className="py-3" key={`${menuTitle.title || menuTitle}-${index}`}>
                  <Link href={`/${activeMenuItemText}/${menuTitle.title}`}>
                    <a
                      className="block text-sm rtl:ml-10 ltr:mr-10 font-bold px-2 ltr:border-l-4 rtl:border-r-4 border-palette-primary rounded-sm hover:text-palette-primary transition-color duration-300"
                      onClick={() => dispatch(megaMenuActions.closeMegaMenu())}
                    >
                      {displayTitle}
                    </a>
                  </Link>
                  {menuTitle.subtitles?.map((subTitle: string, subIndex: number) => {
                    const displaySubTitle = t[`${subTitle}`] || subTitle;
                    return (
                      <Link
                        href={`/${activeMenuItemText}/${menuTitle.title}/${subTitle}`}
                        key={`${subTitle}-${subIndex}`}
                      >
                        <a
                          className="block py-2 ltr:pl-5 rtl:pr-5 hover:text-palette-primary transition-color duration-200"
                          onClick={() =>
                            dispatch(megaMenuActions.closeMegaMenu())
                          }
                        >
                          {displaySubTitle}
                        </a>
                      </Link>
                    );
                  })}
                </div>
              );
            })}
          </>
        ) : (
          <p className="text-sm text-palette-mute absolute top-[45%] ltr:left-[30%] rtl:right-[30%]">
            {t.noProduct}
          </p>
        )}
      </div>
    </div>
  );
};

export default SubMenu;
