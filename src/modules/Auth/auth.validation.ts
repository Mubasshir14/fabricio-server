import { z } from 'zod';

const loginZodSchema = z.object({
  body: z.object({
    email: z.string().trim().min(1, { message: 'Email is required' }),
    password: z
      .string()
      .trim()
      .min(6, { message: 'Password must be at least 6 characters long' }),
  }),
});

const changePasswordZodSchema = z.object({
  body: z.object({
    oldPassword: z
      .string()
      .trim()
      .min(6, { message: 'Old password must be at least 6 characters long' }),
    newPassword: z
      .string()
      .trim()
      .min(6, { message: 'New password must be at least 6 characters long' }),
  }),
});

export const AuthValidation = {
  loginZodSchema,
  changePasswordZodSchema,
};
