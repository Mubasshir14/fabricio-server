import { z } from 'zod';
import { Gender } from './product.interface';

const colorStockSchema = z.object({
  color: z.string().trim().min(1, { message: 'Color is Required' }),
  quantity: z.number().min(0, { message: 'Quantity must be at least 0' }),
});

const stockItemSchema = z.object({
  size: z.string().min(1, { message: 'Size is required' }),
  colors: z
    .array(colorStockSchema)
    .min(1, { message: 'At least one color is required' }),
});

export const productZodSchema = z.object({
  body: z.object({
    name: z.string().min(1, { message: 'Product name is required' }),
    description: z.string().min(1, { message: 'Description is required' }),
    images: z.array(z.string()).optional(),
    reviews: z.array(z.string()).optional(),
    category: z.string().min(1, { message: 'Category is required' }),
    productFor: z.enum([Gender.MALE, Gender.FEMALE, Gender.UNISEX]).optional(),
    stock: z.array(stockItemSchema).min(1, { message: 'Stock is required' }),
    price: z.number().min(0, { message: 'Price must be at least 0' }),
    offerPrice: z
      .number()
      .min(0, { message: 'Offer price must be at least 0' }),
    isFeatured: z.boolean().optional(),
    isOnSale: z.boolean().optional(),
  }),
});

export const productUpdateZodSchema = z.object({
  body: z.object({
    name: z.string().optional(),
    description: z.string().optional(),
    images: z.array(z.string()).optional(),
    reviews: z.array(z.string()).optional(),
    category: z.string().optional(),
    productFor: z.enum([Gender.MALE, Gender.FEMALE, Gender.UNISEX]).optional(),
    stock: z.array(stockItemSchema).optional(),
    price: z.number().min(0).optional(),
    offerPrice: z.number().min(0).optional(),
    isFeatured: z.boolean().optional(),
    isOnSale: z.boolean().optional(),
  }),
});

export const ProductValidation = {
  productZodSchema,
  productUpdateZodSchema,
};
