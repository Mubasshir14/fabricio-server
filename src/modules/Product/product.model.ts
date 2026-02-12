/* eslint-disable no-unused-vars */
/* eslint-disable @typescript-eslint/no-unused-vars */
import mongoose, { Schema, model, Model } from 'mongoose';
import { IProduct, Gender, IStockItem } from './product.interface';

const colorStockSchema = new Schema<IStockItem['colors'][0]>(
  {
    color: { type: String, required: true },
    quantity: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const stockItemSchema = new Schema<IStockItem>(
  {
    size: { type: String, required: true },
    colors: { type: [colorStockSchema], required: true },
  },
  { _id: false },
);

const productSchema = new Schema<IProduct>(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true },
    images: { type: [String], required: true },
    reviews: [{ type: Schema.Types.ObjectId, ref: 'Review' }],
    category: {
      type: Schema.Types.ObjectId,
      ref: 'ProductCategory',
      required: true,
    },
    productFor: {
      type: String,
      enum: [Gender.MALE, Gender.FEMALE, Gender.UNISEX],
    },
    stock: { type: [stockItemSchema], required: true },
    price: { type: Number, required: true, min: 0 },
    offerPrice: { type: Number, required: true, min: 0 },
    isFeatured: { type: Boolean, default: false },
    isOnSale: { type: Boolean, default: false },
  },
  { timestamps: true },
);

const Product: Model<IProduct> = model<IProduct>('Product', productSchema);

export default Product;
