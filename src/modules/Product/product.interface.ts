/* eslint-disable no-unused-vars */
import mongoose from 'mongoose';

export interface IColorStock {
  color: string;
  quantity: number;
}

export interface IStockItem {
  size: string;
  colors: IColorStock[];
}

export enum Gender {
  MALE = 'male',
  FEMALE = 'female',
  UNISEX = 'unisex',
}

export interface IProduct {
  name: string;
  description: string;
  images: string[];
  reviews?: mongoose.Types.ObjectId[];
  category: mongoose.Types.ObjectId;
  productFor?: Gender;
  price: number;
  offerPrice: number;
  stock: IStockItem[];
  isFeatured: boolean;
  isOnSale: boolean;
}
