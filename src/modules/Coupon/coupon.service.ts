import { StatusCodes } from 'http-status-codes';
import AppError from '../../app/errors/AppError';
import { ICoupon } from './coupon.interface';
import { Coupon } from './coupon.model';
import httpStatus from 'http-status';
import QueryBuilder from '../../app/builder/QueryBuilder';
import { calculateDiscount } from './coupon.utils';

const createCoupon = async (couponData: Partial<ICoupon>) => {
  const isExists = await Coupon.findOne({ code: couponData?.code });
  if (isExists) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Coupon code already exists!');
  }
  const coupon = new Coupon({
    ...couponData,
  });
  return await coupon.save();
};

const getAllCoupon = async (query: Record<string, unknown>) => {
  const couponQuery = new QueryBuilder(Coupon.find(), query)
    .search(['code'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await couponQuery.modelQuery;

  const meta = await couponQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getCouponByCode = async (id: string) => {
  const result = await Coupon.findById(id);
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Coupon code not found');
  }
  return result;
};

const updateCoupon = async (id: string, couponData: Partial<ICoupon>) => {
  const result = await Coupon.findByIdAndUpdate(id, couponData, { new: true });
  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Coupon not found!');
  }
  return result;
};

const deleteCoupon = async (couponId: string) => {
  const coupon = await Coupon.findById(couponId);

  if (!coupon) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Coupon not found.');
  }

  await Coupon.findByIdAndDelete(couponId);
};

const getCouponDiscount = async (payload: { code: string; amount: number }) => {
  const coupon = await Coupon.findOne({ code: payload?.code });
  if (!coupon) {
    throw new AppError(httpStatus.NOT_FOUND, 'Invalid coupon code');
  }

  const now = new Date();
  if (!coupon.isActive) {
    throw new Error('This coupon has expired.');
  }
  if (coupon.endDate < now) {
    throw new Error('This coupon has expired.');
  }
  if (coupon.minBuy > payload?.amount) {
    throw new Error(`You have to purchase minimum ${coupon.minBuy} Tk.`);
  }

  let discountAmount = calculateDiscount(coupon, payload?.amount);
  if (discountAmount > payload?.amount) {
    discountAmount = payload?.amount;
  }
  return {
    discountAmount,
  };
};

export const CouponService = {
  createCoupon,
  getAllCoupon,
  getCouponByCode,
  updateCoupon,
  deleteCoupon,
  getCouponDiscount,
};
