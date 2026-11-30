export const calculateDiscountPercentage = (
  price: number,
  discount: number
) => {
  if (!discount || discount <= 0 || !price || price <= 0) {
    return price || 0;
  }
  if (discount <= 100) {
    return Math.max(0, Math.round(price - price * (discount * 0.01)));
  }
  // Nếu discount > 100: được nhập theo số tiền giảm trực tiếp (₫)
  return Math.max(0, Math.round(price - discount));
};
