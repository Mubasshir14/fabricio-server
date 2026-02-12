import { z } from 'zod';
import {
  OrderStatus,
  PaymentMethodType,
  PaymentStatusType,
} from './order.interface';
import { Types } from 'mongoose';

const objectId = z.string().refine((val) => Types.ObjectId.isValid(val), {
  message: 'Invalid ObjectId',
});

export const OrderProductSchema = z.object({
  product: objectId,
  quantity: z.number().min(1),
  color: z.string().optional(),
  size: z.string().optional(),
});

export const OrderSchemaZod = z.object({
  body: z.object({
    user: objectId.optional(),
    product: z
      .array(OrderProductSchema)
      .min(1, 'At least one product is required'),
    coupon: objectId.optional().nullable(),
    discoutAmount: z.number().min(0).optional(),
    totalAmount: z.number().min(0).optional(),
    deliveryCharge: z.number().min(0).optional(),
    invoicePDFUrl: z.string().optional(),
    orderStatus: z.enum(Object.values(OrderStatus)).optional(),
    contact: z.string().min(11, 'Contact number is required'),
    email: z
      .string()
      .trim()
      .min(1, { message: 'Email is required' })
      .optional(),
    district: z.string(),
    upzilla: z.string(),
    shippingAddress: z.string(),
    note: z.string().optional(),
    transactionId: z.string().optional(),
    paymentMethod: z.enum(Object.values(PaymentMethodType)),
    paymentStatus: z.enum(Object.values(PaymentStatusType)).optional(),
    createdAt: z.date().optional(),
    updatedAt: z.date().optional(),
  }),
});

export const updateOrderStatusSchema = z.object({
  body: z.object({
    orderStatus: z.enum(Object.values(OrderStatus)),
  }),
});
