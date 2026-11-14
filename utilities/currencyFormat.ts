// Vietnamese Dong currency format
export const vndCurrencyFormat = (price: number | undefined) => {
  return price != null
    ? new Intl.NumberFormat("vi-VN").format(price) + " vnđ"
    : null;
};