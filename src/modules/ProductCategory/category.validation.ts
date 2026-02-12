import { z } from 'zod';

const createProductCategoryValidationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .nonempty('Category name is required')
      .max(100, 'Category name should not exceed 100 characters'),
  }),
});

const updateProductCategoryValidationSchema = z.object({
  body: z.object({
    name: z
      .string()
      .trim()
      .nonempty('Category name is required')
      .max(100, 'Category name should not exceed 100 characters')
      .optional(),
  }),
});

export const ProductCategoryValidation = {
  createProductCategoryValidationSchema,
  updateProductCategoryValidationSchema,
};
