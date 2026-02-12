import { StatusCodes } from 'http-status-codes';
import { DeliveryManStatus, IDeliveryMan } from './deliveryman.interface';
import DeliveryMan from './deliveryman.model';
import AppError from '../../app/errors/AppError';
import { sendDeliveryManRequestEmail } from '../../app/utils/sendDeliveryManRequestEmail';
import config from '../../app/config';
import User from '../User/user.model';
import { UserRole } from '../User/user.interface';
import { sendUpdateEmailToDeliveryMan } from '../../app/utils/sendUpdateEmailToDeliveryMan';
import QueryBuilder from '../../app/builder/QueryBuilder';

const createDeliveryMan = async (payload: IDeliveryMan) => {
  const existingDelliveryManByEmail = await DeliveryMan.findOne({
    email: payload.email,
  });
  if (existingDelliveryManByEmail) {
    throw new AppError(
      StatusCodes.NOT_ACCEPTABLE,
      'Email is already registered',
    );
  }
  const existingDelliveryManByPhone = await DeliveryMan.findOne({
    phone: payload.phone,
  });
  if (existingDelliveryManByPhone) {
    throw new AppError(
      StatusCodes.NOT_ACCEPTABLE,
      'Phone is already registered',
    );
  }
  const existingDelliveryManByNID = await DeliveryMan.findOne({
    nid: payload.nid,
  });
  if (existingDelliveryManByNID) {
    throw new AppError(StatusCodes.NOT_ACCEPTABLE, 'NID is already registered');
  }

  const result = await DeliveryMan.create(payload);
  await sendDeliveryManRequestEmail({
    name: payload.name,
    email: payload.email,
    phone: payload.phone,
    nid: payload.nid,
    district: payload.district,
    upzilla: payload.upzilla,
  });

  return result;
};

const getAllDeliveryMan = async (query: Record<string, unknown>) => {
  const userQuery = new QueryBuilder(DeliveryMan.find(), query)
    .search(['email', 'name'])
    .filter()
    .sort()
    .paginate()
    .fields();
  const result = await userQuery.modelQuery;
  const meta = await userQuery.countTotal();
  return { result, meta };
};

const updateDeliveryManRequest = async (
  id: string,
  status: DeliveryManStatus,
) => {
  const findDeliveryMan = await DeliveryMan.findById(id);

  if (!findDeliveryMan) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Delivery Man is not found');
  }

  let isVerified = findDeliveryMan.isVerified;

  if (status === DeliveryManStatus.APPROVED) {
    isVerified = true;
  } else if (status === DeliveryManStatus.CANCELLED) {
    isVerified = false;
  }

  const result = await DeliveryMan.findByIdAndUpdate(
    id,
    { status, isVerified },
    { new: true },
  );

  if (status === DeliveryManStatus.APPROVED) {
    let user = await User.findOne({ email: findDeliveryMan.email });

    if (!user) {
      user = new User({
        name: findDeliveryMan.name,
        email: findDeliveryMan.email,
        password: config.delivery_man_password,
        role: UserRole.DELIVERY_MAN,
      });

      await user.save();
    }

    await sendUpdateEmailToDeliveryMan({
      name: findDeliveryMan.name,
      email: findDeliveryMan.email,
      status: DeliveryManStatus.APPROVED,
      password: config.delivery_man_password,
    });
  }

  if (status === DeliveryManStatus.CANCELLED) {
    await sendUpdateEmailToDeliveryMan({
      name: findDeliveryMan.name,
      email: findDeliveryMan.email,
      status: DeliveryManStatus.CANCELLED,
    });
  }

  return result;
};


export const DeliveryManService = {
  createDeliveryMan,
  getAllDeliveryMan,
  updateDeliveryManRequest,
};
