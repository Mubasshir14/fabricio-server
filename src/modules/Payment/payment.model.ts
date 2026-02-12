import { Schema, model } from 'mongoose';
import { IPayment } from './payment.interface';
import { PaymentMethodType, PaymentStatusType } from '../Order/order.interface';

const paymentSchema = new Schema<IPayment>(
  {
    method: {
      type: String,
      enum: PaymentMethodType,
      required: true,
      default: PaymentMethodType.ONLINE,
    },
    status: {
      type: String,
      enum: PaymentStatusType,
      required: true,
      default: PaymentStatusType.PENDING,
    },
    transactionId: {
      type: String,
      default: null,
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    gatewayResponse: {
      type: Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

export const Payment = model<IPayment>('Payment', paymentSchema);
