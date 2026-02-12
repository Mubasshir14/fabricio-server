import { model, Schema } from 'mongoose';
import { TSubscriber } from './subscriber.interface';

const SubscriberSchema = new Schema<TSubscriber>(
  { email: { type: String, required: true } },
  { timestamps: true },
);

export const Subscriber = model<TSubscriber>('Subscriber', SubscriberSchema);
