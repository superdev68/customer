import Image from "next/image";
import Link from "next/link";
import React, { useState } from "react";
import { HiMinusSm, HiOutlinePlusSm, HiOutlineTrash } from "react-icons/hi";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import { useLanguage } from "../../hooks/useLanguage";
import { urlFor } from "../../lib/client";
import { ICartRootState } from "../../lib/types/cart";
import { IProduct } from "../../lib/types/products";
import { cartActions } from "../../store/cart-slice";
import ProductPrice from "../UI/ProductPrice";

interface Props {
  product: IProduct;
}
const CartItem: React.FC<Props> = ({ product }) => {
  const productQuantity = useSelector(
    (state: ICartRootState) =>
      state.cart.items.find(
        (item) => item.slug.current === product.slug.current,
      )?.quantity,
  );
  const [counter, setCounter] = useState(productQuantity);
  const dispatch = useDispatch();
  const { t } = useLanguage();

  function increment(product: IProduct) {
    setCounter((prev) => ++prev!);
    dispatch(cartActions.addItemToCart({ product: product, quantity: 1 }));
  }

  function decrement(slug: string) {
    setCounter((prev) => --prev!);
    dispatch(cartActions.removeItemFromCart(slug));
  }

  function onInputNumberChangeHandler(e: React.ChangeEvent<HTMLInputElement>) {
    if (+e.currentTarget.value >= 1 && +e.currentTarget.value <= 10) {
      setCounter(+e.currentTarget.value);
    }
  }
  return (
    <div className="flex items-center flex-wrap sm:my-4 sm:py-4 px-2 border-b border-gray-200 dark:border-gray-700">
      <div className="lg:w-1/2 sm:min-w-[290px]">
        <Link
          href={`/${product.category[0]}/${product.category[1]}/${product.category[2]}/${product.slug.current}`}
        >
          <a className="flex flex-wrap sm:flex-nowrap justify-center items-center flex-grow">
            <div className="sm:min-w-[100px] md:min-w-[130px]">
              <Image
                src={urlFor(product?.image[0]).url()}
                width={200}
                height={200}
                alt={product.name}
                className="object-contain"
              />
            </div>
            <div
              className="flex-grow text-sm font-normal mb-2 sm:mb-0 mx-2 w-full"
              style={{ direction: "ltr" }}
            >
              {product.name}
            </div>
          </a>
        </Link>
      </div>
      <div className="flex flex-wrap flex-grow md:items-center mb-4 sm:mb-0">
        <div className="flex-grow my-2 sm:my-0">
          <div className="flex items-center justify-start lg:justify-center gap-3 sm:gap-4">
            {/* Increase */}
            <button
              type="button"
              onClick={() => increment(product)}
              className="
      flex shrink-0 items-center justify-center
      w-10 h-10
      rounded-lg
      text-gray-700 dark:text-gray-200
      bg-gray-100 dark:bg-gray-800
      hover:bg-gray-200 dark:hover:bg-gray-700
      transition-colors
    "
            >
              <HiOutlinePlusSm className="text-xl" />
            </button>

            {/* Quantity input */}
            <input
              className="
      box-border w-[70px] h-10 shrink-0
      text-center
      text-gray-900 dark:text-gray-100
      bg-white dark:bg-gray-800
      border border-gray-300 dark:border-gray-600
      rounded-lg shadow-sm
      focus:outline-none
      focus:ring-2 focus:ring-palette-primary/50
      focus:border-palette-primary
      transition-colors duration-200
    "
              type="number"
              min={1}
              max={10}
              value={counter}
              onChange={onInputNumberChangeHandler}
            />

            {/* Decrease / Remove */}
            <button
              type="button"
              onClick={() => decrement(product.slug.current)}
              aria-label={
                counter === 1 ? "Remove product" : "Decrease quantity"
              }
              className={`
      flex shrink-0 items-center justify-center
      w-10 h-10
      rounded-lg
      transition-colors
      ${
        counter === 1
          ? "text-red-500 bg-red-50 dark:bg-red-950/30 hover:bg-red-100 dark:hover:bg-red-950/50"
          : "text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700"
      }
    `}
            >
              {counter === 1 ? (
                <HiOutlineTrash className="text-xl" />
              ) : (
                <HiMinusSm className="text-xl" />
              )}
            </button>
          </div>
        </div>
        <div className="flex flex-col flex-grow font-normal rtl:mr-1 lrt:ml-1">
          <p>{t.totalAmount}</p>
          {/* <ProductPrice
            price={product.price * counter!}
            discount={product.discount}
          /> */}
        </div>
      </div>
    </div>
  );
};

export default CartItem;
