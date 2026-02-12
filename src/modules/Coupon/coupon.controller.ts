import { RequestHandler } from 'express';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import { StatusCodes } from 'http-status-codes';
import { CouponService } from './coupon.service';

const createCoupon: RequestHandler = catchAsync(async (req, res) => {
  const result = await CouponService.createCoupon(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: 'Coupon created successfully',
    data: result,
  });
});

const getAllCoupon: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await CouponService.getAllCoupon(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Coupon fetched successfully',
    data: result,
    meta: meta,
  });
});

const getCouponByCode: RequestHandler = catchAsync(async (req, res) => {
  const { couponCode } = req.params;

  const result = await CouponService.getCouponByCode(couponCode);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Coupon fetched successfully',
    data: result,
  });
});

const updateCoupon: RequestHandler = catchAsync(async (req, res) => {
  const result = await CouponService.updateCoupon(
    req.params.couponId,
    req.body,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Coupon updated successfully',
    data: result,
  });
});

const deleteCoupon: RequestHandler = catchAsync(async (req, res) => {
  const { couponId } = req.params;
  await CouponService.deleteCoupon(couponId);
  res.status(StatusCodes.OK).json({
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Coupon deleted successfully',
  });
});

const getCouponDiscount: RequestHandler = catchAsync(async (req, res) => {
  const result = await CouponService.getCouponDiscount(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Discount by coupon applied.',
    data: result,
  });
});

export const couponController = {
  createCoupon,
  getAllCoupon,
  getCouponByCode,
  updateCoupon,
  deleteCoupon,
  getCouponDiscount,
};
