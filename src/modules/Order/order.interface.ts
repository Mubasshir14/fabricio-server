/* eslint-disable no-unused-vars */
import { Types, Document } from 'mongoose';

export interface IOrderProduct {
  product: Types.ObjectId;
  quantity: number;
  color: string;
  size: string;
}

export enum OrderStatus {
  PENDING = 'Pending',
  PROCESSING = 'Processing',
  SHIPPED = 'Shipped',
  DELIVERED = 'Delivered',
  CANCELLED = 'Cancelled',
}

export enum PaymentMethodType {
  COD = 'COD',
  ONLINE = 'Online',
}

export enum PaymentStatusType {
  PENDING = 'Pending',
  PAID = 'Paid',
  FAILED = 'Failed',
  UNPAID = 'Unpaid',
}

export interface IOrder extends Document {
  user: Types.ObjectId;
  deliveryMan?: Types.ObjectId;
  product: IOrderProduct[];
  coupon: Types.ObjectId | null;
  discoutAmount?: number;
  totalAmount: number;
  deliveryCharge?: number;
  orderStatus: OrderStatus;
  contact: string;
  email: string;
  district: string;
  upzilla: string;
  shippingAddress: string;
  note?: string;
  paymentMethod: PaymentMethodType;
  paymentStatus?: PaymentStatusType;
  invoicePDFUrl?: string;
  createdAt?: Date;
  updatedAt?: Date;
  payment?: Types.ObjectId;
  transactionId?: string;
}
