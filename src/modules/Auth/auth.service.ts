import mongoose from 'mongoose';
import { IAuth, IJwtPayload } from './auth.interface';
import User from '../User/user.model';
import AppError from '../../app/errors/AppError';
import { StatusCodes } from 'http-status-codes';
import config from '../../app/config';
import { createToken } from './auth.utils';
import crypto from 'crypto';
import nodemailer from 'nodemailer';

const loginUser = async (payload: IAuth) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const user = await User.isUserExistsByEmail(payload.email);
    if (!user) {
      throw new AppError(StatusCodes.NOT_FOUND, 'This user is not found!');
    }

    if (!user.isActive) {
      throw new AppError(StatusCodes.FORBIDDEN, 'This user is not active!');
    }

    if (!(await User.isPasswordMatched(payload?.password, user?.password))) {
      throw new AppError(StatusCodes.FORBIDDEN, 'Password does not match');
    }

    const jwtPayload: IJwtPayload = {
      userId: user._id as string,
      name: user.name as string,
      email: user.email as string,
      isActive: user.isActive,
      role: user.role,
    };

    const accessToken = createToken(
      jwtPayload,
      config.jwt_access_secret as string,
      config.jwt_access_expires_in as string,
    );

    const refreshToken = createToken(
      jwtPayload,
      config.jwt_refresh_secret as string,
      config.jwt_refresh_expires_in as string,
    );

    await session.commitTransaction();

    return {
      accessToken,
      refreshToken,
    };
  } catch (error) {
    await session.abortTransaction();
    throw error;
  } finally {
    session.endSession();
  }
};

const forgetPassword = async (payload: { email: string }) => {
  const { email } = payload;

  const user = await User.findOne({ email });
  if (!user) {
    throw new AppError(StatusCodes.NOT_FOUND, 'User not found with this email');
  }

  const resetToken = crypto.randomBytes(32).toString('hex');

  const hashedToken = crypto
    .createHash('sha256')
    .update(resetToken)
    .digest('hex');

  user.resetPasswordToken = hashedToken;
  user.resetPasswordExpires = (Date.now() + 15 * 60 * 1000) as any;
  await user.save({ validateBeforeSave: false });

  const resetURL = `${config.client_url}/reset-password/${resetToken}`;

  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false,
    auth: {
      user: config.from_email,
      pass: config.from_pass,
    },
  });

  await transporter.sendMail({
    from: `"E-Commerce Project" <${config.from_email}>`,
    to: user.email,
    subject: 'Password Reset Request',
    html: `<div style="font-family: Arial, sans-serif; line-height: 1.5; color: #333;">
    <h2 style="color: #b45309;">Password Reset Request 🔒</h2>
    <p>Hello,</p>
    <p>You requested a password reset for your account. Click the button below to reset your password within <b style="color: #f59e0b">15 minutes<b/></p>
    
    <div style="margin: 20px 0; text-align: center;">
      <a href="${resetURL}" 
         style="
           background-color: #f59e0b; 
           color: white; 
           text-decoration: none; 
           padding: 12px 24px; 
           border-radius: 6px; 
           font-weight: bold; 
           display: inline-block;
           font-size: 16px;
         ">
         Reset Password
      </a>
    </div>

    <p>If you did not request this, please ignore this email.</p>
    <p>Thanks,<br/>E-Commerce Project</p>
  </div>
 `,
  });

  return { message: 'Password reset link sent to your email' };
};

const resetPassword = async (token: string, newPassword: string) => {
  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: Date.now() },
  });

  if (!user) {
    throw new AppError(
      StatusCodes.BAD_REQUEST,
      'Invalid or Expired Reset Link',
    );
  }

  user.password = newPassword;
  user.resetPasswordToken = null;
  user.resetPasswordExpires = null;

  await user.save();

  return { message: 'Password reset successful' };
};

export const AuthService = {
  loginUser,
  forgetPassword,
  resetPassword,
};
