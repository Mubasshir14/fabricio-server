import { ICoupon } from './coupon.interface';

export const calculateDiscount = (
  coupon: ICoupon,
  orderAmount: number,
): number => {
  let discountAmount = 0;

  if (coupon.discountType === 'Percentage') {
    discountAmount = Number(
      ((coupon.discountValue / 100) * orderAmount).toFixed(2),
    );
  } else if (coupon.discountType === 'Flat') {
    discountAmount = coupon.discountValue;
  }

  return discountAmount;
};
