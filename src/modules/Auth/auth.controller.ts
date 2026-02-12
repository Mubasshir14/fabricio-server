import { RequestHandler } from 'express';
import catchAsync from '../../app/utils/catchAsync';
import sendResponse from '../../app/utils/sendResponse';
import config from '../../app/config';
import { StatusCodes } from 'http-status-codes';
import { AuthService } from './auth.service';

const userLogin: RequestHandler = catchAsync(async (req, res) => {
  const result = await AuthService.loginUser(req.body);
  const { refreshToken, accessToken } = result;

  res.cookie('refreshToken', refreshToken, {
    secure: config.NODE_ENV === 'production',
    httpOnly: true,
    sameSite: config.NODE_ENV === 'production' ? 'none' : 'strict',
    maxAge: 1000 * 60 * 60 * 24 * 365,
  });

  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'User logged in successfully!',
    data: { accessToken },
  });
});

const forgetPassword: RequestHandler = catchAsync(async (req, res) => {
  const result = await AuthService.forgetPassword(req.body);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Password reset link sent successfully. Check your email.',
    data: result,
  });
});

const resetPassword: RequestHandler = catchAsync(async (req, res) => {
  const { token } = req.params;
  const { newPassword } = req.body;
  const result = await AuthService.resetPassword(token, newPassword);
  sendResponse(res, {
    statusCode: StatusCodes.OK,
    success: true,
    message: 'Password reset successfully!',
    data: result,
  });
});

export const AuthController = {
  userLogin,
  forgetPassword,
  resetPassword,
};
