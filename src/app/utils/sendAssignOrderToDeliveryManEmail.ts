/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-useless-catch */
import nodemailer from 'nodemailer';
import config from '../config';

interface AssignEmailPayload {
  orderId: string;
  deliveryManName: string;
  deliveryManEmail: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  district: string;
  upzilla: string;
}

export const sendAssignOrderToDeliveryManEmail = async (
  payload: AssignEmailPayload,
) => {
  try {
    const {
      orderId,
      deliveryManName,
      deliveryManEmail,
      customerName,
      customerPhone,
      customerAddress,
      district,
      upzilla,
    } = payload;

    const transporter = nodemailer.createTransport({
      host: 'smtp.gmail.com',
      port: 587,
      secure: false,
      auth: {
        user: config.from_email,
        pass: config.from_pass,
      },
    });

    const html = `
      <div style="font-family:system-ui, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#f3f4f6; padding:24px;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;box-shadow:0 10px 25px rgba(15,23,42,0.12);">
          <div style="background:#3b82f6;padding:20px 24px;color:#ffffff;text-align:center;">
            <h2 style="margin:0;font-size:22px;font-weight:700;">New Delivery Assigned</h2>
            <p style="margin:4px 0 0;font-size:14px;opacity:0.9;">Order ID: ${orderId}</p>
          </div>

          <div style="padding:20px 24px;color:#111827;">
            <p style="font-size:15px;margin:0 0 12px;">
              Hi <strong>${deliveryManName}</strong>,
            </p>
            <p style="font-size:14px;line-height:1.6;margin:0 0 16px;">
              A new order has been assigned to you for delivery. Please review the customer details below and complete the delivery as soon as possible.
            </p>

            <div style="margin-bottom:16px;">
              <h3 style="font-size:15px;font-weight:600;margin:0 0 6px;">Customer Details</h3>
              <p style="font-size:14px;margin:0;">
                <strong>Name:</strong> ${customerName} <br/>
                <strong>Phone:</strong> ${customerPhone} <br/>
                <strong>Address:</strong> ${customerAddress} <br/>
                <strong>District:</strong> ${district} <br/>
                <strong>Upazila:</strong> ${upzilla}
              </p>
            </div>

            <div style="margin-top:20px;padding:12px 14px;border-radius:8px;background:#eff6ff;font-size:13px;">
              Please contact the customer before attempting the delivery and update the delivery status in the system after completion.
            </div>

            <p style="margin-top:24px;font-size:13px;color:#6b7280;">
              Thank you for being a part of <strong>Fabricio</strong>.
            </p>
          </div>

          <div style="background:#f9fafb;padding:10px 16px;text-align:center;font-size:11px;color:#9ca3af;">
            © ${new Date().getFullYear()} Fabricio. All rights reserved.
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Fabricio" <${config.from_email}>`,
      to: deliveryManEmail,
      subject: `New Delivery Assigned - Order ${orderId}`,
      html,
    });
  } catch (error) {
    throw error;
  }
};
