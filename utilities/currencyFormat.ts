// Rial currency format
export const irrCurrencyFormat = (price: number | undefined) => {
  return price ? new Intl.NumberFormat("fa-IR").format(price) : null;
};

//pound currency format
export const gbpCurrencyFormat = (price: number | undefined) => {
  return price ? new Intl.NumberFormat("en-GB").format(price) : null;
};

// Vietnamese Dong currency format
export const vndCurrencyFormat = (price: number | undefined) => {
  return price != null
    ? new Intl.NumberFormat("vi-VN").format(price) + " ₫"
    : null;
};