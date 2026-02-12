import { StatusCodes } from 'http-status-codes';
import { DeliveryManService } from './deliveryman.service';
import catchAsync from '../../app/utils/catchAsync';
import { RequestHandler } from 'express';
import sendResponse from '../../app/utils/sendResponse';

const createDeliveryMan: RequestHandler = catchAsync(async (req, res) => {
  const result = await DeliveryManService.createDeliveryMan(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Request sent to the authority',
    data: result,
  });
});

const getAllDeliveryMan: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await DeliveryManService.getAllDeliveryMan(req.body);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Requests are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const updateDeliveryManRequest: RequestHandler = catchAsync(
  async (req, res) => {
    const { id } = req.params;
    const { status } = req.body;
    const result = await DeliveryManService.updateDeliveryManRequest(
      id,
      status,
    );

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'Updated Successfully',
      data: result,
    });
  },
);

export const DeliveryManController = {
  createDeliveryMan,
  getAllDeliveryMan,
  updateDeliveryManRequest,
};
