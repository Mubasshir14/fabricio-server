import { model, Model, Schema } from 'mongoose';
import { TProductCategory } from './catrgory.interface';

const productCategorySchema = new Schema<TProductCategory>(
  {
    name: {
      type: String,
      required: [true, 'Category name is required'],
      unique: true,
      trim: true,
    },
    icon: {
      type: String,
      trim: true,
    },
    parent: { type: Schema.Types.ObjectId, ref: 'ProductCategory' },
  },
  {
    timestamps: true,
  },
);

export const ProductCategory: Model<TProductCategory> = model<TProductCategory>(
  'ProductCategory',
  productCategorySchema,
);
