/* eslint-disable no-useless-catch */
import nodemailer from 'nodemailer';
import config from '../config';

interface DeliveryManRequestPayload {
  
  email: string;
  name: string;
  phone: string;
  nid: string;
  district: string;
  upzilla: string;
}

export const sendDeliveryManRequestEmail = async (
  payload: DeliveryManRequestPayload,
) => {
  try {
    const { email, name, phone, nid, district, upzilla } = payload;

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
      <div style="
        width:100%;
        background:#f3f4f6;
        padding:20px 0;
        font-family:Arial, sans-serif;
      ">
        <div style="
          max-width:600px;
          margin:0 auto;
          background:white;
          border-radius:8px;
          overflow:hidden;
          box-shadow:0 2px 8px rgba(0,0,0,0.1);
        ">
          
          <!-- Header -->
          <div style="
            background:#3b82f6;
            padding:20px;
            text-align:center;
            color:white;
          ">
            <h2 style="margin:0; font-size:22px;">
              New Delivery Man Request
            </h2>
            <p style="margin:4px 0 0; font-size:14px; opacity:0.9;">
              A new applicant has submitted a request to join as a delivery man.
            </p>
          </div>

          <!-- Body -->
          <div style="padding:24px; color:#1f2937;">
            <p style="font-size:15px; margin-top:0;">
              Hello Admin,
            </p>

            <p style="font-size:14px; line-height:1.6; margin-bottom:18px;">
              A new delivery man registration request has been received on 
              <strong>Fabricio</strong>. Please review the applicant details below.
            </p>

            <h3 style="margin:0 0 10px; font-size:16px; color:#3b82f6;">
              Applicant Details
            </h3>

            <table style="width:100%; margin-top:5px; font-size:14px; border-collapse:collapse;">
              <tr>
                <td style="padding:6px 0; color:#4b5563; width:130px;">Full Name</td>
                <td style="padding:6px 0; font-weight:bold;">${name}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#4b5563;">Email</td>
                <td style="padding:6px 0; font-weight:bold;">
                  <a href="mailto:${email}" style="color:#3b82f6; text-decoration:none;">
                    ${email}
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#4b5563;">Phone</td>
                <td style="padding:6px 0; font-weight:bold;">
                  <a href="tel:${phone}" style="color:#3b82f6; text-decoration:none;">
                    ${phone}
                  </a>
                </td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#4b5563;">NID</td>
                <td style="padding:6px 0; font-weight:bold;">${nid}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#4b5563;">District</td>
                <td style="padding:6px 0; font-weight:bold;">${district}</td>
              </tr>
              <tr>
                <td style="padding:6px 0; color:#4b5563;">Upzilla</td>
                <td style="padding:6px 0; font-weight:bold;">${upzilla}</td>
              </tr>
            </table>

            <p style="margin-top:22px; font-size:13px; color:#6b7280; line-height:1.6;">
              Please log in to the admin panel to verify, approve, or reject this request.
            </p>


            <p style="margin-top:24px; font-size:13px; color:#9ca3af;">
              This is an automated notification email from the Fabricio system.
            </p>
          </div>

          <!-- Footer -->
          <div style="
            background:#eff6ff;
            text-align:center;
            padding:12px 15px;
            font-size:11px;
            color:#6b7280;
          ">
            © ${new Date().getFullYear()} Fabricio. All rights reserved.
          </div>
        </div>
      </div>
    `;

    await transporter.sendMail({
      from: `"Fabricio" <${config.from_email}>`,
      to: config.admin_email,
      subject: `New Delivery Man Request – ${name}`,
      html,
    });
  } catch (err) {
    throw err;
  }
};
