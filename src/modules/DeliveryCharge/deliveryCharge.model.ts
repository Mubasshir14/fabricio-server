import { model, Schema } from 'mongoose';
import { IDeliverCharge } from './deliveryCharge.interface';

const deliverChargeSchema = new Schema<IDeliverCharge>(
  {
    deliverChargeStatus: {
      type: Boolean,
      required: true,
    },
    insidedhaka: {
      type: Number,
      min: 0,
    },
    outsideDhaka: {
      type: Number,
      min: 0,
    },
  },
  {
    timestamps: true,
  },
);

export const DeliverCharge = model<IDeliverCharge>(
  'DeliverCharge',
  deliverChargeSchema,
);
