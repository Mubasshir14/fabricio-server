import { model, Model, Schema } from 'mongoose';
import { DeliveryManStatus, IDeliveryMan } from './deliveryman.interface';

const deliveryManSchema = new Schema<IDeliveryMan>({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, trim: true, unique: true },
  phone: { type: String, required: true, trim: true, unique: true },
  nid: { type: String, required: true, trim: true, unique: true },
  district: { type: String, required: true, trim: true },
  upzilla: { type: String, required: true, trim: true },
  status: {
    type: String,
    enum: Object.values(DeliveryManStatus),
    default: DeliveryManStatus.PENDING,
  },
  isVerified: { type: Boolean, default: false },
  isPasswordChange: { type: Boolean, default: false },
});

const DeliveryMan: Model<IDeliveryMan> = model<IDeliveryMan>(
  'DeliveryMan',
  deliveryManSchema,
);

export default DeliveryMan;
