/* eslint-disable @typescript-eslint/no-explicit-any */

import QueryBuilder from '../../app/builder/QueryBuilder';
import AppError from '../../app/errors/AppError';
import { Subscriber } from './subscriber.model';
import httpStatus from 'http-status';

const createSubscriber = async (data: any) => {
  const findEmail = await Subscriber.findOne({ email: data.email });
  if (findEmail) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Already Subscribed');
  }

  const newSubscriber = new Subscriber({
    email: data.email,
  });

  const result = await newSubscriber.save();
  return result;
};

const getAllSubscriber = async (query: Record<string, unknown>) => {
  const subscriberQuery = new QueryBuilder(Subscriber.find(), query)
    .search(['email'])
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await subscriberQuery.modelQuery;
  const meta = await subscriberQuery.countTotal();
  return {
    result,
    meta,
  };
};

const getSingleSuubscriber = async (id: string) => {
  const res = await Subscriber.findById(id);
  return res;
};

const deleteSubscriber = async (id: string) => {
  const finsSubscriber = Subscriber.findById(id);
  if (!finsSubscriber) {
    throw new AppError(httpStatus.BAD_REQUEST, 'Subscriber is not found');
  }

  await Subscriber.findByIdAndDelete(id);
};

export const SubscriberService = {
  createSubscriber,
  getAllSubscriber,
  deleteSubscriber,
  getSingleSuubscriber 
};
