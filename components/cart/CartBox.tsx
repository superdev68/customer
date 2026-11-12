import Link from "next/link";
import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { cartUiActions } from "../../store/cartUI-slice";
import { useLanguage } from "../../hooks/useLanguage";
import { ICartRootState } from "../../lib/types/cart";
import { changeNumbersFormatEnToVi } from "../../utilities/changeNumbersFormatEnToVi";
import { vndCurrencyFormat } from "../../utilities/currencyFormat";
import CartItem from "./CartItem";
import { IUserInfoRootState } from "../../lib/types/user";

const CartBox = () => {
  const { t, locale } = useLanguage();
  const dispatch = useDispatch();

  const cartItemQuantity = useSelector(
    (state: ICartRootState) => state.cart.totalQuantity,
  );

  const cartTotalAmount = useSelector(
    (state: ICartRootState) => state.cart.totalAmount,
  );

  const cartItems = useSelector((state: ICartRootState) => state.cart.items);

  const userInfo = useSelector(
    (state: IUserInfoRootState) => state.userInfo.userInformation,
  );

  function onCloseCartBoxHandler() {
    dispatch(cartUiActions.toggleCartBox(false));
  }

  const irPrice = 1000;

  return (
    <div className="hidden lg:flex flex-col absolute top-full rtl:left-0 ltr:right-0 min-h-[15rem] max-h-[25rem] w-[20rem] bg-palette-card z-[110] shadow-md rounded-lg overflow-auto">
      <div className="relative">
        <header className="flex items-center justify-between sticky top-0 left-0 right-0 text-sm font-normal z-10 bg-palette-card p-2">
          <span>
            {locale === "en"
              ? cartItemQuantity
              : changeNumbersFormatEnToVi(cartItemQuantity)}{" "}
            {t.product}
          </span>
          <span onClick={onCloseCartBoxHandler}>
            <Link href="/cart">
              <a className="text-cyan-500">{t.seeCart}</a>
            </Link>
          </span>
        </header>
        <hr className="mt-2" />
        <div>
          <>
            {cartItems.length ? (
              cartItems.map((item) => {
                return <CartItem key={item.slug.current} product={item} />;
              })
            ) : (
              <p className="mt-20 text-center text-palette-mute font-normal">
                {t.cartIsEmpty}
              </p>
            )}
          </>
        </div>
        {cartItems.length ? (
          <div className="flex items-center sticky bottom-0 left-0 right-0 bg-palette-card font-normal py-3 px-4">
            <div className="flex flex-col flex-grow ltr:mr-2 rtl:ml-2">
              <p className="text-sm">{t.payableAmount}</p>
              <p className=" self-start text-sm font-bold">
                {locale === "vi"
                  ? `VND ${vndCurrencyFormat(cartTotalAmount)}`
                  : `đ ${irPrice}`}
              </p>
            </div>
            {!userInfo ? (
              <div onClick={onCloseCartBoxHandler}>
                <Link href={"/login"}>
                  <a className=" w-full text-center py-2 px-5 block  bg-palette-primary text-[12px] text-palette-side rounded-lg">
                    {t.loginAndOrder}
                  </a>
                </Link>
              </div>
            ) : (
              <div onClick={onCloseCartBoxHandler}>
                <Link href={"/cart"}>
                  <a className=" w-full text-center py-2.5 block  px-5 bg-palette-primary text-[12px] text-palette-side rounded-lg">
                    {t.order}
                  </a>
                </Link>
              </div>
            )}
          </div>
        ) : null}
      </div>
    </div>
  );
};

export default CartBox;
