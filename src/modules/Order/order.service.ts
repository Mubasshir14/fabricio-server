/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-catch */
/* eslint-disable @typescript-eslint/ban-ts-comment */
import mongoose from 'mongoose';
import {
  IOrder,
  OrderStatus,
  PaymentMethodType,
  PaymentStatusType,
} from './order.interface';
import { Order } from './order.model';
import { sslService } from '../sslcommerz/sslcommerz.service';
import { IJwtPayload } from '../Auth/auth.interface';
import Product from '../Product/product.model';
import { generateTransactionId } from '../Payment/payment.utils';
import { Payment } from '../Payment/payment.model';
import AppError from '../../app/errors/AppError';
import { Coupon } from '../Coupon/coupon.model';
import { calculateDiscount } from '../Coupon/coupon.utils';
import { DeliverCharge } from '../DeliveryCharge/deliveryCharge.model';
import { generateOrderInvoicePDF } from '../../app/utils/generateOrderInvoicePDF';
import { EmailHelper } from '../../app/utils/emailHelper';
import { uploadPDFBufferToCloudinary } from '../../app/utils/uploadPDFBufferToCloudinary';
import config from '../../app/config';
import QueryBuilder from '../../app/builder/QueryBuilder';
import httpStatus from 'http-status';
import { sendOrderUpdateEmail } from '../../app/utils/sendEmails';
import DeliveryMan from '../DeliveryMan/deliveryman.model';
import { sendAssignOrderToDeliveryManEmail } from '../../app/utils/sendAssignOrderToDeliveryManEmail';
import { StatusCodes } from 'http-status-codes';

