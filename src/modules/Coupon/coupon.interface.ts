/* eslint-disable no-unused-vars */
import { Document } from 'mongoose';

export enum ICouponType {
  PERCENTAGE = 'Percentage',
  FLAT = 'Flat',
}

export interface ICoupon extends Document {
  code: string;
  discountType: ICouponType;
  discountValue: number;
  minBuy: number;
  startDate: Date;
  endDate: Date;
  isActive: boolean;
}
