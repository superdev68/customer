import Link from "next/link";
import React from "react";
import { useDispatch, useSelector } from "react-redux";
import { userInfoActions } from "../../../store/user-slice";
import { useLanguage } from "../../../hooks/useLanguage";
import { AiOutlineHeart } from "react-icons/ai";
import { IoLogOutOutline } from "react-icons/io5";
import { HiOutlineShoppingBag, HiOutlineCreditCard } from "react-icons/hi";
import jsCookie from "js-cookie";
import { IUserInfoRootState } from "../../../lib/types/user";

interface Props {
  onClose: () => void;
}

const UserAccountBox: React.FC<Props> = ({ onClose }) => {
  const { t } = useLanguage();
  const dispatch = useDispatch();

  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation,
  );

  function onLogoutClickHandler() {
    dispatch(userInfoActions.userLogout());
    jsCookie.remove("userInfo");
    onClose();
  }

  const initialLetter = (userInfo?.name || userInfo?.email)
    ?.slice(0, 1)
    .toUpperCase();

  return (
    <div>
      {/* Thông tin người dùng */}
      <div className="pb-3 mb-3 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center gap-2.5">
          <div className="w-10 h-10 rounded-full bg-palette-primary/10 text-palette-primary flex items-center justify-center font-bold text-base shrink-0 select-none">
            {initialLetter}
          </div>
          <div className="overflow-hidden">
            <p className="font-semibold text-sm truncate text-palette-base">
              {userInfo?.name || "Người dùng"}
            </p>
            <p
              className="text-xs text-palette-mute truncate mt-0.5"
              title={userInfo?.email}
            >
              {userInfo?.email}
            </p>
          </div>
        </div>
        {userInfo?.isAdmin || userInfo?.role === "ADMIN" ? (
          <span className="inline-block mt-2 text-[10px] bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300 px-2 py-0.5 rounded-full font-medium">
            Quản trị viên
          </span>
        ) : null}
      </div>

      <ul>
        <li className="my-1 py-1" onClick={onClose}>
          <Link href={"/wallet"}>
            <a className="flex items-center hover:text-palette-primary transition-colors">
              <HiOutlineCreditCard
                style={{
                  fontSize: "1.3rem",
                  width: "1.8rem",
                }}
              />
              <span className="font-normal rtl:mr-1 ltr:ml-1">
                Ví &amp; Nạp tiền
              </span>
            </a>
          </Link>
        </li>
        <li className="my-1 py-1" onClick={onClose}>
          <Link href={"/orders"}>
            <a className="flex items-center hover:text-palette-primary transition-colors">
              <HiOutlineShoppingBag
                style={{
                  fontSize: "1.3rem",
                  width: "1.8rem",
                }}
              />
              <span className="font-normal rtl:mr-1 ltr:ml-1">
                {t.orders || "Đơn hàng của tôi"}
              </span>
            </a>
          </Link>
        </li>
        <li className="my-1 py-1" onClick={onClose}>
          <Link href={"/favorite"}>
            <a className="flex items-center hover:text-palette-primary transition-colors">
              <AiOutlineHeart
                style={{
                  fontSize: "1.2rem",
                  width: "1.8rem",
                }}
              />
              <span className="font-normal rtl:mr-1 ltr:ml-1">
                {t.favorites}
              </span>
            </a>
          </Link>
        </li>
        <li className="my-1 py-1" onClick={onLogoutClickHandler}>
          <Link href={`/`}>
            <a className="flex items-center hover:text-palette-primary transition-colors">
              <IoLogOutOutline
                style={{
                  fontSize: "1.5rem",
                  width: "1.8rem",
                }}
              />
              <span className="font-normal rtl:mr-1 ltr:ml-1">{t.logout}</span>
            </a>
          </Link>
        </li>
      </ul>
    </div>
  );
};

export default UserAccountBox;
