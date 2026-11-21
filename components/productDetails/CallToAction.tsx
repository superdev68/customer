import React, { useEffect, useState } from "react";
import { useTheme } from "next-themes";
import { HiOutlinePlusSm, HiMinusSm } from "react-icons/hi";
import { BsCartPlus } from "react-icons/bs";
import { useLanguage } from "../../hooks/useLanguage";
import { useDispatch } from "react-redux";
import { cartActions } from "../../store/cart-slice";
import { IProduct } from "../../lib/types/products";
import ProductPrice from "../UI/ProductPrice";
import { toast } from "react-toastify";

interface Props {
  product: IProduct;
}

const CallToAction: React.FC<Props> = ({ product }) => {
  const [counter, setCounter] = useState(1);
  const { t } = useLanguage();
  const { theme } = useTheme();

  useEffect(() => {
    setCounter(1);
  }, [product]);

  const dispatch = useDispatch();

  function addToCartHandler() {
    dispatch(
      cartActions.addItemToCart({
        product,
        quantity: counter,
      }),
    );

    toast.success(t.productAddedToCartMsg, {
      theme: theme === "dark" ? "dark" : "light",
    });
  }

  function increment() {
    setCounter((prev) => Math.min(prev + 1, 10));
  }

  function decrement() {
    setCounter((prev) => Math.max(prev - 1, 1));
  }

  function onInputNumberChangeHandler(e: React.ChangeEvent<HTMLInputElement>) {
    const value = e.currentTarget.value;

    if (value === "") {
      setCounter(1);
      return;
    }

    const number = Number(value);

    if (Number.isInteger(number) && number >= 1 && number <= 10) {
      setCounter(number);
    }
  }

  return (
    <div
      className="
        box-border flex flex-col items-center
        w-full min-w-0 flex-grow
        md:w-auto md:sticky md:top-36 md:max-w-[350px]
        mt-8
        rtl:mr-auto ltr:ml-auto xl:rtl:ml-2
        p-4 sm:p-5 xl:p-6
        border border-gray-200 dark:border-gray-700
        shadow-lg shadow-gray-200/50 dark:shadow-black/30
        bg-white dark:bg-gray-900
        rounded-xl
        transition-colors duration-200
      "
    >
      {/* Price */}
      <div className="flex flex-col w-full min-w-0">
        <p className="text-base sm:text-lg text-gray-800 dark:text-gray-100">
          {t.price}
        </p>

        <ProductPrice
          price={product.price}
          discount={product.discount}
          isLargeSize={true}
        />
      </div>

      {/* Quantity selector */}
      <div className="flex items-center justify-center gap-3 sm:gap-4 mt-6 w-full">
        <button
          type="button"
          onClick={increment}
          disabled={counter >= 10}
          aria-label="Increase quantity"
          className="
            flex shrink-0 items-center justify-center
            w-10 h-10
            rounded-lg
            text-gray-700 dark:text-gray-200
            bg-gray-100 dark:bg-gray-800
            hover:bg-gray-200 dark:hover:bg-gray-700
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors
          "
        >
          <HiOutlinePlusSm className="text-2xl" />
        </button>

        <input
          className="
            box-border w-[70px] min-w-0 h-10 shrink-0
            text-center text-gray-900 dark:text-gray-100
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
          step={1}
          value={counter}
          onChange={onInputNumberChangeHandler}
        />

        <button
          type="button"
          onClick={decrement}
          disabled={counter <= 1}
          aria-label="Decrease quantity"
          className="
            flex shrink-0 items-center justify-center
            w-10 h-10
            rounded-lg
            text-gray-700 dark:text-gray-200
            bg-gray-100 dark:bg-gray-800
            hover:bg-gray-200 dark:hover:bg-gray-700
            disabled:opacity-40 disabled:cursor-not-allowed
            transition-colors
          "
        >
          <HiMinusSm className="text-2xl" />
        </button>
      </div>

      {/* Add to cart */}
      <button
        type="button"
        onClick={addToCartHandler}
        className="
          flex items-center justify-center gap-2
          w-full md:w-auto md:min-w-[180px]
          mt-6
          px-4 lg:px-8 py-3 sm:py-4
          text-sm sm:text-base
          text-palette-side
          bg-palette-primary/90
          hover:bg-palette-primary
          rounded-lg shadow-lg
          transition-colors duration-200
          cursor-pointer
          whitespace-nowrap
        "
      >
        <BsCartPlus className="text-xl shrink-0" />
        <span>{t.addToCart}</span>
      </button>
    </div>
  );
};

export default CallToAction;
