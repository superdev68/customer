import React from "react";
import Link from "next/link";
import { useLanguage } from "../../../../hooks/useLanguage";
import { IDropDown } from "../../../../lib/types/dropDown";
import { useDispatch, useSelector } from "react-redux";
import { megaMenuActions } from "../../../../store/megaMenu-slice";
import { IActiveMenuItemRootState } from "../../../../lib/types/activeMenuItem";
import { HiChevronRight, HiChevronLeft } from "react-icons/hi";
import {
  isExternalLink,
  resolveCategoryHref,
} from "../../../../services/categoryService";

interface Props {
  subMenuItems: IDropDown[] | undefined;
  activeItemHref?: string;
}

const SubMenu: React.FC<Props> = ({ subMenuItems, activeItemHref }) => {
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

  return (
    <div className="flex flex-col px-6 py-5 w-full max-h-[75vh] overflow-y-auto">
      <div className="flex items-center shrink-0 hover:text-palette-primary transition-color duration-300">
        {activeMenuItemText ? (
          <>
            {rootIsExternal ? (
              <a
                href={rootHref}
                target="_blank"
                rel="noopener noreferrer"
                className="block rtl:ml-2 ltr:mr-2 text-[16px]"
                onClick={closeMenu}
              >
                {t.seeAllProduct}
              </a>
            ) : (
              <Link href={rootHref}>
                <a
                  className="block rtl:ml-2 ltr:mr-2 text-[16px]"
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
      <br />
      <div
        className="relative grow md:h-[410px] md:columns-[260px] xl:max-w-4xl overflow-x-auto"
        style={{ columnFill: "auto" }}
      >
        {subMenuItems && subMenuItems.length > 0 && activeMenuItemText ? (
          <>
            {subMenuItems.map((menuTitle: any, index: number) => {
              const displayTitle =
                t[`${menuTitle.title}`] ||
                menuTitle.displayTitle ||
                menuTitle.title;
              const subGroupHref = resolveCategoryHref(
                menuTitle.href,
                `/${activeMenuItemText}/${menuTitle.title}`
              );
              const subGroupExternal = isExternalLink(subGroupHref);

              return (
                <div
                  className="py-3"
                  key={`${menuTitle.title || menuTitle}-${index}`}
                >
                  {subGroupExternal ? (
                    <a
                      href={subGroupHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="block break-after-avoid text-sm rtl:ml-10 ltr:mr-10 font-bold px-2 ltr:border-l-4 rtl:border-r-4 border-palette-primary rounded-sm hover:text-palette-primary transition-color duration-300"
                      onClick={closeMenu}
                    >
                      {displayTitle}
                    </a>
                  ) : (
                    <Link href={subGroupHref}>
                      <a
                        className="block break-after-avoid text-sm rtl:ml-10 ltr:mr-10 font-bold px-2 ltr:border-l-4 rtl:border-r-4 border-palette-primary rounded-sm hover:text-palette-primary transition-color duration-300"
                        onClick={closeMenu}
                      >
                        {displayTitle}
                      </a>
                    </Link>
                  )}
                  {menuTitle.subtitles?.map((subItem: any, subIndex: number) => {
                    const isObj = typeof subItem === "object" && subItem !== null;
                    const subKey = isObj ? subItem.title : subItem;
                    const displaySubTitle = isObj
                      ? t[`${subItem.title}`] ||
                        subItem.displayTitle ||
                        subItem.title
                      : t[`${subItem}`] || subItem;
                    const subHref = resolveCategoryHref(
                      isObj ? subItem.href : undefined,
                      `/${activeMenuItemText}/${menuTitle.title}/${subKey}`
                    );
                    const subExternal = isExternalLink(subHref);

                    return subExternal ? (
                      <a
                        href={subHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        key={`${subKey}-${subIndex}`}
                        className="block py-2 hover:text-palette-primary transition-color duration-200"
                        onClick={closeMenu}
                      >
                        {displaySubTitle}
                      </a>
                    ) : (
                      <Link href={subHref} key={`${subKey}-${subIndex}`}>
                        <a
                          className="block py-2 hover:text-palette-primary transition-color duration-200"
                          onClick={closeMenu}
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
