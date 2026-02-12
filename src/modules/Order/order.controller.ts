import { Request, RequestHandler, Response } from 'express';
import { StatusCodes } from 'http-status-codes';
import catchAsync from '../../app/utils/catchAsync';
import { IJwtPayload } from '../Auth/auth.interface';
import sendResponse from '../../app/utils/sendResponse';
import { OrderService } from './order.service';
import httpStatus from 'http-status';

const createOrder = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.createOrder(
    req.body,
    req.user as IJwtPayload,
  );
  sendResponse(res, {
    statusCode: StatusCodes.CREATED,
    success: true,
    message: 'Order created succesfully',
    data: result,
  });
});

const cancelOrderByUser = catchAsync(async (req: Request, res: Response) => {
  await OrderService.cancelOrderByUser(req.user as IJwtPayload);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Order Cancelled',
  });
});

const getMyOrders = catchAsync(async (req: Request, res: Response) => {
  const { result, meta } = await OrderService.getMyOrders(
    req.user as IJwtPayload,
    req.query,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Order retrive succesfully',
    data: result,
    meta: meta,
  });
});

const getAllOrders = catchAsync(async (req: Request, res: Response) => {
  const { result, meta } = await OrderService.getAllOrders(req.query);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'All Order retrive succesfully',
    data: result,
    meta: meta,
  });
});

const getOrderDetails = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.getOrderDetails(req.params.id);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Order details retrive succesfully',
    data: result,
  });
});

const trackOrderPayment = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.trackOrderPayment(req.params.trxId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Order details retrive succesfully',
    data: result,
  });
});

const changeOrderStatus: RequestHandler = catchAsync(async (req, res) => {
  const { id } = req.params;
  const { orderStatus, deliveryMan } = req.body;

  const result = await OrderService.changeOrderStatus(id, {
    status: orderStatus,
    deliveryMan,
  });

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Order status updated successfully',
    data: result,
  });
});

const getDeliveryManOrders: RequestHandler = catchAsync(async (req, res) => {
  const { email } = req.params;
  const { result, meta } = await OrderService.getDeliveryManOrder(
    email,
    req.query,
  );

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'All Order retrive succesfully',
    data: result,
    meta: meta,
  });
});

const trackOrders = catchAsync(async (req: Request, res: Response) => {
  const result = await OrderService.trackOrders(req.params.trxId);

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Order details retrive succesfully',
    data: result,
  });
});

const getAllDashboardOrdersData = catchAsync(
  async (req: Request, res: Response) => {
    const { result, meta, analytics } =
      await OrderService.getAllDashboardOrdersData(req.query);

    sendResponse(res, {
      statusCode: StatusCodes.OK,
      success: true,
      message: 'All dashboard data retrieved successfully',
      data: {
        orders: result,
        analytics,
      },
      meta,
    });
  },
);

export const OrderController = {
  createOrder,
  cancelOrderByUser,
  getMyOrders,
  getAllOrders,
  getOrderDetails,
  getDeliveryManOrders,
  trackOrderPayment,
  trackOrders,
  changeOrderStatus,
  getAllDashboardOrdersData,
};
