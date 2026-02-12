import { Schema, model } from 'mongoose';
import { ICoupon, ICouponType } from './coupon.interface';

const couponSchema = new Schema<ICoupon>(
  {
    code: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    discountType: {
      type: String,
      enum: ICouponType,
      required: true,
    },
    discountValue: {
      type: Number,
      required: true,
      min: 0,
    },
    minBuy: {
      type: Number,
      required: true,
      min: 0,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  },
);

export const Coupon = model<ICoupon>('Coupon', couponSchema);