const createOrder = async (
  orderData: Partial<IOrder>,
  authUser: IJwtPayload,
) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    let totalAmount = 0;
    const validatedProducts = [];

    if (!orderData.product || orderData.product.length === 0) {
      throw new Error('No products found in order.');
    }

    for (const item of orderData.product) {
      const product = await Product.findById(item.product).session(session);
      if (!product) throw new Error(`Product not found`);

      const sizeStock = product.stock.find((s) => s.size === item.size);
      if (!sizeStock)
        throw new Error(`Size ${item.size} not available for ${product.name}.`);

      const colorStock = sizeStock.colors.find((c) => c.color === item.color);
      if (!colorStock)
        throw new Error(
          `Color not available for ${product.name} of  ${item.size} size.`,
        );

      if (colorStock.quantity < item.quantity) {
        throw new Error(
          `Not enough stock for ${product.name} (${item.size}, ${item.color}). Available: ${colorStock.quantity}`,
        );
      }

      colorStock.quantity -= item.quantity;

      const unitPrice = product.offerPrice;
      const lineTotal = unitPrice * item.quantity;
      totalAmount += lineTotal;

      validatedProducts.push({
        product: product._id,
        quantity: item.quantity,
        unitPrice,
        color: item.color,
        size: item.size,
      });

      await product.save({ session });
    }

    let discountAmount = 0;

    if (orderData.coupon) {
      const coupon = await Coupon.findById(orderData.coupon).session(session);
      if (!coupon) {
        throw new Error('Invalid coupon code.');
      }

      const now = new Date();
      if (!coupon.isActive) {
        throw new Error('This coupon has expired.');
      }
      if (coupon.endDate < now) {
        throw new Error('This coupon has expired.');
      }
      if (coupon.minBuy > totalAmount) {
        throw new Error(`You have to purchase minimum ${coupon.minBuy} Tk.`);
      }

      discountAmount = calculateDiscount(coupon, totalAmount);
      if (discountAmount > totalAmount) {
        discountAmount = totalAmount;
      }
      totalAmount -= discountAmount;
    }

    let deliveryCharge = 0;
    const deliveryConfig = await DeliverCharge.findOne().lean();

    if (deliveryConfig && deliveryConfig?.deliverChargeStatus) {
      if (orderData?.district?.toLowerCase() === 'dhaka') {
        deliveryCharge += deliveryConfig.insidedhaka;
      } else {
        deliveryCharge += deliveryConfig.outsideDhaka;
      }
    }

    totalAmount += deliveryCharge;

    const transactionId = generateTransactionId();

    const payment = new Payment({
      method: orderData.paymentMethod,
      transactionId,
      amount: totalAmount,
      status:
        orderData.paymentMethod === PaymentMethodType.ONLINE
          ? PaymentStatusType.PENDING
          : PaymentStatusType.UNPAID,
    });

    await payment.save({ session });

    const order = new Order({
      ...orderData,
      user: authUser.userId,
      email: authUser.email,
      product: validatedProducts,
      totalAmount,
      discoutAmount: discountAmount,
      deliveryCharge: deliveryCharge,
      transactionId,
      payment: payment?._id,
      paymentStatus:
        orderData.paymentMethod === PaymentMethodType.ONLINE
          ? PaymentStatusType.PENDING
          : PaymentStatusType.UNPAID,
    });

    const createdOrder = await order.save({ session });
    await createdOrder.populate('user product');

    let result;

    if (createdOrder.paymentMethod === PaymentMethodType.ONLINE) {
      const paymentInit = await sslService.initPayment({
        total_amount: totalAmount,
        tran_id: transactionId,
      });

      result = { paymentUrl: paymentInit };
    } else {
      result = createdOrder;
    }

    await session.commitTransaction();
    if (createdOrder.paymentMethod !== PaymentMethodType.ONLINE) {
      try {
        const pdfBuffer = await generateOrderInvoicePDF(order, transactionId);

        const cloudPDFUrl = await uploadPDFBufferToCloudinary(
          pdfBuffer,
          `Invoice_${order._id}`,
        );
        await Order.findByIdAndUpdate(order._id, {
          invoicePDFUrl: cloudPDFUrl,
        });

        const emailContent = await EmailHelper.createEmailContent(
          //@ts-ignore
          { userName: order.user.name || '' },
          'orderInvoice',
        );

        const attachment = {
          filename: `Invoice_${order._id}.pdf`,
          content: pdfBuffer,
          encoding: 'base64',
        };

        await EmailHelper.sendEmail(
          //@ts-ignore
          order.user.email,
          emailContent,
          'Order confirmed',
          attachment,
        );

        await EmailHelper.sendEmail(
          //@ts-ignore
          config.admin_email,
          emailContent,
          'Order confirmed',
          attachment,
        );
      } catch (emailError) {
        throw emailError;
      }
    }
    return result;
  } catch (error) {
    if (session.inTransaction()) await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const cancelOrderByUser = async (user: IJwtPayload) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const orders = await Order.find(
      {
        user: user?.userId,
        paymentMethod: PaymentMethodType.ONLINE,
        orderStatus: OrderStatus.PENDING,
      },
      {},
      { sort: { createdAt: -1 } },
    )
      .limit(1)
      .session(session);

    const order = orders[0];
    if (!order) {
      throw new Error('No pending online order found for this user.');
    }

    for (const item of order.product) {
      const product = await Product.findById(item.product).session(session);
      if (!product) {
        throw new Error(`Product not found (ID: ${item.product})`);
      }

      const sizeStock = product.stock.find((s) => s.size === item.size);
      if (!sizeStock) {
        throw new Error(`Size ${item.size} not available for ${product.name}.`);
      }

      const colorStock = sizeStock.colors.find((c) => c.color === item.color);
      if (!colorStock) {
        throw new Error(
          `Color ${item.color} not available for ${product.name} of size ${item.size}.`,
        );
      }

      colorStock.quantity += item.quantity;

      await product.save({ session });
    }

    if (order.payment) {
      await Payment.findByIdAndUpdate(
        order.payment,
        { status: PaymentStatusType.FAILED },
        { session },
      );
    }

    await Order.findByIdAndUpdate(
      order._id,
      {
        paymentStatus: PaymentStatusType.FAILED,
        orderStatus: OrderStatus.CANCELLED,
      },
      { session },
    );

    await session.commitTransaction();
    session.endSession();
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    throw error;
  }
};

const getMyOrders = async (
  authUser: IJwtPayload,
  query: Record<string, unknown>,
) => {
  try {
    const orderQuery = new QueryBuilder(
      Order.find({ user: authUser?.userId }),
      query,
    )
      .search([])
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await orderQuery.modelQuery
      .populate([
        {
          path: 'user',
          select: 'name email role isActive',
        },
        {
          path: 'payment',
        },
        {
          path: 'product.product',
          model: 'Product',
        },
        {
          path: 'deliveryMan',
        },
      ])
      .exec();

    const meta = await orderQuery.countTotal();
    return {
      result,
      meta,
    };
  } catch (error) {
    throw error;
  }
};

const getAllOrders = async (query: Record<string, unknown>) => {
  try {
    const orderQuery = new QueryBuilder(Order.find(), query)
      .search(['email', 'contact'])
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await orderQuery.modelQuery
      .populate([
        {
          path: 'user',
          select: 'name email role isActive _id',
        },
        {
          path: 'payment',
        },
        {
          path: 'product.product',
          model: 'Product',
        },
        {
          path: 'deliveryMan',
        },
      ])
      .exec();

    const meta = await orderQuery.countTotal();
    return {
      result,
      meta,
    };
  } catch (error) {
    throw error;
  }
};

