import { Schema, model } from 'mongoose';
import {
  IOrder,
  IOrderProduct,
  OrderStatus,
  PaymentMethodType,
  PaymentStatusType,
} from './order.interface';

const OrderProductSchema = new Schema<IOrderProduct>(
  {
    product: { type: Schema.Types.ObjectId, ref: 'Product', required: true },
    quantity: { type: Number, required: true },
    color: { type: String },
    size: { type: String },
  },
  { _id: false },
);

const OrderSchema = new Schema<IOrder>(
  {
    user: { type: Schema.Types.ObjectId, ref: 'User', required: true },
    deliveryMan: { type: Schema.Types.ObjectId, ref: 'DeliveryMan',},
    product: { type: [OrderProductSchema], required: true },
    coupon: { type: Schema.Types.ObjectId, ref: 'Coupon', default: null },
    discoutAmount: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    deliveryCharge: { type: Number, default: 0 },
    invoicePDFUrl: { type: String },
    orderStatus: {
      type: String,
      enum: Object.values(OrderStatus),
      default: OrderStatus.PENDING,
    },
    contact: { type: String, required: true },
    email: { type: String, required: true },
    district: { type: String, required: true },
    upzilla: { type: String, required: true },
    shippingAddress: { type: String, required: true },
    note: { type: String },
    paymentMethod: {
      type: String,
      enum: Object.values(PaymentMethodType),
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: Object.values(PaymentStatusType),
      default: PaymentStatusType.UNPAID,
    },
    transactionId: {
      type: String,
    },
    payment: { type: Schema.Types.ObjectId, ref: 'Payment' },
  },
  {
    timestamps: true,
  },
);

export const Order = model<IOrder>('Order', OrderSchema);
