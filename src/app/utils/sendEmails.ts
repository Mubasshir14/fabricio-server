/* eslint-disable no-useless-catch */
/* eslint-disable @typescript-eslint/no-explicit-any */
import nodemailer from 'nodemailer';
import config from '../config';

interface OrderEmailPayload {
  id: string;
  name: string;
  email: string;
  phone?: string;
  transactionId: any;
  amount: number;
  orderStatus: string;
  paymentStatus: string;
  paymentMethod: string;
}

export const sendOrderUpdateEmail = async (payload: OrderEmailPayload) => {
  try {
    const {
      id,
      name,
      email,
      phone,
      transactionId,
      amount,
      orderStatus,
      paymentMethod,
      paymentStatus,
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

    const html = `<div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif; line-height: 1.6; color: #374151; background-color: #FDFCF5; padding: 40px 10px;">
  <div style="max-width: 600px; margin: auto; background-color: #ffffff; border-radius: 16px; box-shadow: 0 12px 30px rgba(0, 0, 0, 0.08); border: 2px solid #FFC447;">
    
    <div style="padding: 30px 40px;">
        
      <!-- Company Logo/Header -->
      <div style="text-align: center; padding-bottom: 25px; margin-bottom: 20px; border-bottom: 1px dashed #FFC447;">
        <h1 style="color: #8C4B0F; font-size: 34px; font-weight: 800; margin: 0; letter-spacing: 2px; text-transform: uppercase;">Fabricio</h1>
        <p style="font-size: 14px; color: #6B7280; margin-top: 5px;">Modern Essentials, Timeless Style</p>
      </div>
      
      <!-- Greeting -->
      <h2 style="color: #1F2937; font-size: 24px; margin-top: 30px; margin-bottom: 15px; font-weight: 700;">Hello ${name},</h2>
      <p style="font-size: 16px; color: #4B5563;">Your order status has been successfully updated. Please find the details below:</p>
      
      <!-- Highlighted Status Block - Placeholder for dynamic styles -->
      <div style="
        background-color: #FFFBEB; 
        border: 2px solid #FCD34D; 
        border-radius: 10px; 
        padding: 20px 25px; 
        margin-top: 35px; 
        text-align: center;
        box-shadow: inset 0 1px 3px rgba(0,0,0,0.05);
      ">
        <p style="font-size: 18px; color: #B45309; font-weight: 700; margin: 0;">
          &#128099; Current Status: 
          <span style="color: #9D5A0F; font-size: 22px; text-transform: uppercase; margin-left: 10px; font-weight: 800;">
            ${orderStatus}
          </span>
        </p>
      </div>
      
      <!-- Order Information Table -->
      <h3 style="font-size: 18px; color: #8C4B0F; margin-top: 40px; margin-bottom: 15px; font-weight: 600; padding-bottom: 5px;">Invoice Summary</h3>
      <table style="border-collapse: collapse; width: 100%; font-size: 15px; border-radius: 10px; overflow: hidden; border: 1px solid #E5E7EB;">
        
        <tr style="background-color:#F9FAFB;">
          <td style="padding: 18px 15px; font-weight: 600; color: #4B5563; width: 40%; border-right: 1px solid #E5E7EB;">Invoice ID</td>
          <td style="padding: 18px 15px; color: #1F2937;">${id}</td>
        </tr>
        
        <tr style="background-color:#FFFFFF;">
          <td style="padding: 18px 15px; font-weight: 600; color: #4B5563; border-right: 1px solid #E5E7EB; border-top: 1px solid #E5E7EB;">Transaction ID</td>
          <td style="padding: 18px 15px; color: #1F2937;">${transactionId}</td>
        </tr>
        
        <tr style="background-color:#F9FAFB;">
          <td style="padding: 18px 15px; font-weight: 600; color: #4B5563; border-right: 1px solid #E5E7EB; border-top: 1px solid #E5E7EB;">Email Address</td>
          <td style="padding: 18px 15px; color: #1F2937;">${email}</td>
        </tr>
        
        <tr style="background-color:#FFFFFF;">
          <td style="padding: 18px 15px; font-weight: 600; color: #4B5563; border-right: 1px solid #E5E7EB; border-top: 1px solid #E5E7EB;">Phone Number</td>
          <td style="padding: 18px 15px; color: #1F2937;">${phone || 'N/A'}</td>
        </tr>
        
        <tr style="background-color:#F9FAFB;">
          <td style="padding: 18px 15px; font-weight: 600; color: #4B5563; border-right: 1px solid #E5E7EB; border-top: 1px solid #E5E7EB;">Payment Status</td>
          <td style="padding: 18px 15px; color: #1F2937;">${paymentStatus}</td>
        </tr>
        
        <tr style="background-color:#FFFFFF;">
          <td style="padding: 18px 15px; font-weight: 600; color: #4B5563; border-right: 1px solid #E5E7EB; border-top: 1px solid #E5E7EB;">Payment Method</td>
          <td style="padding: 18px 15px; color: #1F2937;">${paymentMethod}</td>
        </tr>

        <!-- Highlighted Total Row -->
        <tr style="background-color:#FFC447; font-weight: 700;">
          <td style="padding: 18px 15px; color: #78350F; border-right: 1px solid #FFC447; border-top: 1px solid #FFC447; font-size: 16px;">TOTAL AMOUNT</td>
          <td style="padding: 18px 15px; color: #78350F; border-top: 1px solid #FFC447; font-size: 18px;">${amount} BDT</td>
        </tr>
        
      </table>
      
      <!-- Track Order Section (Call to Action) -->
      <p style="margin-top: 35px; font-size: 16px; color: #4B5563; text-align: center;">Want real-time progress updates?</p>
      <div style="text-align: center; margin-top: 20px;">
        <a 
          href="https://fabricio-client.vercel.app/track-order"
          style="display:inline-block; background-color:#9D5A0F; color:#FFFFFF; font-weight: 700; text-decoration:none; padding:16px 40px; border-radius:10px; font-size:17px; 
                 box-shadow: 0 4px #8C4B0F; /* Solid shadow for 3D effect */
                 transition: all 0.15s ease-in-out;"
        >
          <span style="font-size: 18px; line-height: 1; vertical-align: middle; margin-right: 8px;">&#128666;</span> Track Your Order Live
        </a>
      </div>
      
      <!-- Footer / Thank you -->
      <p style="margin-top: 50px; font-size:14px; color:#6B7280; text-align: center; border-top: 1px solid #E5E7EB; padding-top: 25px;">
        Thank you for choosing <strong>Fabricio</strong>. Your trust is important to us.
      </p>

    </div>
  </div>
</div>
`;

    await transporter.sendMail({
      from: `"Fabricio" <${config.from_email}>`,
      to: email,
      subject: `Order Update: ${transactionId}`,
      html,
    });
  } catch (err) {
    throw err;
  }
};