const getOrderDetails = async (id: string) => {
  const result = await Order.findById(id)
    .populate([
      {
        path: 'user',
        select: 'name email role isActive _id',
      },
      {
        path: 'payment',
      },
      {
        path: 'product.product',
        model: 'Product',
      },
      {
        path: 'deliveryMan',
      },
    ])
    .exec();

  if (!result) {
    throw new AppError(httpStatus.NOT_FOUND, 'Order not found!');
  }
  return result;
};

const trackOrderPayment = async (trxId: string) => {
  const result = await Payment.findOne({ transactionId: trxId });
  if (!result) {
    throw new AppError(
      httpStatus.NOT_FOUND,
      'No payment found with this transaction ID.',
    );
  }
  return result;
};

const changeOrderStatus = async (
  id: string,
  payload: { status: OrderStatus; deliveryMan?: string },
) => {
  try {
    const { status, deliveryMan } = payload;

    const updateData: any = {
      orderStatus: status,
    };

    if (status === OrderStatus.SHIPPED) {
      if (!deliveryMan) {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Delivery man is required when order status is Shipped',
        );
      }

      const dm = await DeliveryMan.findById(deliveryMan);
      if (!dm) {
        throw new AppError(
          httpStatus.NOT_FOUND,
          'Delivery man not found for this id',
        );
      }
      if (!dm.isVerified || dm.status !== 'Approved') {
        throw new AppError(
          httpStatus.BAD_REQUEST,
          'Selected delivery man is not approved/verified',
        );
      }

      updateData.deliveryMan = deliveryMan;
    }

    const order = await Order.findByIdAndUpdate(id, updateData, {
      new: true,
    }).populate(['user', 'deliveryMan']);

    if (!order) {
      throw new AppError(httpStatus.NOT_FOUND, 'Order not found!');
    }

    let updatedOrder: IOrder | null = null;

    if (
      status === OrderStatus.DELIVERED &&
      order.paymentMethod === PaymentMethodType.COD
    ) {
      await Payment.findByIdAndUpdate(order.payment, {
        status: PaymentStatusType.PAID,
      });

      updatedOrder = (await Order.findByIdAndUpdate(
        order._id,
        {
          paymentStatus: PaymentStatusType.PAID,
        },
        { new: true },
      )) as IOrder;

      const pdfBuffer = await generateOrderInvoicePDF(
        updatedOrder,
        updatedOrder.transactionId,
      );
      const cloudPDFUrl = await uploadPDFBufferToCloudinary(
        pdfBuffer,
        `Invoice_${order._id}`,
      );

      updatedOrder = await Order.findByIdAndUpdate(
        order._id,
        {
          invoicePDFUrl: cloudPDFUrl,
        },
        { new: true },
      );
    }

    if (status === OrderStatus.SHIPPED && order.deliveryMan) {
      const dm: any = order.deliveryMan;
      const user: any = order.user;

      await sendAssignOrderToDeliveryManEmail({
        orderId: order._id as any,
        deliveryManName: dm.name,
        deliveryManEmail: dm.email,
        customerName: user?.name || 'Customer',
        customerPhone: order.contact,
        customerAddress: order.shippingAddress,
        district: order.district,
        upzilla: order.upzilla,
      });
    }

    try {
      await sendOrderUpdateEmail({
        id: order._id as string,
        name: (order.user as any)?.name || 'Customer',
        email: order.email,
        phone: order.contact,
        transactionId: order.transactionId,
        amount: order.totalAmount,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus as string,
        paymentMethod: order.paymentMethod,
      });
    } catch (emailErr) {
      throw emailErr;
    }

    return updatedOrder || order;
  } catch (error) {
    throw error;
  }
};

const trackOrders = async (trxId: string) => {
  const result = await Order.find({ transactionId: trxId })
    .populate([
      {
        path: 'user',
        select: 'name email role isActive',
      },
      {
        path: 'payment',
      },
      {
        path: 'product.product',
        model: 'Product',
      },
      {
        path: 'deliveryMan',
      },
    ])
    .exec();

  return result;
};

