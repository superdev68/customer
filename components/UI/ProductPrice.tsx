import React from "react";
import { useLanguage } from "../../hooks/useLanguage";
import { calculateDiscountPercentage } from "../../utilities/calculateDiscountPercentage";
import { changeNumbersFormatEnToVi } from "../../utilities/changeNumbersFormatEnToVi";
import { vndCurrencyFormat } from "../../utilities/currencyFormat";

interface Props {
  price: number;
  discount?: number;
  isLargeSize?: boolean;
  isInSlider?: boolean;
}
const ProductPrice: React.FC<Props> = ({
  price,
  discount,
  isLargeSize = true,
  isInSlider,
}) => {
  const { t, locale } = useLanguage();
  const discountPrice = discount
    ? calculateDiscountPercentage(price, discount)
    : 0;

  const displayPercent = discount
    ? discount <= 100
      ? discount
      : price > 0
      ? Math.min(100, Math.round((discount / price) * 100))
      : 0
    : 0;

  //style base on component position
  const textMainPriceSize = isLargeSize
    ? "text-xl md:text-2xl"
    : "text-md md:text-lg";
  const textDiscountPriceSize = isLargeSize
    ? "text-md md:text-xl"
    : "text-[12px] md:text-md";
  const flexDirection = isInSlider || locale === "en" ? "row" : "row";

  return (
    <div>
      <div
        className={`flex rtl:justify-end rtl:self-end ltr:self-start text-left mt-2`}
      >
        {discount ? (
          <div className="flex items-end flex-wrap" style={{ flexDirection }}>
            <span className="flex flex-col">
              <del className={`md:text-sm ${textDiscountPriceSize}`}>
                {vndCurrencyFormat(price)}
                <sup className="text-sm ml-0.5">đ</sup>
              </del>
              <ins
                className={`font-bold self-end no-underline mt-1 ${textMainPriceSize} text-[#1dbfaf] dark:text-rose-200`}
              >
                {vndCurrencyFormat(discountPrice)}
                <sup className="text-sm ml-0.5">đ</sup>
              </ins>
            </span>
            <span
              className="text-green-800 dark:text-green-200 ml-1 text-[12px] inline-block font-semibold"
              style={{ direction: "ltr" }}
            >{`(-${
              locale === "en" ? displayPercent : changeNumbersFormatEnToVi(displayPercent)
            }%)`}</span>
          </div>
        ) : (
          <div>
            {isInSlider ? <div className="h-[1.4rem]"></div> : null}{" "}
            <div
              className={`flex items-center ${textMainPriceSize} font-bold no-underline`}
              style={{ flexDirection }}
            >
              <span>{vndCurrencyFormat(price)}</span>
              <sup className="text-sm ml-0.5">đ</sup>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ProductPrice;
