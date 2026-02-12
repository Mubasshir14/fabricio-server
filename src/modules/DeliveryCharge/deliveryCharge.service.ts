import { IDeliverCharge } from './deliveryCharge.interface';
import { DeliverCharge } from './deliveryCharge.model';

const getDeliveryCharge = async () => {
  const result = await DeliverCharge.find().limit(1);
  return result;
};

const updateDeliveryCharge = async (id: string, data: IDeliverCharge) => {
  let result = await DeliverCharge.findByIdAndUpdate(id, data, {
    new: true,
    runValidators: true,
  });

  if (!result) {
    result = await DeliverCharge.create(data);
  }

  return result;
};

export const DeliverChargeService = {
  getDeliveryCharge,
  updateDeliveryCharge,
};
