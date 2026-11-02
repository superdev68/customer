export const changeNumbersFormatEnToVi = (number: number | string) =>
  new Intl.NumberFormat("vi-VN").format(Number(number));