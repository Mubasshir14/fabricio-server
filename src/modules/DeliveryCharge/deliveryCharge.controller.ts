import { StatusCodes } from 'http-status-codes';
import sendResponse from '../../app/utils/sendResponse';
import { RequestHandler } from 'express';
import catchAsync from '../../app/utils/catchAsync';
import { DeliverChargeService } from './deliveryCharge.service';

const getDeliveryCharge: RequestHandler = catchAsync(async (req, res) => {
  const result = await DeliverChargeService.getDeliveryCharge();
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Fetched successfully',
    data: result,
  });
});

const deliveryCharge: RequestHandler = catchAsync(async (req, res) => {
  const result = await DeliverChargeService.updateDeliveryCharge(
    req.params.id,
    req.body,
  );
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Updated successfully',
    data: result,
  });
});

export const DeliverChargeController = {
    getDeliveryCharge,
  deliveryCharge,
};