const getDeliveryManOrder = async (
  email: string,
  query: Record<string, unknown>,
) => {
  const deliveryMan = await DeliveryMan.findOne({ email: email });

  if (!deliveryMan) {
    throw new AppError(StatusCodes.NOT_FOUND, 'Delivery man not found');
  }

  const orderQuery = new QueryBuilder(
    Order.find({ deliveryMan: deliveryMan._id }),
    query,
  )
    .search(['email', 'contact'])
    .filter()
    .sort()
    .paginate()
    .fields();

  const result = await orderQuery.modelQuery
    .populate([
      { path: 'user', select: 'name email role isActive _id' },
      { path: 'payment' },
      { path: 'product.product', model: 'Product' },
      { path: 'deliveryMan' },
    ])
    .exec();

  const meta = await orderQuery.countTotal();

  return { result, meta };
};

const getAllDashboardOrdersData = async (query: Record<string, unknown>) => {
  try {
    const orderQuery = new QueryBuilder(Order.find(), query)
      .search(['user.name', 'paymentStatus', 'orderStatus'])
      .filter()
      .sort()
      .paginate()
      .fields();

    const result = await orderQuery.modelQuery
      .populate([
        {
          path: 'user',
          select: 'name email role isActive _id',
        },
        {
          path: 'payment',
        },
        {
          path: 'product.product',
          model: 'Product',
        },
      ])
      .exec();

    const meta = await orderQuery.countTotal();

    const stats = await Order.aggregate([
      {
        $lookup: {
          from: 'payments',
          localField: 'payment',
          foreignField: '_id',
          as: 'paymentData',
        },
      },
      { $unwind: { path: '$paymentData', preserveNullAndEmptyArrays: true } },

      {
        $project: {
          paymentStatus: '$paymentData.status',
          orderStatus: 1,
          totalAmount: '$paymentData.amount',
          createdAt: 1,
          product: 1,
        },
      },

      {
        $facet: {
          paymentSummary: [
            {
              $group: {
                _id: '$paymentStatus',
                count: { $sum: 1 },
                totalAmount: { $sum: '$totalAmount' },
              },
            },
          ],

          orderStatusSummary: [
            {
              $group: {
                _id: '$orderStatus',
                count: { $sum: 1 },
              },
            },
          ],

          monthWiseSales: [
            {
              $match: { paymentStatus: 'Paid' },
            },
            {
              $group: {
                _id: {
                  year: { $year: '$createdAt' },
                  month: { $month: '$createdAt' },
                },
                totalAmount: { $sum: '$totalAmount' },
                count: { $sum: 1 },
              },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
          ],

          yearWiseSales: [
            {
              $match: { paymentStatus: 'Paid' },
            },
            {
              $group: {
                _id: { year: { $year: '$createdAt' } },
                totalAmount: { $sum: '$totalAmount' },
                count: { $sum: 1 },
              },
            },
            { $sort: { '_id.year': 1 } },
          ],

          // Product-wise sold summary
          productWiseSales: [
            { $unwind: '$product' },
            {
              $group: {
                _id: '$product.product',
                totalSold: { $sum: '$product.quantity' },
                totalAmount: { $sum: '$totalAmount' },
              },
            },
            {
              $lookup: {
                from: 'products',
                localField: '_id',
                foreignField: '_id',
                as: 'productInfo',
              },
            },
            {
              $project: {
                _id: 1,
                totalSold: 1,
                totalAmount: 1,
                productName: { $arrayElemAt: ['$productInfo.name', 0] },
              },
            },
            { $sort: { totalSold: -1 } },
          ],
        },
      },
    ]);

    const {
      paymentSummary = [],
      orderStatusSummary = [],
      monthWiseSales = [],
      yearWiseSales = [],
      productWiseSales = [],
    } = stats[0] || {};

    // 4️⃣ Total revenue from Paid orders
    const totalPaidStats = paymentSummary.find((p: any) => p._id === 'Paid');
    const totalRevenue = totalPaidStats?.totalAmount || 0;
    const totalPaidOrders = totalPaidStats?.count || 0;

    // 5️⃣ Final structured return
    return {
      result,
      meta,
      analytics: {
        totalRevenue,
        totalPaidOrders,
        paymentSummary,
        orderStatusSummary,
        monthWiseSales,
        yearWiseSales,
        productWiseSales,
      },
    };
  } catch (error) {
    console.error('Dashboard data fetch error:', error);
    throw error;
  }
};
export const OrderService = {
  createOrder,
  getMyOrders,
  cancelOrderByUser,
  getAllOrders,
  getOrderDetails,
  getDeliveryManOrder,
  trackOrderPayment,
  trackOrders,
  changeOrderStatus,
  getAllDashboardOrdersData,
};
