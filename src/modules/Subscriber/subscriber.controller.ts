import { RequestHandler } from 'express';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import { StatusCodes } from 'http-status-codes';
import { SubscriberService } from './subscriber.service';

const createSubscriber: RequestHandler = catchAsync(async (req, res) => {
  const result = await SubscriberService.createSubscriber(req.body);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Subscribed successfully',
    data: result,
  });
});

const getAllSubscriber: RequestHandler = catchAsync(async (req, res) => {
  const { result, meta } = await SubscriberService.getAllSubscriber(req.query);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Subscriber are retrieved successfully',
    data: result,
    meta: meta,
  });
});

const deleteSubscriber: RequestHandler = catchAsync(async (req, res) => {
  const result = await SubscriberService.deleteSubscriber(req.params.id);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Subscriber deleted successfully',
    data: result,
  });
});

export const SubscriberController = {
  createSubscriber,
  getAllSubscriber,
  deleteSubscriber,
};
