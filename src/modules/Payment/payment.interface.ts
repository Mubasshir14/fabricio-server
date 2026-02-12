/* eslint-disable @typescript-eslint/no-explicit-any */
import { PaymentMethodType, PaymentStatusType } from '../Order/order.interface';

export interface IPayment {
  method: PaymentMethodType;
  status: PaymentStatusType;
  transactionId?: string;
  amount: number;
  gatewayResponse?: Record<string, any>;
}
