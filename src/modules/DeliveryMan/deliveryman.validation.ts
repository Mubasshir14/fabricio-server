import { z } from 'zod';
import { DeliveryManStatus } from './deliveryman.interface';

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
    { message: 'Email domain is not allowed' },
  )
  .refine(
    (email) => {
      const domain = email.split('@')[1];
      return !blockedDomains.includes(domain.toLowerCase());
    },
    { message: 'Disposable or blocked email domains are not allowed' },
  );

const phoneSchema = z
  .string()
  .regex(
    /^(?:\+8801[3-9]\d{8}|01[3-9]\d{8})$/,
    'Invalid Bangladeshi phone number',
  );

const nidSchema = z
  .string()
  .regex(/^(?:\d{10}|\d{13}|\d{17})$/, 'NID must be 10, 13 or 17 digits');

const deliveryManValidationSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: emailSchema,
    phone: phoneSchema,
    nid: nidSchema,
    district: z.string().min(1, 'District is required'),
    upzilla: z.string().min(1, 'Upzilla is required'),
    status: z
      .nativeEnum(DeliveryManStatus)
      .optional()
      .default(DeliveryManStatus.PENDING),
  }),
});

export const DeliveryManValidation = {
  deliveryManValidationSchema,
};
