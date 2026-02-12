import nodemailer from 'nodemailer';
import config from '../config';
import { DeliveryManStatus } from '../../modules/DeliveryMan/deliveryman.interface';


interface UpdateEmailPayload {
  name: string;
  email: string;
  status: DeliveryManStatus;
  password?: string; 
}

export const sendUpdateEmailToDeliveryMan = async (payload: UpdateEmailPayload) => {
  const { name, email, status, password } = payload;

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: config.from_email,
      pass: config.from_pass,
    },
  });

  let subject = '';
  let html = '';

  if (status === DeliveryManStatus.APPROVED) {
    subject = 'Congratulations! Your Delivery Man Request Has Been Approved';

    html = `
      <div style="width:100%;background:#f3f4f6;padding:20px 0;font-family:Arial,sans-serif;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          
          <div style="background:#3b82f6;padding:20px;text-align:center;color:#ffffff;">
            <h2 style="margin:0;font-size:22px;">Welcome to Fabricio</h2>
            <p style="margin:4px 0 0;font-size:14px;opacity:0.9;">
              Your delivery man application has been approved.
            </p>
          </div>

          <div style="padding:24px;color:#111827;">
            <p style="font-size:15px;">Hi <strong>${name}</strong>,</p>
            <p style="font-size:14px;line-height:1.6;">
              Congratulations! 🎉 Your request to join as a delivery man has been 
              <strong>approved</strong>. You can now log in using the credentials below:
            </p>

            <div style="margin:18px 0;padding:12px 16px;border-radius:6px;background:#eff6ff;">
              <p style="margin:0;font-size:14px;">
                <strong>Login Email:</strong> ${email}<br/>
                <strong>Password:</strong> ${password}
              </p>
            </div>

            <p style="font-size:14px;line-height:1.6;">
              For security reasons, please change your password after logging in for the first time.
            </p>

            <p style="margin-top:22px;font-size:14px;">
              Best regards,<br/>
              <strong>Fabricio Team</strong>
            </p>
          </div>

          <div style="background:#eff6ff;text-align:center;padding:12px 15px;font-size:11px;color:#6b7280;">
            © ${new Date().getFullYear()} Fabricio. All rights reserved.
          </div>
        </div>
      </div>
    `;
  } else if (status === DeliveryManStatus.CANCELLED) {
    subject = 'Update on Your Delivery Man Application';

    html = `
      <div style="width:100%;background:#f3f4f6;padding:20px 0;font-family:Arial,sans-serif;">
        <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.1);">
          
          <div style="background:#3b82f6;padding:20px;text-align:center;color:#ffffff;">
            <h2 style="margin:0;font-size:22px;">Application Status</h2>
          </div>

          <div style="padding:24px;color:#111827;">
            <p style="font-size:15px;">Hi <strong>${name}</strong>,</p>
            <p style="font-size:14px;line-height:1.6;">
              Thank you for your interest in joining <strong>Fabricio</strong> as a delivery man.
              Unfortunately, your application has <strong>not been approved</strong> at this time.
            </p>

            <p style="font-size:14px;line-height:1.6;">
              You may try again later with updated information. We appreciate your time and interest.
            </p>

            <p style="margin-top:22px;font-size:14px;">
              Best regards,<br/>
              <strong>Fabricio Team</strong>
            </p>
          </div>

          <div style="background:#eff6ff;text-align:center;padding:12px 15px;font-size:11px;color:#6b7280;">
            © ${new Date().getFullYear()} Fabricio. All rights reserved.
          </div>
        </div>
      </div>
    `;
  }

  await transporter.sendMail({
    from: `"Fabricio" <${config.from_email}>`,
    to: email,
    subject,
    html,
  });
};
