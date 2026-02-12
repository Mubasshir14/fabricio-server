import { z } from 'zod';
import { UserRole } from './user.interface';

const allowedDomains = [
  'gmail.com',
  'yahoo.com',
  'outlook.com',
  'hotmail.com',
  'live.com',
  'aol.com',
  'icloud.com',
  'protonmail.com',
  'zoho.com',
  'mail.com',
  'yandex.com',
  'gmx.com',
];

const blockedDomains = [
  'tempmail.com',
  '10minutemail.com',
  'mailinator.com',
  'guerrillamail.com',
  'trashmail.com',
  'dispostable.com',
  'fakeinbox.com',
  'getnada.com',
  'sharklasers.com',
  'yopmail.com',
  'spamgourmet.com',
  'maildrop.cc',
  'mintemail.com',
  'mytemp.email',
  'throwawaymail.com',
  'temporary-mail.net',
  'mail-temporaire.fr',
  'tempinbox.xyz',
  'spam.com',
  'temp.com',
];

const emailSchema = z
  .string()
  .email('Invalid email format')
  .refine(
    (email) => {
      const domain = email.split('@')[1];
      return allowedDomains.includes(domain.toLowerCase());
    },
    { message: 'Only Gmail or Yahoo emails are allowed' },
  )
  .refine(
    (email) => {
      const domain = email.split('@')[1];
      return !blockedDomains.includes(domain.toLowerCase());
    },
    { message: 'Disposable or blocked email domains are not allowed' },
  );

const userValidationSchema = z.object({
  body: z.object({
    email: emailSchema,
    password: z
      .string()
      .trim()
      .min(6, 'Password must be at least 6 characters long'),
    name: z.string().trim().min(1, 'Name is required'),
    role: z.enum([UserRole.USER, UserRole.ADMIN]).default(UserRole.USER),
  }),
});

export const UserValidation = {
  userValidationSchema,
};
