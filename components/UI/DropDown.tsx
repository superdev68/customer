import React, { useState, forwardRef, useRef } from "react";
import Link from "next/link";
import { HiChevronUp, HiChevronDown } from "react-icons/hi";
import { Transition } from "react-transition-group";

import { IDropDown } from "../../lib/types/dropDown";
import { useDispatch, useSelector } from "react-redux";
import { sideNavBarActions } from "../../store/sideNavBar-slice";
import { IActiveMenuItemRootState } from "../../lib/types/activeMenuItem";
import { useLanguage } from "../../hooks/useLanguage";
import {
  isExternalLink,
  resolveCategoryHref,
} from "../../services/categoryService";

interface Props {
  dropDown: IDropDown;
  ref?: React.HTMLProps<HTMLDivElement>;
}

const DropDown = forwardRef<HTMLDivElement, Props>(({ dropDown }, ref) => {
  const [openDropdown, setOpenDropDown] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);
  const dispatch = useDispatch();
  const { t } = useLanguage();
  const ArrowDirection = !openDropdown ? HiChevronDown : HiChevronUp;

  const activeMenuItemText = useSelector(
    (state: IActiveMenuItemRootState) => state.activeMenuItem.activeMenuItemText
  );

  const closeNavbar = () => {
    dispatch(sideNavBarActions.closeNavbar());
  };

  const displayDropDownTitle =
    t[`${dropDown.title}`] || dropDown.displayTitle || dropDown.title;
  const hasSubtitles =
    Array.isArray(dropDown.subtitles) && dropDown.subtitles.length > 0;
  const groupHref = resolveCategoryHref(
    dropDown.href,
    `/${activeMenuItemText}/${dropDown.title}`
  );
  const groupExternal = isExternalLink(groupHref);

  if (!hasSubtitles) {
    return (
      <div className="origin-top" ref={ref}>
        {groupExternal ? (
          <a
            href={groupHref}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center cursor-pointer py-4 px-6"
            onClick={closeNavbar}
          >
            <h3 className="ltr:mr-3 rtl:ml-3 text-md font-bold grow">
              {displayDropDownTitle}
            </h3>
          </a>
        ) : (
          <Link href={groupHref}>
            <a
              className="flex items-center cursor-pointer py-4 px-6"
              onClick={closeNavbar}
            >
              <h3 className="ltr:mr-3 rtl:ml-3 text-md font-bold grow">
                {displayDropDownTitle}
              </h3>
            </a>
          </Link>
        )}
      </div>
    );
  }

  return (
    <div className="origin-top" ref={ref}>
      <div
        className="flex items-center cursor-pointer py-4 px-6"
        onClick={() => setOpenDropDown((prevState) => !prevState)}
      >
        <h3 className="ltr:mr-3 rtl:ml-3 text-md font-bold grow">
          {displayDropDownTitle}
        </h3>
        <ArrowDirection style={{ fontSize: "1.5rem" }} />
      </div>
      <Transition
        mountOnEnter
        unmountOnExit
        in={openDropdown}
        timeout={300}
        nodeRef={nodeRef}
      >
        {(state) => (
          <>
            <div
              ref={nodeRef}
              className={`origin-top rtl:mr-8 ltr:ml-8 px-2 rtl:border-r-4 ltr:border-l-4 border-slate-400
          ${
            state === "entering"
              ? `animate-dropDown`
              : state === "entered"
              ? "scale-y-100 opacity-100"
              : "animate-dropDownExit"
          }
          `}
            >
              {dropDown.subtitles.map((item: any, index: number) => {
                const isObj = typeof item === "object" && item !== null;
                const subKey = isObj ? item.title : item;
                const displaySub = isObj
                  ? t[`${item.title}`] || item.displayTitle || item.title
                  : t[`${item}`] || item;
                const subHref = resolveCategoryHref(
                  isObj ? item.href : undefined,
                  `/${activeMenuItemText}/${dropDown.title}/${subKey}`
                );
                const subExternal = isExternalLink(subHref);

                return (
                  <div
                    className="ltr:pl-6 rtl:pr-6 py-3"
                    key={`${subKey}-${index}`}
                  >
                    {subExternal ? (
                      <a
                        href={subHref}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={closeNavbar}
                      >
                        <div>{displaySub}</div>
                      </a>
                    ) : (
                      <Link href={subHref}>
                        <a>
                          <div onClick={closeNavbar}>{displaySub}</div>
                        </a>
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </Transition>
    </div>
  );
});

DropDown.displayName = "DropDown";
export default DropDown;
