import React, { useRef, useState } from "react";
import { AiOutlineUser } from "react-icons/ai";
import { HiChevronDown } from "react-icons/hi";
import { Transition } from "react-transition-group";
import UserAccountBox from "./UserAccountBox";
import { useSelector } from "react-redux";
import { IUserInfoRootState } from "../../../lib/types/user";

const UserAccountBtn = () => {
  const [isUserBoxOpen, setIsUserBoxOpen] = useState(false);
  const nodeRef = useRef<HTMLDivElement>(null);

  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );

  function onClose() {
    setIsUserBoxOpen(false);
  }

  function onIconClickHandler() {
    setIsUserBoxOpen((prev) => !prev);
  }

  const displayName = userInfo?.name || userInfo?.email?.split("@")[0] || "";

  return (
    <div className="relative rtl:ml-2 ltr:mr-2 z-[100]">
      <div
        className="flex items-center gap-1.5 p-2 cursor-pointer hover:text-palette-primary transition-colors select-none"
        onClick={onIconClickHandler}
      >
        <AiOutlineUser style={{ fontSize: "1.5rem" }} />
        {displayName && (
          <span className="text-xs md:text-sm font-medium max-w-[120px] truncate hidden sm:inline-block">
            {displayName}
          </span>
        )}
        <HiChevronDown />
      </div>
      <Transition
        nodeRef={nodeRef}
        in={isUserBoxOpen}
        timeout={300}
        mountOnEnter
        unmountOnExit
      >
        {(state) => {
          return (
            <>
              <div className="fixed inset-0" onClick={onClose}></div>
              <div
                ref={nodeRef}
                className="z-[100] absolute top-full ltr:right-0 rtl:left-0 min-w-[14rem] p-4 bg-palette-card rounded-lg shadow-lg border border-gray-100 dark:border-gray-800"
              >
                <UserAccountBox onClose={onClose} />
              </div>
            </>
          );
        }}
      </Transition>
    </div>
  );
};

export default UserAccountBtn;
