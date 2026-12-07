import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AiOutlineUser } from "react-icons/ai";
import { HiChevronDown, HiOutlineCreditCard } from "react-icons/hi";
import { Transition } from "react-transition-group";
import UserAccountBox from "./UserAccountBox";
import { useDispatch, useSelector } from "react-redux";
import { IUserInfoRootState } from "../../../lib/types/user";
import { userInfoActions } from "../../../store/user-slice";
import { walletService } from "../../../services/walletService";

const UserAccountBtn = () => {
  const dispatch = useDispatch();
  const [isUserBoxOpen, setIsUserBoxOpen] = useState(false);
  const [walletBalance, setWalletBalance] = useState<number | null>(null);
  const nodeRef = useRef<HTMLDivElement>(null);

  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation
  );
  const userId = userInfo?.id ?? userInfo?._id;

  useEffect(() => {
    if (!userId) {
      setWalletBalance(null);
      return;
    }
    let active = true;
    const loadBalance = () => {
      walletService
        .getBalance(userId)
        .then((res) => {
          if (active) setWalletBalance(res.balance ?? 0);
        })
        .catch(() => {
          if (active) setWalletBalance((prev) => (prev !== null ? prev : 0));
        });
    };

    loadBalance();

    const handleBalanceUpdated = (event: Event) => {
      const custom = event as CustomEvent<{ balance?: number }>;
      if (typeof custom?.detail?.balance === "number") {
        setWalletBalance(custom.detail.balance);
      } else {
        loadBalance();
      }
    };

    const handleUnauthorized = () => {
      dispatch(userInfoActions.userLogout());
      setWalletBalance(null);
    };

    window.addEventListener("wallet:balance-updated", handleBalanceUpdated);
    window.addEventListener("auth:unauthorized", handleUnauthorized);
    window.addEventListener("focus", loadBalance);
    return () => {
      active = false;
      window.removeEventListener("wallet:balance-updated", handleBalanceUpdated);
      window.removeEventListener("auth:unauthorized", handleUnauthorized);
      window.removeEventListener("focus", loadBalance);
    };
  }, [userId, dispatch]);

  function onClose() {
    setIsUserBoxOpen(false);
  }

  function onIconClickHandler() {
    setIsUserBoxOpen((prev) => !prev);
  }

  const displayName = userInfo?.name || userInfo?.email?.split("@")[0] || "";

  return (
    <div className="flex items-center gap-1.5 rtl:ml-2 ltr:mr-2 z-[100]">
      {userId && (
        <Link href="/wallet">
          <a
            title="Ví & Nạp tiền"
            className="flex flex-none items-center gap-1.5 rounded-xl px-2.5 py-1.5 sm:gap-2 sm:px-3 text-xs sm:text-sm font-semibold tabular-nums transition-colors bg-[#2563eb]/10 text-[#2563eb] hover:bg-[#2563eb]/15 dark:bg-blue-500/20 dark:text-blue-300 dark:hover:bg-blue-500/30"
          >
            <HiOutlineCreditCard className="h-4 w-4 shrink-0" />
            <span>
              {walletBalance !== null
                ? `${Math.round(walletBalance).toLocaleString("vi-VN")}đ`
                : "Ví"}
            </span>
          </a>
        </Link>
      )}
      <div className="relative">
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
    </div>
  );
};

export default UserAccountBtn;