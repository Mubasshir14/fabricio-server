import { z } from 'zod';
import { ICouponType } from './coupon.interface';

export const createCouponZodSchema = z.object({
  body: z.object({
    code: z.string().min(1, { message: 'Coupon code is required' }),
    discountType: z.enum(ICouponType, { message: 'Invalid discount type' }),
    discountValue: z
      .number()
      .min(0, { message: 'Discount value must be at least 0' }),
    minBuy: z
      .number()
      .min(0, { message: 'Minimum buy value must be at least 0' }),
    startDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
      message: 'Invalid start date',
    }),
    endDate: z.string().refine((date) => !isNaN(Date.parse(date)), {
      message: 'Invalid end date',
    }),
    isActive: z.boolean().default(true).optional(),
  }),
});

export const updateCouponZodSchema = z.object({
  body: z.object({
    code: z.string().min(1).optional(),
    discountType: z.enum(ICouponType).optional(),
    discountValue: z.number().min(0).optional(),
    startDate: z
      .string()
      .refine((date) => !isNaN(Date.parse(date)), {
        message: 'Invalid start date',
      })
      .optional(),
    endDate: z
      .string()
      .refine((date) => !isNaN(Date.parse(date)), {
        message: 'Invalid end date',
      })
      .optional(),
    isActive: z.boolean().optional(),
  }),
});
