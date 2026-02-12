/* eslint-disable no-useless-catch */
/* eslint-disable @typescript-eslint/ban-ts-comment */
/* eslint-disable no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-vars */
import express, { Request, Response } from 'express';
import SSLCommerzPayment from 'sslcommerz-lts';
import { StatusCodes } from 'http-status-codes';
import mongoose from 'mongoose';
import config from '../../app/config';
import AppError from '../../app/errors/AppError';
import { EmailHelper } from '../../app/utils/emailHelper';
import { generateOrderInvoicePDF } from '../../app/utils/generateOrderInvoicePDF';
import { Payment } from '../Payment/payment.model';
import { Order } from '../Order/order.model';
import Product from '../Product/product.model';
import { uploadPDFBufferToCloudinary } from '../../app/utils/uploadPDFBufferToCloudinary';

const app = express();

const store_id = config.sslCommerz.store_id as string;
const store_passwd = config.sslCommerz.store_password as string;
const is_live = false;

const initPayment = async (paymentData: {
  total_amount: number;
  tran_id: string;
}) => {
  const { total_amount, tran_id } = paymentData;

  const data = {
    total_amount,
    currency: 'BDT',
    tran_id,
    success_url: `${config.sslCommerz.validation_api}?tran_id=${tran_id}`,
    fail_url: config.sslCommerz.failed_url as string,
    cancel_url: config.sslCommerz.cancel_url as string,
    ipn_url: 'https://fabricio-server.vercel.app/api/ipn',
    // ipn_url: 'http://localhost:8000/api/ipn',
    shipping_method: 'Courier',
    product_name: 'N/A.',
    product_category: 'N/A',
    product_profile: 'general',
    cus_name: 'N/A',
    cus_email: 'N/A',
    cus_add1: 'Dhaka',
    cus_add2: 'Dhaka',
    cus_city: 'Dhaka',
    cus_state: 'Dhaka',
    cus_postcode: '1000',
    cus_country: 'Bangladesh',
    cus_phone: '01711111111',
    cus_fax: '01711111111',
    ship_name: 'N/A',
    ship_add1: 'Dhaka',
    ship_add2: 'Dhaka',
    ship_city: 'Dhaka',
    ship_state: 'Dhaka',
    ship_postcode: 1000,
    ship_country: 'Bangladesh',
  };

  const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);

  try {
    const paymentResponse = await sslcz.init(data);
    return paymentResponse.GatewayPageURL;
  } catch (error) {
    throw new Error('Payment initiation failed');
  }
};

const validatePaymentService = async (tran_id: string): Promise<boolean> => {
  const sslcz = new SSLCommerzPayment(store_id, store_passwd, is_live);
  const session = await mongoose.startSession();

  try {
    session.startTransaction();
    const existingPayment = await Payment.findOne({
      transactionId: tran_id,
      status: 'Paid',
    }).session(session);

    if (existingPayment) {
      await session.commitTransaction();
      return true;
    }

    //@ts-ignore
    const validationResponse = await sslcz.transactionQueryByTransactionId({
      tran_id,
    });

    if (
      !validationResponse.element ||
      validationResponse.element.length === 0
    ) {
      throw new Error('No validation response received');
    }

    let data;
    const transactionStatus = validationResponse.element[0].status;

    if (transactionStatus === 'VALID' || transactionStatus === 'VALIDATED') {
      data = {
        status: 'Paid',
        gatewayResponse: validationResponse.element[0],
      };
    } else if (transactionStatus === 'INVALID_TRANSACTION') {
      data = {
        status: 'Failed',
        gatewayResponse: validationResponse.element[0],
      };
    } else {
      data = {
        status: 'Failed',
        gatewayResponse: validationResponse.element[0],
      };
    }

    const updatedPayment = await Payment.findOneAndUpdate(
      { transactionId: validationResponse.element[0].tran_id },
      data,
      { new: true, session },
    );

    if (!updatedPayment) {
      throw new Error('Payment not found for transaction: ' + tran_id);
    }

    const updatedOrder = await Order.findOneAndUpdate(
      { payment: updatedPayment?._id },
      {
        paymentStatus: data.status,
      },
      { new: true, session },
    ).populate('user product');

    if (!updatedOrder) {
      throw new Error('Order not found');
    }

    if (data.status === 'Failed') {
      throw new Error('Payment validation failed');
    }

    await session.commitTransaction();
    try {
      const pdfBuffer = await generateOrderInvoicePDF(updatedOrder, tran_id);
      const cloudPDFUrl = await uploadPDFBufferToCloudinary(
        pdfBuffer,
        `Invoice_${updatedOrder._id}`,
      );

      await Order.findOneAndUpdate(
        { payment: updatedPayment?._id },
        {
          invoicePDFUrl: cloudPDFUrl,
        },
      );

      const emailContent = await EmailHelper.createEmailContent(
        //@ts-ignore
        { userName: updatedOrder.user.name || '' },
        'orderInvoice',
      );

      const attachment = {
        filename: `Invoice_${updatedOrder._id}.pdf`,
        content: pdfBuffer,
        encoding: 'base64',
      };

      await EmailHelper.sendEmail(
        //@ts-ignore
        updatedOrder.user.email,
        emailContent,
        'Order confirmed-Payment Success!',
        attachment,
      );
      await EmailHelper.sendEmail(
        //@ts-ignore
        config.admin_email,
        emailContent,
        'Order confirmed-Payment Success!',
        attachment,
      );
    } catch (emailError) {
      throw emailError;
    }

    return true;
  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    return false;
  } finally {
    session.endSession();
  }
};

export const sslService = {
  initPayment,
  validatePaymentService,
};
